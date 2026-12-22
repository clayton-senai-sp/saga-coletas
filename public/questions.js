export const sections = [
{title:"Seu papel na empresa", questions:[
 {id:"q01",label:"Nome do participante (opcional)",type:"text",optional:true},
 {id:"q02",label:"Cargo ou função",type:"text"},
 {id:"q03",label:"Área de atuação",type:"single",options:["PCP / planejamento","Produção / operação","Setup / manutenção","Qualidade","Gestão","TI","Outra"]},
 {id:"q04",label:"Qual é a sua relação com o planejamento da produção?",type:"multi",options:["Planejo","Aprovo decisões","Executo a programação","Acompanho indicadores","Presto suporte","Outra","Não se aplica"]}
]},
{title:"Processo atual",questions:[
 {id:"q05",label:"Quais ferramentas são utilizadas atualmente?",type:"multi",options:["Excel / planilhas","ERP","Sistema de planejamento","Documentos em papel","Comunicação verbal","Outra","Não sei avaliar"]},
 {id:"q06",label:"Quanto tempo, aproximadamente, é necessário para elaborar o planejamento?",type:"text",help:"Informe unidade e período, ou responda “Não sei avaliar”."},
 {id:"q07",label:"Quais são as principais dificuldades do processo?",type:"multi",options:["Dependência de planilhas","Demora no planejamento","Incompatibilidade entre máquinas e moldes","Dificuldades de setup","Conflitos de programação","Alterações dos pedidos","Dificuldade de acompanhar a produção","Nenhuma","Outras"]},
 {id:"q08",label:"Com que frequência o planejamento precisa ser alterado?",type:"single",options:["Diariamente","Algumas vezes por semana","Semanalmente","Esporadicamente","Nunca","Não sei avaliar"]},
 {id:"q09",label:"Quais são as consequências de falhas no planejamento?",type:"multi",options:["Atrasos","Retrabalho","Paradas","Ociosidade","Horas extras","Conflitos de recursos","Nenhuma","Outras / não sei avaliar"]},
 {id:"q10",label:"Descreva uma situação real de dificuldade ou replanejamento (opcional).",type:"long",optional:true,help:"Não inclua nomes de clientes, preços, dados pessoais ou informações comerciais confidenciais."}
]},
{title:"Regras de negócio",questions:[
 {id:"q11",label:"Quais são as etapas do setup e o tempo de cada uma?",type:"long"},
 {id:"q12",label:"Quais são os horários permitidos para realizar o setup?",type:"long"},
 {id:"q13",label:"Como funcionam os turnos de produção, incluindo finais de semana?",type:"long"},
 {id:"q14",label:"Qual antecedência deve ser considerada em relação à data de entrega?",type:"long"},
 {id:"q15",label:"Como são definidas as prioridades das ordens de produção?",type:"long"},
 {id:"q16",label:"Quais restrições existem na utilização de máquinas, moldes e trocadores de calor?",type:"long"},
 {id:"q17",label:"Quem é responsável por aprovar ou alterar o planejamento?",type:"text"}
]},
{title:"Avaliação da solução apresentada",questions:[
 {id:"q18",label:"A solução está alinhada às necessidades da empresa.",type:"rating"},
 {id:"q19",label:"A automatização do planejamento pode reduzir o trabalho manual.",type:"rating"},
 {id:"q20",label:"O sequenciamento de ordens pode auxiliar o PCP.",type:"rating"},
 {id:"q21",label:"O planejamento e os indicadores podem apoiar a tomada de decisão.",type:"rating"},
 {id:"q22",label:"A solução apresenta potencial de utilização na empresa.",type:"rating"}
]},
{title:"Melhorias e autorização",questions:[
 {id:"q23",label:"Quais funcionalidades considera indispensáveis?",type:"long"},
 {id:"q24",label:"Quais melhorias sugere para a solução?",type:"long",optional:true},
 {id:"q25",label:"Considera interessante a continuidade do desenvolvimento?",type:"single",options:["Sim","Não","Sim, com ressalvas","Não sei avaliar"]},
 {id:"q26",label:"Autorizo o uso das respostas para fins acadêmicos, com acesso restrito ao professor e à equipe autorizada. Autorizo apenas a divulgação de sínteses sem identificação e sem informações comerciais confidenciais.",type:"consent"}
]}];
export const questions=sections.flatMap(s=>s.questions);
export const labels={"1":"Discordo totalmente","2":"Discordo","3":"Neutro","4":"Concordo","5":"Concordo totalmente","NA":"Não sei avaliar"};
