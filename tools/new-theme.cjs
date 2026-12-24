// node tools/new-theme.cjs castelo "CASTELO" "Castle · Night"
const fs=require('fs'),{at}=require('./lib/load.cjs');
const [,,id,name,title]=process.argv;
if(!/^[a-z][a-z0-9-]*$/.test(id||'')){console.error('Use: npm run new -- nome-do-tema "NOME-DO-ARQUIVO" "Título em inglês"  (letras minúsculas, números e hífen)');process.exit(2)}
if(fs.existsSync(at('themes',id))){console.error('O tema '+id+' já existe');process.exit(2)}
fs.cpSync(at('themes/_modelo'),at('themes',id),{recursive:true,filter:f=>!/[\\/]maps$|\.jpg$/.test(f)});
const f=at('themes',id,'theme.json'),t=JSON.parse(fs.readFileSync(f));
t.name=(name||id.toUpperCase()).replace(/[^\p{L}\d ._-]/gu,'');t.title=title||t.name;t.description=t.title+' in ASCII.';
fs.writeFileSync(f,JSON.stringify(t,null,2)+'\n');
console.log('Criado themes/'+id+'. Agora: npm run build -- '+id);
