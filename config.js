// Только публичный URL проекта Supabase. Ключи и пароли здесь не нужны.
const projectURL = "https://gxhrqkjzdgttvnevrdnt.supabase.co";
const pageBase = new URL('./', location.href).href;
async function teamFetch(options) {
  if (!projectURL) return Response.json({error:'Сетевая игра пока не подключена. Доступен индивидуальный режим.'});
  const response = await fetch(projectURL.replace(/\/+$/, '')+'/functions/v1/team',options);
  if (!response.ok) throw new Error('Сервис редакции временно недоступен');
  return response;
}
