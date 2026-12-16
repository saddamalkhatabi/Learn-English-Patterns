import ftplib
import runpy
import unittest
from pathlib import Path

deploy = runpy.run_path(str(Path(__file__).resolve().parents[1] / "scripts/deploy-smarterasp.py"))


class Hosting(unittest.TestCase):
    def pwd(self):
        return "/sites/english"

    def retrbinary(self, command, write):
        if command == "RETR public/.htaccess":
            write(b"PassengerAppRoot /srv/english\nPassengerAppType nodejs\nPassengerStartupFile server.js")
        else:
            raise ftplib.error_perm("550 Missing")

    def test_verify_application(self):
        self.assertTrue(deploy["inspect_passenger"](self))
        self.pwd = lambda: "/sites/other"
        self.assertFalse(deploy["inspect_passenger"](self))


if __name__ == "__main__":
    unittest.main()
