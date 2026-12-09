exports.up = db => db.schema.alterTable('idea_scenes', table => {
  table.text('curriculum_json');
});

exports.down = db => db.schema.alterTable('idea_scenes', table => {
  table.dropColumn('curriculum_json');
});
