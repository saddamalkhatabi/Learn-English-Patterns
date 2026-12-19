import runpy
import unittest
from pathlib import Path
from unittest.mock import Mock, patch

deploy = runpy.run_path(str(Path(__file__).resolve().parents[1] / "scripts/deploy-smarterasp.py"))


class Hosting(unittest.TestCase):
    def verify(self, mismatch_at=None):
        prove = deploy["prove_document_root"]
        client = Mock()
        files = {}
        reads = []

        def upload(client, path, stream):
            files[path] = stream.read()

        def public(site, name):
            reads.append(name)
            return b"wrong site" if len(reads) == mismatch_at else files["public/" + name]

        with patch.dict(prove.__globals__, direct_upload=upload, atomic_upload=upload, public_file=public):
            try:
                writer = prove(client, "https://example.org/")
                self.assertIs(writer, upload)
                self.assertEqual(len(reads), 2)
            finally:
                client.delete.assert_called_once_with("public/" + reads[0])

    def test_verify_application(self):
        self.verify()

    def test_reject_wrong_application(self):
        with self.assertRaisesRegex(ValueError, "FTPS directory"):
            self.verify(1)

    def test_reject_failed_replacement(self):
        with self.assertRaisesRegex(ValueError, "replaced verification"):
            self.verify(2)


if __name__ == "__main__":
    unittest.main()
