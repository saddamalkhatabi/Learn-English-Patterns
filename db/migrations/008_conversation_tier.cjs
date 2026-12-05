exports.up = db => db.schema.alterTable('dialogues', table => {
 table.integer('tier').notNullable().defaultTo(3);
});
exports.down = db => db.schema.alterTable('dialogues', table => {
 table.dropColumn('tier');
});
