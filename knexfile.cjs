const path=require('node:path');
require('./runtime-env.cjs');
// Preserve SQLite's existing migration names on installed hosts.
const drivers={
 'better-sqlite3':()=>({
  client:'better-sqlite3',
  connection:{filename:path.resolve(process.env.EP_DB_PATH||path.join(__dirname,'data/content.sqlite'))},
  useNullAsDefault:true,
  pool:{min:1,max:1,afterCreate(connection,done){
   try{
    connection.pragma('foreign_keys = ON');
    connection.pragma('busy_timeout = 15000');
    done(null,connection);
   }catch(error){done(error,connection)}
  }},
  migrations:{directory:path.join(__dirname,'db/sqlite/migrations'),loadExtensions:['.cjs']},
  seeds:{directory:path.join(__dirname,'db/sqlite/seeds'),loadExtensions:['.cjs']}
 })
};
const client=process.env.EP_DB_CLIENT||'better-sqlite3';
if(!Object.hasOwn(drivers,client))throw Error('Unsupported database driver: '+client);
module.exports=drivers[client]();
