/* ==================================================================================
   DADOS — fictícios, refletindo o domínio do GymCore (RF/US validados)
   ================================================================================== */
const TODAY_ISO='2026-09-15';
const TODAY=new Date(TODAY_ISO+'T12:00:00');
const ADMIN_NAME='Carla Andrade';
const PT_ID='t1';
const AL_ID='s1';
const GRUPOS=['Peito','Costas','Ombros','Bíceps','Tríceps','Pernas','Core','Cardio','Funcional'];
const METRICAS={
  peso:{label:'Peso (kg)', unit:'kg', get:a=>a.peso},
  gordura:{label:'Gordura corporal (%)', unit:'%', get:a=>a.gordura},
  massa:{label:'Massa muscular (kg)', unit:'kg', get:a=>a.massa},
  imc:{label:'IMC', unit:'', get:a=>a.peso/(a.altura*a.altura)},
};
const MEDIDAS=[['cintura','Cintura'],['quadril','Quadril'],['braco','Braço'],['coxa','Coxa']];

const DB={
  students:[
    {id:'s1',nome:'Marina Costa Ribeiro',cpf:'12345678900',email:'marina.ribeiro@gmail.com',telefone:'(11) 98765-4321',nascimento:'1996-04-12',ativo:true},
    {id:'s2',nome:'Diego Fernandes Souza',cpf:'23456789011',email:'diego.souza@gmail.com',telefone:'(11) 97654-3210',nascimento:'1992-08-23',ativo:true},
    {id:'s3',nome:'Juliana Prado Martins',cpf:'34567890122',email:'ju.prado@gmail.com',telefone:'(11) 96543-2109',nascimento:'1999-01-05',ativo:true},
    {id:'s4',nome:'Bruno Andrade Lima',cpf:'45678901233',email:'bruno.lima@gmail.com',telefone:'(11) 95432-1098',nascimento:'1988-11-30',ativo:true},
    {id:'s5',nome:'Camila dos Santos Rocha',cpf:'56789012344',email:'camila.rocha@gmail.com',telefone:'(11) 94321-0987',nascimento:'1995-06-17',ativo:true},
    {id:'s6',nome:'Thiago Moreira Cardoso',cpf:'67890123455',email:'thiago.cardoso@gmail.com',telefone:'(11) 93210-9876',nascimento:'1990-03-09',ativo:true},
    {id:'s7',nome:'Larissa Almeida Teixeira',cpf:'78901234566',email:'larissa.teixeira@gmail.com',telefone:'(11) 92109-8765',nascimento:'1993-09-21',ativo:false},
    {id:'s8',nome:'Rodrigo Barbosa Nogueira',cpf:'89012345677',email:'rodrigo.nogueira@gmail.com',telefone:'(11) 91098-7654',nascimento:'1997-12-02',ativo:true},
    {id:'s9',nome:'Fernanda Lopes Cavalcante',cpf:'90123456788',email:'fernanda.cavalcante@gmail.com',telefone:'(11) 90987-6543',nascimento:'1994-02-14',ativo:true},
    {id:'s10',nome:'Gustavo Henrique Farias',cpf:'01234567899',email:'gustavo.farias@gmail.com',telefone:'(11) 99887-6655',nascimento:'1991-07-27',ativo:true},
  ],
  trainers:[
    {id:'t1',nome:'Rafael Nunes',cref:'012345-G/SP',email:'rafael.nunes@gymcore.com',especialidades:['Musculação','Funcional'],ativo:true},
    {id:'t2',nome:'Ana Beatriz Ferreira',cref:'098765-G/SP',email:'ana.ferreira@gymcore.com',especialidades:['Funcional','Pilates'],ativo:true},
    {id:'t3',nome:'Marcelo Vinícius Tavares',cref:'054321-G/SP',email:'marcelo.tavares@gymcore.com',especialidades:['Boxe'],ativo:true},
    {id:'t4',nome:'Patrícia Gomes Ribeiro',cref:'011223-G/SP',email:'patricia.ribeiro@gymcore.com',especialidades:['Musculação'],ativo:false},
  ],
  modalidades:[
    {id:'m1',nome:'Musculação',ativo:true},{id:'m2',nome:'Funcional',ativo:true},{id:'m3',nome:'Boxe',ativo:true},
    {id:'m4',nome:'Pilates',ativo:true},{id:'m5',nome:'Crossfit',ativo:true},{id:'m6',nome:'Natação',ativo:true},
  ],
  bonds:[
    {id:'b1',alunoId:'s1',trainerId:'t1',modalidade:'Musculação',inicio:'2025-11-03',fim:null},
    {id:'b2',alunoId:'s1',trainerId:'t2',modalidade:'Funcional',inicio:'2026-02-10',fim:null},
    {id:'b3',alunoId:'s2',trainerId:'t1',modalidade:'Musculação',inicio:'2026-01-15',fim:null},
    {id:'b4',alunoId:'s3',trainerId:'t3',modalidade:'Boxe',inicio:'2026-03-01',fim:null},
    {id:'b5',alunoId:'s4',trainerId:'t4',modalidade:'Musculação',inicio:'2025-06-01',fim:'2026-01-20'},
    {id:'b6',alunoId:'s4',trainerId:'t1',modalidade:'Musculação',inicio:'2026-01-21',fim:null},
    {id:'b7',alunoId:'s5',trainerId:'t2',modalidade:'Pilates',inicio:'2026-04-12',fim:null},
    {id:'b8',alunoId:'s6',trainerId:'t3',modalidade:'Boxe',inicio:'2026-05-02',fim:null},
    {id:'b9',alunoId:'s9',trainerId:'t1',modalidade:'Funcional',inicio:'2026-09-12',fim:null},
    {id:'b10',alunoId:'s8',trainerId:'t2',modalidade:'Funcional',inicio:'2026-07-01',fim:null},
  ],
  plans:[
    {id:'p1',nome:'Mensal Basic',duracaoDias:30,valor:99.90,ativo:true,historico:[{data:'2024-01-01',valor:89.90},{data:'2025-01-01',valor:99.90}]},
    {id:'p2',nome:'Mensal Premium',duracaoDias:30,valor:159.90,ativo:true,historico:[{data:'2024-06-01',valor:149.90},{data:'2025-06-01',valor:159.90}]},
    {id:'p3',nome:'Trimestral Performance',duracaoDias:90,valor:419.70,ativo:true,historico:[{data:'2025-01-01',valor:419.70}]},
    {id:'p4',nome:'Anual Legacy',duracaoDias:365,valor:1499.00,ativo:false,historico:[{data:'2023-01-01',valor:1499.00}]},
  ],
  enrollments:[
    {id:'e1',alunoId:'s1',planoId:'p2',valorContratado:159.90,inicio:'2026-08-01',status:'Ativa'},
    {id:'e2',alunoId:'s2',planoId:'p1',valorContratado:99.90,inicio:'2026-08-05',status:'Ativa'},
    {id:'e3',alunoId:'s3',planoId:'p2',valorContratado:159.90,inicio:'2026-09-10',status:'Pendente'},
    {id:'e4',alunoId:'s4',planoId:'p1',valorContratado:99.90,inicio:'2026-06-01',status:'Ativa'},
    {id:'e5',alunoId:'s5',planoId:'p3',valorContratado:419.70,inicio:'2026-07-15',status:'Ativa'},
    {id:'e6',alunoId:'s6',planoId:'p1',valorContratado:99.90,inicio:'2026-08-20',status:'Ativa'},
    {id:'e7',alunoId:'s7',planoId:'p4',valorContratado:1499.00,inicio:'2025-02-01',status:'Cancelada'},
    {id:'e8',alunoId:'s8',planoId:'p2',valorContratado:159.90,inicio:'2026-09-01',status:'Ativa'},
    {id:'e9',alunoId:'s9',planoId:'p1',valorContratado:99.90,inicio:'2026-09-05',status:'Ativa'},
    {id:'e10',alunoId:'s10',planoId:'p3',valorContratado:399.00,inicio:'2025-12-01',status:'Expirada'},
  ],
  payments:[
    {id:'pg1',alunoId:'s1',enrollmentId:'e1',valor:159.90,vencimento:'2026-09-01',status:'Pago'},
    {id:'pg2',alunoId:'s1',enrollmentId:'e1',valor:159.90,vencimento:'2026-10-01',status:'Pendente'},
    {id:'pg3',alunoId:'s2',enrollmentId:'e2',valor:99.90,vencimento:'2026-09-20',status:'Pendente'},
    {id:'pg4',alunoId:'s3',enrollmentId:'e3',valor:159.90,vencimento:'2026-09-18',status:'Pendente'},
    {id:'pg5',alunoId:'s4',enrollmentId:'e4',valor:99.90,vencimento:'2026-08-01',status:'Vencido'},
    {id:'pg6',alunoId:'s4',enrollmentId:'e4',valor:99.90,vencimento:'2026-07-01',status:'Pago'},
    {id:'pg7',alunoId:'s5',enrollmentId:'e5',valor:419.70,vencimento:'2026-07-15',status:'Pago'},
    {id:'pg8',alunoId:'s6',enrollmentId:'e6',valor:99.90,vencimento:'2026-08-20',status:'Pago'},
    {id:'pg9',alunoId:'s8',enrollmentId:'e8',valor:159.90,vencimento:'2026-09-01',status:'Pago'},
    {id:'pg10',alunoId:'s9',enrollmentId:'e9',valor:99.90,vencimento:'2026-09-05',status:'Pago'},
    {id:'pg11',alunoId:'s10',enrollmentId:'e10',valor:399.00,vencimento:'2026-01-01',status:'Cancelado'},
  ],
  exercises:[
    {id:'x1',nome:'Agachamento livre',grupo:'Pernas',desc:'Barra apoiada nos ombros; desça até as coxas ficarem paralelas ao chão.',ativo:true},
    {id:'x2',nome:'Supino reto',grupo:'Peito',desc:'Deitado no banco, empurre a barra na linha do peito.',ativo:true},
    {id:'x3',nome:'Puxada frontal',grupo:'Costas',desc:'Puxe a barra até a altura do queixo, mantendo o tronco estável.',ativo:true},
    {id:'x4',nome:'Rosca direta',grupo:'Bíceps',desc:'Cotovelos junto ao corpo; flexione sem balançar o tronco.',ativo:true},
    {id:'x5',nome:'Tríceps corda',grupo:'Tríceps',desc:'Extensão no cabo, abrindo a corda ao final do movimento.',ativo:true},
    {id:'x6',nome:'Prancha abdominal',grupo:'Core',desc:'Apoio em antebraços e pontas dos pés, corpo alinhado.',ativo:true},
    {id:'x7',nome:'Leg press 45°',grupo:'Pernas',desc:'Empurre a plataforma sem travar totalmente os joelhos.',ativo:true},
    {id:'x8',nome:'Desenvolvimento militar',grupo:'Ombros',desc:'Em pé, empurre a barra acima da cabeça.',ativo:true},
    {id:'x9',nome:'Remada curvada',grupo:'Costas',desc:'Tronco inclinado, puxe a barra em direção ao abdômen.',ativo:true},
    {id:'x10',nome:'Elevação lateral',grupo:'Ombros',desc:'Eleve os halteres até a linha dos ombros.',ativo:true},
    {id:'x11',nome:'Corrida na esteira',grupo:'Cardio',desc:'Ritmo moderado e constante.',ativo:true},
    {id:'x12',nome:'Burpee',grupo:'Funcional',desc:'Agache, apoie as mãos, estenda as pernas e salte.',ativo:false},
  ],
  workouts:[
    {id:'w1',linhaId:'L1',alunoId:'s1',trainerId:'t1',nome:'Treino Inicial — Adaptação',versao:1,status:'Encerrado',data:'2026-06-01',
      itens:[{exId:'x1',series:'3',reps:'12',carga:'20kg',descanso:'60s',obs:''},{exId:'x7',series:'3',reps:'15',carga:'40kg',descanso:'60s',obs:''}]},
    {id:'w2',linhaId:'L1',alunoId:'s1',trainerId:'t1',nome:'Treino A — Hipertrofia',versao:2,status:'Ativo',data:'2026-08-15',
      itens:[{exId:'x1',series:'4',reps:'10',carga:'32kg',descanso:'75s',obs:'Cadência controlada'},{exId:'x2',series:'4',reps:'10',carga:'28kg',descanso:'75s',obs:''},{exId:'x6',series:'3',reps:'45s',carga:'—',descanso:'40s',obs:''}]},
    {id:'w3',linhaId:'L2',alunoId:'s2',trainerId:'t1',nome:'Treino Full Body',versao:1,status:'Ativo',data:'2026-08-20',
      itens:[{exId:'x3',series:'4',reps:'10',carga:'48kg',descanso:'60s',obs:''},{exId:'x4',series:'3',reps:'12',carga:'14kg',descanso:'45s',obs:''},{exId:'x5',series:'3',reps:'12',carga:'18kg',descanso:'45s',obs:''}]},
    {id:'w4',linhaId:'L3',alunoId:'s4',trainerId:'t1',nome:'Treino de Retorno',versao:1,status:'Ativo',data:'2026-02-01',
      itens:[{exId:'x1',series:'3',reps:'12',carga:'16kg',descanso:'60s',obs:'Foco em técnica'},{exId:'x8',series:'3',reps:'10',carga:'12kg',descanso:'60s',obs:''}]},
    {id:'w5',linhaId:'L4',alunoId:'s9',trainerId:'t1',nome:'Treino Funcional Base',versao:1,status:'Ativo',data:'2026-09-13',
      itens:[{exId:'x6',series:'3',reps:'40s',carga:'—',descanso:'30s',obs:''},{exId:'x7',series:'3',reps:'15',carga:'50kg',descanso:'50s',obs:''}]},
  ],
  assessments:[
    {id:'as1',alunoId:'s1',data:'2026-03-10',peso:68.4,altura:1.68,gordura:29.0,massa:24.5,obs:'Avaliação inicial.',medidas:{cintura:78,quadril:98,braco:27,coxa:57}},
    {id:'as2',alunoId:'s1',data:'2026-08-12',peso:65.1,altura:1.68,gordura:24.5,massa:26.2,obs:'Boa evolução, manter cardio.',medidas:{cintura:73,quadril:96,braco:27.5,coxa:56}},
    {id:'as3',alunoId:'s2',data:'2026-08-01',peso:81.2,altura:1.79,gordura:22.0,massa:34.0,obs:'',medidas:{cintura:86,quadril:98,braco:34,coxa:58}},
    {id:'as4',alunoId:'s4',data:'2026-06-05',peso:90.0,altura:1.75,gordura:31.0,massa:32.0,obs:'Retorno pós-pausa.',medidas:{}},
    {id:'as5',alunoId:'s9',data:'2026-09-13',peso:60.5,altura:1.62,gordura:26.0,massa:22.0,obs:'',medidas:{}},
  ],
  goals:[
    {id:'g1',alunoId:'s1',metrica:'gordura',inicial:29.0,alvo:22.0,dataAlvo:'2026-11-30',criadaPor:'Rafael Nunes'},
    {id:'g2',alunoId:'s1',metrica:'massa',inicial:24.5,alvo:28.0,dataAlvo:'2026-12-15',criadaPor:'Rafael Nunes'},
    {id:'g3',alunoId:'s1',metrica:'imc',inicial:24.2,alvo:23.5,dataAlvo:'2026-09-30',criadaPor:'Rafael Nunes'},
    {id:'g4',alunoId:'s2',metrica:'gordura',inicial:22.0,alvo:18.0,dataAlvo:'2027-01-31',criadaPor:'Rafael Nunes'},
  ],
  checkins:{
    s1:[{d:'2026-09-13',h:'07:10'},{d:'2026-09-11',h:'06:52'},{d:'2026-09-09',h:'18:30'},{d:'2026-09-08',h:'07:05'},{d:'2026-09-06',h:'09:15'},{d:'2026-09-04',h:'06:48'},{d:'2026-09-02',h:'18:42'},{d:'2026-08-30',h:'08:20'},{d:'2026-08-28',h:'07:01'}],
  },
  notifications:{
    admin:[
      {id:'na1',texto:'Bruno Andrade Lima está com pagamento vencido desde 01/08.',data:'2026-09-14',lida:false},
      {id:'na2',texto:'Juliana Prado Martins tem uma matrícula aguardando o primeiro pagamento (vence em 18/09).',data:'2026-09-13',lida:false},
      {id:'na3',texto:'Diego Fernandes Souza tem cobrança pendente com vencimento em 20/09.',data:'2026-09-11',lida:true},
    ],
    t1:[
      {id:'nt1',texto:'Fernanda Lopes Cavalcante foi atribuída a você em Funcional.',data:'2026-09-12',lida:false},
      {id:'nt2',texto:'Diego Fernandes Souza foi atribuído a você em Musculação.',data:'2026-01-15',lida:true},
    ],
    s1:[
      {id:'ns1',texto:'Seu pagamento de R$ 159,90 vence em 01/10/2026.',data:'2026-09-14',lida:false},
      {id:'ns2',texto:'Rafael Nunes atualizou a sua prescrição de treino.',data:'2026-08-15',lida:true},
    ],
  },
  audit:[
    {data:'2026-09-14 09:12',evento:'Pagamento vencido',responsavel:'Sistema',desc:'Cobrança de Bruno Andrade Lima (venc. 01/08/2026) marcada como Vencida.'},
    {data:'2026-09-12 11:30',evento:'Vínculo criado',responsavel:'Carla Andrade',desc:'Rafael Nunes atribuído a Fernanda Lopes Cavalcante em Funcional.'},
    {data:'2026-09-05 08:02',evento:'Pagamento confirmado',responsavel:'Fernanda Lopes Cavalcante',desc:'Pagamento de R$ 99,90 confirmado; matrícula de Fernanda Lopes Cavalcante ativada automaticamente.'},
    {data:'2026-08-15 17:20',evento:'Nova prescrição de treino',responsavel:'Rafael Nunes',desc:'Treino "Treino A — Hipertrofia" criado para Marina Costa Ribeiro, substituindo a versão anterior.'},
    {data:'2026-08-12 10:05',evento:'Avaliação física registrada',responsavel:'Rafael Nunes',desc:'Nova avaliação para Marina Costa Ribeiro (peso 65,1 kg, gordura 24,5%).'},
    {data:'2026-01-21 09:00',evento:'Vínculo criado',responsavel:'Carla Andrade',desc:'Rafael Nunes atribuído a Bruno Andrade Lima em Musculação.'},
    {data:'2026-01-20 16:15',evento:'Vínculo encerrado',responsavel:'Carla Andrade',desc:'Vínculo entre Patrícia Gomes Ribeiro e Bruno Andrade Lima encerrado.'},
  ],
};
const REVENUE_DEMO=[{m:'Abr',v:14230},{m:'Mai',v:15870},{m:'Jun',v:16410},{m:'Jul',v:17920},{m:'Ago',v:18640},{m:'Set',v:12180}];

let seq=1000; const uid=p=>p+(seq++);
let demoMin=9*60+41;
function stamp(){ demoMin++; return `${TODAY_ISO} ${String(Math.floor(demoMin/60)).padStart(2,'0')}:${String(demoMin%60).padStart(2,'0')}`; }
function logEvent(evento,responsavel,desc){ DB.audit.unshift({data:stamp(),evento,responsavel,desc}); }
