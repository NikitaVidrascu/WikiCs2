/* CS2 Wiki · Archivo competitivo. Datos y atribución en competitivo-datos.js. */
"use strict";
const WikiCompetitive = (() => {
  const text = {
    title: ["Competitivo", "Competitive", "Киберспорт"],
    intro: ["La historia competitiva de Counter-Strike: los grandes torneos internacionales y todos los Majors de Valve, con los equipos y las plantillas de cada edición.", "Counter-Strike's competitive history: premier international tournaments and every Valve Major, with each edition's teams and rosters.", "История киберспортивного Counter-Strike: главные международные турниры и все мейджоры Valve, команды и составы каждого турнира."],
    scope: ["Archivo de torneos S-Tier y Majors. No incluye clasificatorios, ligas regionales menores ni partidos de exhibición.", "An archive of S-Tier tournaments and Majors. Qualifiers, smaller regional leagues and exhibition matches are excluded.", "Архив турниров S-Tier и мейджоров. Квалификации, небольшие региональные лиги и выставочные матчи не включены."],
    tournaments: ["{n} competiciones", "{n} tournaments", "Турниров: {n}"],
    majors: ["{n} Majors de Valve", "{n} Valve Majors", "Мейджоров Valve: {n}"],
    year: ["Año", "Year", "Год"], allYears: ["Todos los años", "All years", "Все годы"],
    game: ["Juego", "Game", "Игра"], allGames: ["Todos los juegos", "All games", "Все игры"],
    tier: ["Competición", "Tournament", "Турнир"], allTiers: ["Todos los torneos", "All tournaments", "Все турниры"],
    valve: ["Majors de Valve", "Valve Majors", "Мейджоры Valve"], historic: ["Majors históricos", "Historical Majors", "Исторические мейджоры"], premier: ["Otros torneos S-Tier", "Other S-Tier tournaments", "Другие турниры S-Tier"],
    teams: ["Equipos y jugadores", "Teams and players", "Команды и игроки"], phases: ["Fases y resultados", "Stages and results", "Стадии и результаты"], standings: ["Clasificación final", "Final standings", "Итоговые места"],
    teamCount: ["{n} equipos", "{n} teams", "Команд: {n}"], matchCount: ["{n} partidos documentados", "{n} recorded matches", "Матчей в архиве: {n}"],
    champion: ["Campeón", "Champion", "Победитель"], winner: ["Ganador", "Winner", "Победитель"], ongoing: ["En curso", "In progress", "Идёт сейчас"], completed: ["Finalizado", "Finished", "Завершён"],
    pending: ["Pendiente", "Pending", "Ожидается"], unknown: ["Por determinar", "To be determined", "Будет определено"],
    noResult: ["Resultado no documentado", "Result not recorded", "Результат не указан"],
    prize: ["Premios totales", "Prize pool", "Призовой фонд"], organizer: ["Organizador", "Organizer", "Организатор"], location: ["Ubicación", "Location", "Место проведения"], dates: ["Fechas", "Dates", "Даты"],
    open: ["Ver competición", "View tournament", "Открыть турнир"], back: ["Volver a las competiciones", "Back to tournaments", "Вернуться к турнирам"],
    loading: ["Cargando los equipos y resultados de esta edición…", "Loading this edition's teams and results…", "Загрузка команд и результатов турнира…"],
    loadError: ["No se han podido cargar los detalles. Comprueba la conexión e inténtalo de nuevo.", "The details could not be loaded. Check your connection and try again.", "Не удалось загрузить данные. Проверьте подключение и повторите попытку."],
    retry: ["Reintentar", "Retry", "Повторить"], empty: ["No hay competiciones con estos filtros.", "No tournaments match these filters.", "По этим фильтрам турниров нет."],
    clear: ["Quitar filtros", "Clear filters", "Сбросить фильтры"], previous: ["Anterior", "Previous", "Назад"], next: ["Siguiente", "Next", "Далее"], page: ["Página {n} de {total}", "Page {n} of {total}", "Страница {n} из {total}"], pagination: ["Páginas de competiciones", "Tournament pages", "Страницы турниров"],
    players: ["Jugadores", "Players", "Игроки"], coach: ["Entrenador", "Coach", "Тренер"], substitute: ["Suplente", "Substitute", "Запасной"], notPlayed: ["Inscrito; no jugó", "Registered; did not play", "Заявлен; не играл"], withdrawn: ["Inscrito inicialmente; no participó", "Initially listed; did not participate", "Первоначально заявлен; не участвовал"],
    rosterMissing: ["La fuente no recoge la plantilla de este equipo para esta edición.", "The source does not record this team's roster for this edition.", "В источнике нет состава этой команды на данном турнире."],
    coverage: ["Los archivos antiguos pueden estar incompletos. Se muestran únicamente los equipos, jugadores y resultados que constan en las fuentes.", "Older records may be incomplete. Only teams, players and results documented in the sources are shown.", "Старые архивы могут быть неполными. Показаны только команды, игроки и результаты, указанные в источниках."],
    recordedTeams: ["{known} equipos identificados de los {total} participantes anunciados.", "{known} teams identified out of {total} announced participants.", "В архиве указано команд: {known}. Заявлено участников: {total}."],
    rosterNote: ["Alineaciones de esta competición; incluyen entrenadores y suplentes cuando están documentados.", "Rosters for this tournament, including coaches and substitutes where documented.", "Составы на момент турнира; тренеры и запасные указаны при наличии данных."],
    noMatches: ["No hay resultados de partidos documentados para esta fase.", "No match results are documented for this stage.", "В архиве нет результатов матчей этой стадии."],
    maps: ["Mapas y marcadores", "Maps and scores", "Карты и счёт"], series: ["Marcador de la serie", "Series score", "Счёт серии"], round: ["Ronda", "Round", "Раунд"], wins: ["Victorias", "Wins", "Победы"], losses: ["Derrotas", "Losses", "Поражения"], place: ["Puesto", "Place", "Место"], team: ["Equipo", "Team", "Команда"], prizeAward: ["Premio (USD)", "Prize (USD)", "Приз (USD)"],
    sources: ["Fuentes y cobertura", "Sources and coverage", "Источники и полнота данных"], source: ["Ficha en Liquipedia", "Liquipedia tournament page", "Страница турнира в Liquipedia"],
    checked: ["Datos consultados el {date}. Archivo histórico; los resultados no se actualizan en directo.", "Data retrieved on {date}. Historical archive; results are not updated live.", "Данные получены {date}. Исторический архив; результаты не обновляются в реальном времени."],
    license: ["Datos de Liquipedia y sus colaboradores · CC BY-SA 3.0. Cada enlace conserva la revisión consultada.", "Data by Liquipedia and its contributors · CC BY-SA 3.0. Each link preserves the retrieved revision.", "Данные Liquipedia и её участников · CC BY-SA 3.0. Ссылки ведут на использованную версию страницы."],
    recordBody: ["Consulta los participantes de esta edición, sus alineaciones históricas y los resultados documentados de sus fases.", "Explore this edition's participants, historical lineups and documented stage results.", "Участники этого турнира, их исторические составы и результаты стадий, сохранившиеся в архиве."],
    notes: ["Descripción", "Description", "Описание"], edit: ["Editar artículo", "Edit article", "Редактировать статью"],
    classic: ["Counter-Strike / 1.6", "Counter-Strike / 1.6", "Counter-Strike / 1.6"],
    historyNote: ["Counter-Strike nació en 1999. El archivo de grandes competiciones comienza en 2000, el primer año con eventos documentados en esta selección.", "Counter-Strike began in 1999. This premier-tournament archive starts in 2000, the earliest documented year in this selection.", "Counter-Strike появился в 1999 году. Архив крупных турниров начинается с 2000 года — первого года с задокументированными событиями в этой подборке."],
    archiveSummary: ["{game} · {year} · {n} equipos", "{game} · {year} · {n} teams", "{game} · {year} · Команд: {n}"],
    bracketHelp: ["Desplázate horizontalmente para ver todas las rondas. Cada tarjeta muestra el resultado de la serie; despliega sus mapas para ver el marcador de cada uno.", "Scroll horizontally to see every round. Cards show the series result; expand their maps for individual map scores.", "Прокрутите по горизонтали, чтобы увидеть все раунды. На карточке — счёт серии; раскройте карты, чтобы увидеть счёт каждой карты."]
  };
  const byId = new Map(WikiCompetitiveData.events.map(event => [event.id,event]));
  const pending = new Map(), failed = new Set();
  const languageIndex = code => code === "ru" ? 2 : code === "en" ? 1 : 0;
  const tr = (key,code="es",values={}) => {
    const singular={tournaments:["{n} competición","{n} tournament"],teamCount:["{n} equipo","{n} team"],matchCount:["{n} partido documentado","{n} recorded match"],majors:["{n} Major de Valve","{n} Valve Major"]};
    const template=String(values.n)==="1" && code!=="ru" && singular[key]?singular[key][languageIndex(code)]:text[key][languageIndex(code)];
    return template.replace(/\{(\w+)\}/g,(_,name)=>String(values[name] ?? ""));
  };
  const esc = value => String(value ?? "").replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
  const gameName = (game,lang) => game === "cs16" ? tr("classic",lang) : ({csgo:"Counter-Strike: Global Offensive",cs2:"Counter-Strike 2",css:"Counter-Strike: Source",cscz:"Counter-Strike: Condition Zero"}[game] || "Counter-Strike");
  const locale = lang => lang === "ru" ? "ru-RU" : lang === "en" ? "en-GB" : "es-ES";
  const countryCodes = {Australia:"AU",Bahrain:"BH",Belarus:"BY",Belgium:"BE",Brazil:"BR",Canada:"CA",China:"CN",Denmark:"DK",Europe:"150",France:"FR",Germany:"DE",Greece:"GR","Hong Kong":"HK",Hungary:"HU",Italy:"IT",Kazakhstan:"KZ",Lithuania:"LT",Malta:"MT",Mexico:"MX",Netherlands:"NL","North America":"021",Norway:"NO",Poland:"PL",Portugal:"PT",Romania:"RO",Russia:"RU","Saudi Arabia":"SA",Serbia:"RS",Singapore:"SG","South Korea":"KR",Spain:"ES",Sweden:"SE",Turkey:"TR",UK:"GB",US:"US",USA:"US",Ukraine:"UA","United Arab Emirates":"AE","United Kingdom":"GB","United States":"US",us:"US"};
  function countryName(value,lang) {
    const regions={Europe:["Europa","Europe","Европа"],"North America":["Norteamérica","North America","Северная Америка"]};
    if(regions[value])return regions[value][languageIndex(lang)];
    const code=countryCodes[value];
    if(!code || typeof Intl.DisplayNames!=="function")return value;
    try {return new Intl.DisplayNames([locale(lang)],{type:"region"}).of(code);}catch {return value;}
  }
  const num = (n,lang) => new Intl.NumberFormat(locale(lang)).format(n);
  const day = (value,lang) => /^\d{4}-\d{2}-\d{2}$/.test(value || "") ? new Intl.DateTimeFormat(locale(lang),{dateStyle:"medium",timeZone:"UTC"}).format(new Date(value+"T12:00:00Z")) : value || "—";
  const period = (event,lang) => day(event.start,lang) + (event.end !== event.start ? " – " + day(event.end,lang) : "");
  const money = (amount,lang) => Number.isFinite(amount) ? new Intl.NumberFormat(locale(lang),{style:"currency",currency:"USD",currencyDisplay:"code",maximumFractionDigits:0}).format(amount) : "—";
  const url = event => "https://liquipedia.net/counterstrike/index.php?title="+encodeURIComponent(event.page.replace(/ /g,"_"))+"&oldid="+event.revision;
  const eventType = (event,lang) => event.major ? tr("valve",lang) : event.historicMajor ? tr("historic",lang) : "S-Tier";
  const state = (event,lang) => tr(event.end > WikiCompetitiveData.updated ? "ongoing" : "completed",lang);
  function records() {
    return WikiCompetitiveData.events.map(event=>({id:event.id,category:"competitivo",kind:"competition",competition:event,
      keywords:[event.title,event.organizer,event.city,event.country,event.game,event.start,...event.teams.map(team=>team.name),event.people].join(" "),
      image:"",featured:false,updated:WikiCompetitiveData.updated+"T12:00:00Z",
      ...Object.fromEntries(["es","en","ru"].map(lang=>[lang,{title:event.title,
        summary:tr("archiveSummary",lang,{game:gameName(event.game,lang),year:event.start.slice(0,4),n:event.teamCount || event.teams.length}),body:tr("recordBody",lang)}]))}));
  }
  const trophy = '<svg class="icon" aria-hidden="true"><use href="#i-trophy"></use></svg>';
  function link(event,ctx) { return ctx.articleHref ? ctx.articleHref(event.id,"competitivo") : "#/competitivo/"+event.id; }
  function card(record,ctx) {
    const event=record.competition,lang=ctx.lang,winner=event.teams.find(team=>team.id===event.winner);
    return `<a class="competition-card" href="${esc(link(event,ctx))}" aria-labelledby="competition-${esc(event.id)}">
      <div class="competition-cover game-${esc(event.game)}">${trophy}<span>${esc(gameName(event.game,lang))}</span><b class="competition-badge">${esc(eventType(event,lang))}</b></div>
      <div class="competition-card-body"><p class="competition-dates">${esc(period(event,lang))}</p><h3 id="competition-${esc(event.id)}">${esc(record[lang].title)}</h3>
      <p class="competition-location">${esc([event.city,countryName(event.country,lang)].filter(Boolean).join(" · "))}</p>
      <div class="competition-card-facts"><span>${esc(tr("teamCount",lang,{n:num(event.teamCount || event.teams.length,lang)}))}</span><span>${esc(money(event.prize,lang))}</span></div>
      <p class="competition-champion">${winner ? trophy+"<span>"+esc(tr("champion",lang))+": <strong>"+esc(winner.name)+"</strong></span>" : esc(state(event,lang))}</p>
      <span class="card-link">${tr("open",lang)} →</span></div></a>`;
  }
  function selection(ctx) {
    const params=ctx.route.params;
    return ctx.records.filter(record=>{
      const event=record.competition;if(!event)return false;
      return (!params.get("year") || event.start.slice(0,4)===params.get("year")) && (!params.get("game") || event.game===params.get("game")) &&
        (!params.get("tier") || (params.get("tier")==="major" ? event.major : params.get("tier")==="historic" ? event.historicMajor : !event.major && !event.historicMajor));
    }).sort((a,b)=>b.competition.start.localeCompare(a.competition.start) || a[ctx.lang].title.localeCompare(b[ctx.lang].title,locale(ctx.lang)));
  }
  function results(ctx) {
    const lang=ctx.lang,rows=selection(ctx),total=Math.max(1,Math.ceil(rows.length/24)),requested=Number(ctx.route.params.get("p")),page=Math.min(total,Math.max(1,Number.isInteger(requested)?requested:1));
    const guides=ctx.records.filter(record=>!record.competition);
    const paging=total>1 ? `<nav class="pagination" aria-label="${tr("pagination",lang)}">${page>1?`<a class="btn btn-plain" href="${esc(ctx.pageUrl({p:page-1}))}">${tr("previous",lang)}</a>`:""}<span>${tr("page",lang,{n:page,total})}</span>${page<total?`<a class="btn btn-plain" href="${esc(ctx.pageUrl({p:page+1}))}">${tr("next",lang)}</a>`:""}</nav>`:"";
    return `<div class="result-head"><h2 id="result-title" tabindex="-1">${esc(tr("tournaments",lang,{n:num(rows.length,lang)}))}</h2>${ctx.route.params.size?`<a class="text-link" href="#/competitivo">${tr("clear",lang)}</a>`:""}</div>
      ${rows.length?`<div class="competition-grid">${rows.slice((page-1)*24,page*24).map(record=>card(record,ctx)).join("")}</div>${paging}`:`<div class="empty"><p>${tr("empty",lang)}</p></div>`}
      ${guides.length?`<div class="section card-grid">${guides.map(ctx.articleCard).join("")}</div>`:""}`;
  }
  function listing(ctx) {
    const lang=ctx.lang,all=WikiCompetitiveData.events;
    const years=[...new Set(all.map(event=>event.start.slice(0,4)))].sort().reverse(),games=[...new Set(all.map(event=>event.game))];
    const select=(key,label,options,allLabel)=>`<div class="filter-field"><label for="filter-${key}">${tr(label,lang)}</label><select id="filter-${key}" data-filter="${key}"><option value="">${tr(allLabel,lang)}</option>${options.map(([value,name])=>`<option value="${esc(value)}" ${ctx.route.params.get(key)===value?"selected":""}>${esc(name)}</option>`).join("")}</select></div>`;
    return `<section class="page competitive-page"><div class="page-intro"><p class="competition-kicker">Counter-Strike · 2000–${all.reduce((year,event)=>Math.max(year,Number(event.start.slice(0,4))),2000)}</p><h1 id="page-title" tabindex="-1">${tr("title",lang)}</h1><p class="lead">${tr("intro",lang)}</p></div>
      <div class="competition-overview"><span>${trophy}<strong>${tr("tournaments",lang,{n:num(all.length,lang)})}</strong></span><span>${tr("majors",lang,{n:all.filter(event=>event.major).length})}</span><span>${tr("matchCount",lang,{n:num(WikiCompetitiveData.matchCount,lang)})}</span></div>
      <div class="catalog-tools">${ctx.searchForm(ctx.route.q)}<div class="catalog-selects">${select("year","year",years.map(y=>[y,y]),"allYears")}${select("game","game",games.map(game=>[game,gameName(game,lang)]),"allGames")}${select("tier","tier",[["major",tr("valve",lang)],["historic",tr("historic",lang)],["premier",tr("premier",lang)]],"allTiers")}</div></div>
      <section id="competitive-results" aria-labelledby="result-title" aria-live="polite">${results(ctx)}</section><aside class="competition-archive-note"><p>${tr("scope",lang)}</p><p>${tr("historyNote",lang)}</p><p>${esc(tr("checked",lang,{date:day(WikiCompetitiveData.updated,lang)}))}</p></aside></section>`;
  }
  const stageTerms = [
    ["3rd Place Team Ranking","Clasificación de terceros","Рейтинг третьих мест"],
    ["Grand Finals?","Gran final","Гранд-финал"], ["Quarter[ -]?Finals?","Cuartos de final","Четвертьфинал"], ["Semi[ -]?Finals?","Semifinales","Полуфинал"],
    ["Third Place Match","Partido por el tercer puesto","Матч за третье место"], ["Seventh Place Match","Partido por el séptimo puesto","Матч за седьмое место"],
    ["5th Place Match","Partido por el quinto puesto","Матч за пятое место"], ["7th Place Match","Partido por el séptimo puesto","Матч за седьмое место"],
    ["9th Place Match","Partido por el noveno puesto","Матч за девятое место"],
    ["Upper[ -]Bracket|Winners?[’']? Bracket","Cuadro superior","Верхняя сетка"], ["Lower[ -]Bracket|Losers?[’']? Bracket","Cuadro inferior","Нижняя сетка"], ["Mid Bracket","Cuadro intermedio","Средняя сетка"],
    ["Challengers Stage","Fase Challengers","Стадия претендентов"], ["Legends Stage","Fase Legends","Стадия легенд"], ["Champions Stage","Fase Champions","Стадия чемпионов"],
    ["Opening Stage","Fase inicial","Начальная стадия"], ["Elimination Stage","Fase eliminatoria","Отборочная стадия"],
    ["Playoff Stage|Playoffs?|Offline playoffs","Eliminatorias","Плей-офф"], ["Online playoffs","Eliminatorias en línea","Онлайн-плей-офф"],
    ["Group Stages?","Fase de grupos","Групповая стадия"], ["Groups Stages","Fases de grupos","Групповые стадии"], ["Swiss Group","Fase suiza","Швейцарская стадия"],
    ["Round Robin","Todos contra todos","Круговая система"], ["Round of 16","Octavos de final","1/8 финала"], ["Round of 32","Dieciseisavos de final","1/16 финала"],
    ["Main event","Evento principal","Основной турнир"], ["Play[ -]in Matches|Play[ -]In","Fase previa","Предварительная стадия"],
    ["Last Chance Qualifier|Last Chance Stage|Last Chance Bracket|Last Chance","Última oportunidad","Последний шанс"],
    ["Qualification Matches|Qualification","Clasificación","Отбор"], ["Placement Matches","Partidos de clasificación","Матчи за места"],
    ["Danish National Finals","Finales nacionales de Dinamarca","Национальные финалы Дании"], ["United Kingdom Finals","Finales del Reino Unido","Финалы Великобритании"],
    ["North America Finals","Finales de Norteamérica","Финалы Северной Америки"], ["Latin America Finals","Finales de Latinoamérica","Финалы Латинской Америки"], ["Pan-Asian Finals","Finales de Asia","Азиатские финалы"],
    ["Wild Card Finals","Finales de repesca","Финалы дополнительного отбора"], ["Regular Season","Temporada regular","Регулярный сезон"], ["Online Stage","Fase en línea","Онлайн-стадия"],
    ["Detailed Results","Resultados detallados","Подробные результаты"], ["Tiebreakers?|Decider Matches|Decider","Desempate","Решающие матчи"],
    ["5th-8th Place Group","Grupo por los puestos 5.º–8.º","Группа за 5–8-е места"],
    ["Group(s)?","Grupo$1","Группа"], ["Round","Ronda","Раунд"], ["Matches|Match","Partidos","Матчи"], ["Finals?","Final","Финал"],
    ["Brackets?","Cuadro","Сетка"], ["Phase","Fase","Фаза"], ["Stage","Fase","Стадия"], ["Week","Semana","Неделя"], ["Day","Día","День"],
    ["High","Cuadro alto","Верхняя часть"], ["Low","Cuadro bajo","Нижняя часть"], ["Mid","Cuadro medio","Средняя часть"], ["Upper","Superior","Верхняя"], ["Lower","Inferior","Нижняя"],
    ["NA","Norteamérica","Северная Америка"], ["EU","Europa","Европа"], ["CIS","CEI","СНГ"]
  ];
  function label(value,lang) {
    let result=String(value || "Main event").replace(/https?:\/\/\S+/g,"").replace(/\s*\/\s*$/g,"").trim();
    if(lang === "en") return result;
    // Work on original text only: translated words are never translated a second time.
    const pattern = new RegExp(stageTerms.map(([term])=>"\\b(?:"+term+")\\b").join("|"),"gi");
    return result.replace(pattern,part=>{
      const term=stageTerms.find(([source])=>new RegExp("^(?:"+source+")$","i").test(part));
      return term ? term[lang === "ru" ? 2 : 1].replace("$1",/s$/i.test(part)?"s":"") : part;
    });
  }
  function phaseOrder(value) {
    const name=value.toLowerCase();
    if(/stage 1|challenger|opening|play.?in|group stage 1|phase 1/.test(name))return 1;
    if(/stage 2|legend|elimination|group stage 2|phase 2/.test(name))return 3;
    if(/stage 3/.test(name))return 4;
    if(/quarter/.test(name))return 6;
    if(/semi/.test(name))return 7;
    if(/grand final/.test(name))return 9;
    if(/champion|playoff|finals/.test(name))return 5;
    return 2;
  }
  function matchDate(value,lang) {
    const match=/^(\w+) (\d{1,2}), (\d{4})/.exec(value || "");
    if(!match)return "";
    const month=["January","February","March","April","May","June","July","August","September","October","November","December"].indexOf(match[1])+1;
    return month?day(`${match[3]}-${String(month).padStart(2,"0")}-${match[2].padStart(2,"0")}`,lang):"";
  }
  function load(year) {
    year=String(year);
    if(WikiCompetitiveYears[year])return Promise.resolve(WikiCompetitiveYears[year]);
    if(pending.has(year))return pending.get(year);
    if(!WikiCompetitiveData.years.includes(Number(year)))return Promise.reject(new Error("unknown year"));
    const request=new Promise((resolve,reject)=>{
      const script=document.createElement("script");
      script.src=new URL(`competitivo/${year}.js?v=${WikiCompetitiveData.version}`,document.baseURI).href;script.async=true;
      script.onload=()=>{script.remove();if(WikiCompetitiveYears[year]){failed.delete(year);resolve(WikiCompetitiveYears[year]);}else{failed.add(year);reject(new Error("missing data"));}};
      script.onerror=()=>{script.remove();failed.add(year);reject(new Error("load failed"));};
      document.head.appendChild(script);
    }).finally(()=>pending.delete(year));
    pending.set(year,request);return request;
  }
  function retry(year) { failed.delete(String(year));return load(year); }
  function sourceBlock(event,lang) {
    const sources=[event,...(event.sources || [])];
    return `<details class="competition-sources"><summary>${tr("sources",lang)}</summary><p>${esc(tr("checked",lang,{date:day(WikiCompetitiveData.updated,lang)}))}</p><p>${tr("coverage",lang)}</p><ul>${sources.map((source,index)=>`<li><a class="text-link" href="${esc(url(source))}" target="_blank" rel="noopener noreferrer">${index?esc(label(source.page.slice(event.page.length+1),lang)):tr("source",lang)}</a></li>`).join("")}</ul><p>${tr("license",lang)} <a class="text-link" href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noopener noreferrer">CC BY-SA 3.0</a></p></details>`;
  }
  function matchCard(match,teams,lang,completed) {
    const a=teams.get(match.a),b=teams.get(match.b);
    const teamRow=(team,id,score,side)=>`<div class="competition-match-team${match.winner===side?" is-winner":""}">${team?`<button type="button" class="competition-team-link" data-comp-jump="${team.anchor}">${esc(team.name)}</button>`:`<span>${tr("unknown",lang)}</span>`}<strong>${score===null?"—":esc(score)}</strong>${match.winner===side?'<span class="sr-only"> · '+tr("winner",lang)+"</span>":""}</div>`;
    return `<article class="competition-match"><p class="competition-match-meta">${esc(matchDate(match.date,lang))}${match.bo?`<span>BO${match.bo}</span>`:""}</p><div aria-label="${tr("series",lang)}">${teamRow(a,match.a,match.s1,1)}${teamRow(b,match.b,match.s2,2)}</div>${!match.finished?`<p class="competition-pending">${tr(completed?"noResult":"pending",lang)}</p>`:""}
      ${match.maps?.length?`<details class="competition-map-scores"><summary>${tr("maps",lang)}</summary><table><thead><tr><th scope="col">${tr("maps",lang)}</th><th scope="col">${esc(a?.name || tr("unknown",lang))}</th><th scope="col">${esc(b?.name || tr("unknown",lang))}</th></tr></thead><tbody>${match.maps.map(map=>`<tr><th scope="row">${esc(map.name || "—")}</th><td>${map.a===null?"—":esc(map.a)}</td><td>${map.b===null?"—":esc(map.b)}</td></tr>`).join("")}</tbody></table></details>`:""}</article>`;
  }
  function teamCards(event,teams,lang) {
    const displayNames=typeof Intl.DisplayNames==="function"?new Intl.DisplayNames([locale(lang)],{type:"region"}):null;
    return `<section class="section" aria-labelledby="competitive-teams"><h2 id="competitive-teams" tabindex="-1">${tr("teams",lang)}</h2><p class="help">${tr("rosterNote",lang)}</p>${event.teamCount>event.teams.length?`<p class="help">${tr("recordedTeams",lang,{known:event.teams.length,total:event.teamCount})}</p>`:""}<div class="competition-team-grid">${[...teams.values()].map(team=>`<article class="competition-team" id="${team.anchor}" tabindex="-1"><h3>${esc(team.name)}</h3>${team.withdrawn?`<p class="help">${tr("withdrawn",lang)}</p>`:""}${team.players?.length?`<ul class="competition-roster">${team.players.map(player=>{
      const country=/^[a-z]{2}$/i.test(player.flag || "")?player.flag.toUpperCase():"",flag=country?String.fromCodePoint(...[...country].map(char=>127397+char.charCodeAt(0))):"";
      let countryName=country;try {countryName=country && displayNames?displayNames.of(country):country;} catch { /* The original two-letter code remains available. */ }
      return `<li><a href="https://liquipedia.net/counterstrike/${encodeURIComponent(player.page.replace(/ /g,"_"))}" target="_blank" rel="noopener noreferrer">${flag?`<span role="img" aria-label="${esc(countryName)}">${flag}</span> `:""}${esc(player.name)}</a>${player.role!=="player" || player.played==="false"?`<small>${[player.role!=="player"?tr(player.role==="coach"?"coach":"substitute",lang):"",player.played==="false"?tr("notPlayed",lang):""].filter(Boolean).join(" · ")}</small>`:""}</li>`;
    }).join("")}</ul>`:`<p class="help">${tr("rosterMissing",lang)}</p>`}</article>`).join("")}</div></section>`;
  }
  function phaseSections(event,teams,lang) {
    const names=[...new Set([...event.matches.map(match=>match.phase),...event.groups.map(group=>group.phase)])].sort((a,b)=>phaseOrder(a)-phaseOrder(b));
    return `<section class="section" aria-labelledby="competitive-phases"><h2 id="competitive-phases" tabindex="-1">${tr("phases",lang)}</h2><p class="help">${tr("bracketHelp",lang)}</p>${names.length?names.map((name,index)=>{
      const matches=event.matches.filter(match=>match.phase===name),rounds=[...new Set(matches.map(match=>match.round))],groups=event.groups.filter(group=>group.phase===name && group.rows.length);
      return `<details class="competition-phase" ${phaseOrder(name)>=5 || names.length===1?"open":""}><summary><span>${esc(label(name,lang))}</span><small>${tr("matchCount",lang,{n:matches.length})}</small></summary>
        ${groups.length?`<div class="competition-group-grid">${groups.map(group=>`<div class="competition-group"><h3>${esc(label(group.name,lang))}</h3><table><thead><tr><th scope="col">${tr("place",lang)}</th><th scope="col">${tr("team",lang)}</th><th scope="col">${tr("wins",lang)}</th><th scope="col">${tr("losses",lang)}</th></tr></thead><tbody>${group.rows.map(row=>`<tr><td>${esc(row.place || "—")}</td><th scope="row">${esc(teams.get(row.team)?.name || row.team)}</th><td>${row.w ?? "—"}</td><td>${row.l ?? "—"}</td></tr>`).join("")}</tbody></table></div>`).join("")}</div>`:""}
        ${matches.length?`<div class="competition-bracket" role="region" tabindex="0" aria-label="${esc(label(name,lang))}">${rounds.map((round,ri)=>`<section class="competition-round" aria-labelledby="competitive-round-${index}-${ri}"><h3 id="competitive-round-${index}-${ri}">${esc(label(round,lang))}</h3>${matches.filter(match=>match.round===round).map(match=>matchCard(match,teams,lang,event.end<=WikiCompetitiveData.updated)).join("")}</section>`).join("")}</div>`:`<p class="help">${tr("noMatches",lang)}</p>`}</details>`;
    }).join(""):`<p class="help">${tr("noMatches",lang)}</p>`}</section>`;
  }
  function detail(record,ctx) {
    const meta=record.competition,lang=ctx.lang,year=meta.start.slice(0,4),event=WikiCompetitiveYears[year]?.[record.id];
    if(WikiCompetitiveYears[year] && !event)failed.add(year);
    const header=`<a class="back-link" href="${esc(ctx.back || "#/competitivo")}">${esc(ctx.backLabel || tr("back",lang))}</a><header class="competition-detail-header"><p class="competition-kicker">${esc(gameName(meta.game,lang))} · ${esc(eventType(meta,lang))}</p><h1 id="page-title" tabindex="-1">${esc(record[lang].title)}</h1><p class="lead">${esc(record[lang].summary)}</p><dl class="competition-facts"><div><dt>${tr("dates",lang)}</dt><dd>${esc(period(meta,lang))}</dd></div><div><dt>${tr("location",lang)}</dt><dd>${esc([meta.city,countryName(meta.country,lang)].filter(Boolean).join(" · ") || "—")}</dd></div><div><dt>${tr("prize",lang)}</dt><dd>${esc(money(meta.prize,lang))}</dd></div><div><dt>${tr("organizer",lang)}</dt><dd>${esc(meta.organizer || "—")}</dd></div></dl><span class="competition-status">${esc(state(meta,lang))}</span></header>`;
    if(!event) {
      if(!failed.has(year))load(year).then(()=>ctx.onReady?.(),()=>ctx.onReady?.());
      return `<article class="page competitive-page">${header}<div class="competition-load" role="status">${failed.has(year)?`<p>${tr("loadError",lang)}</p><button class="btn btn-primary" type="button" data-action="competitive-retry" data-year="${year}">${tr("retry",lang)}</button>`:`<p>${tr("loading",lang)}</p>`}</div></article>`;
    }
    const teams=new Map(event.teams.map((team,index)=>[team.id,{...team,anchor:"competitive-team-"+index}]));
    const winner=teams.get(event.winner),places=event.places.filter(place=>place.place && teams.has(place.team));
    return `<article class="page competitive-page">${header}${winner?`<div class="competition-winner">${trophy}<div><span>${tr("champion",lang)}</span><strong>${esc(winner.name)}</strong></div></div>`:""}<nav class="competition-section-nav" aria-label="${tr("title",lang)}"><button type="button" data-comp-jump="competitive-phases">${tr("phases",lang)}</button><button type="button" data-comp-jump="competitive-teams">${tr("teams",lang)}</button>${ctx.editUrl?`<a href="${esc(ctx.editUrl)}">${tr("edit",lang)}</a>`:""}</nav>
      ${phaseSections(event,teams,lang)}${teamCards(event,teams,lang)}${places.length?`<details class="competition-sources"><summary>${tr("standings",lang)}</summary><div class="competition-table-scroll" tabindex="0"><table><thead><tr><th scope="col">${tr("place",lang)}</th><th scope="col">${tr("team",lang)}</th><th scope="col">${tr("prizeAward",lang)}</th></tr></thead><tbody>${places.map(place=>`<tr><td>${esc(place.place)}</td><th scope="row">${esc(teams.get(place.team).name)}</th><td>${esc(place.prize || "—")}</td></tr>`).join("")}</tbody></table></div></details>`:""}
      ${record[lang].body!==tr("recordBody",lang)?`<section class="section competition-notes"><h2>${tr("notes",lang)}</h2><p>${esc(record[lang].body).replace(/\n/g,"<br>")}</p></section>`:""}${sourceBlock(event,lang)}</article>`;
  }
  return { records,listing,results,detail,card,selection,load,retry,label,tr,text,gameName,byId };
})();
