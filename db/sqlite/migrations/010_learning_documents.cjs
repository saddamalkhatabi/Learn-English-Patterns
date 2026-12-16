exports.up=async db=>{
 await db.schema.createTable('mind_maps',t=>{
  t.string('id',40).primary();
  t.bigInteger('expires').notNullable().index();
  t.integer('bytes').notNullable();
  t.binary('payload').notNullable();
 });
 await db.schema.createTable('learning_documents',t=>{
  t.text('name').primary();
  t.string('hash',64).notNullable();
  t.binary('payload').notNullable();
 });
 await db.schema.alterTable('vocabulary_entries',t=>{
  t.text('definition_en');
  t.text('definition_source');
 });
};
exports.down=async db=>{
 await db.schema.alterTable('vocabulary_entries',t=>t.dropColumns('definition_en','definition_source'));
 await db.schema.dropTable('learning_documents');
 await db.schema.dropTable('mind_maps');
};
