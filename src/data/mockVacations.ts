import { VacationRecord, Employee, NotificationAlert } from '../types';

export const INITIAL_EMPLOYEES: Employee[] = [
  // -------------------------------------------------------------
  // 1. PREVER CAMPOS ELISEOS FUNERARIA LTDA (CNPJ: 52.305.422/0002-50) - 38 Empregados
  // -------------------------------------------------------------
  { id: 'emp-pce2-143', name: 'ADIRSON BARBOSA FERNANDES', cnpj: '52.305.422/0002-50', empresa: 'Prever Campos Elíseos Funerária Ltda', registrationCode: '143', department: '', role: '', admissionDate: '2024-04-17', email: 'adirson.fernandes@prever.com.br' },
  { id: 'emp-pce2-140', name: 'ALEXSANDRO SILVA SANTOS', cnpj: '52.305.422/0002-50', empresa: 'Prever Campos Elíseos Funerária Ltda', registrationCode: '140', department: '', role: '', admissionDate: '2022-07-26', email: 'alexsandro.santos@prever.com.br' },
  { id: 'emp-pce2-47', name: 'ANTONIO CAMACHO NETO', cnpj: '52.305.422/0002-50', empresa: 'Prever Campos Elíseos Funerária Ltda', registrationCode: '47', department: '', role: '', admissionDate: '2016-02-18', email: 'antonio.camacho@prever.com.br' },
  { id: 'emp-pce2-157', name: 'BRUNO EDUARDO BOVO SILVA', cnpj: '52.305.422/0002-50', empresa: 'Prever Campos Elíseos Funerária Ltda', registrationCode: '157', department: '', role: '', admissionDate: '2025-01-14', email: 'bruno.bovo@prever.com.br' },
  { id: 'emp-pce2-95', name: 'CARLOS ANDRÉ FERNANDES CAMARA', cnpj: '52.305.422/0002-50', empresa: 'Prever Campos Elíseos Funerária Ltda', registrationCode: '95', department: '', role: '', admissionDate: '2016-02-18', email: 'carlos.camara@prever.com.br' },
  { id: 'emp-pce2-112', name: 'CARLOS EDUARDO PIMENTEL', cnpj: '52.305.422/0002-50', empresa: 'Prever Campos Elíseos Funerária Ltda', registrationCode: '112', department: '', role: '', admissionDate: '2021-12-01', email: 'carlos.pimentel@prever.com.br' },
  { id: 'emp-pce2-126', name: 'CARLOS RAFAEL GIROTTO', cnpj: '52.305.422/0002-50', empresa: 'Prever Campos Elíseos Funerária Ltda', registrationCode: '126', department: '', role: '', admissionDate: '2023-04-24', email: 'carlos.girotto@prever.com.br' },
  { id: 'emp-pce2-174', name: 'CLAUDINEI APARECIDO ZAGATO', cnpj: '52.305.422/0002-50', empresa: 'Prever Campos Elíseos Funerária Ltda', registrationCode: '174', department: '', role: '', admissionDate: '2026-05-25', email: 'claudinei.zagato@prever.com.br' },
  { id: 'emp-pce2-84', name: 'DANIEL DA SILVA PRISANTELLI', cnpj: '52.305.422/0002-50', empresa: 'Prever Campos Elíseos Funerária Ltda', registrationCode: '84', department: '', role: '', admissionDate: '2018-04-23', email: 'daniel.prisantelli@prever.com.br' },
  { id: 'emp-pce2-141', name: 'EDGAR MARCELO COSTA VELLOSO', cnpj: '52.305.422/0002-50', empresa: 'Prever Campos Elíseos Funerária Ltda', registrationCode: '141', department: '', role: '', admissionDate: '2024-04-02', email: 'edgar.velloso@prever.com.br' },
  { id: 'emp-pce2-169', name: 'ELIETE JANE SILVA DE SOUSA', cnpj: '52.305.422/0002-50', empresa: 'Prever Campos Elíseos Funerária Ltda', registrationCode: '169', department: '', role: '', admissionDate: '2026-02-02', email: 'eliete.sousa@prever.com.br' },
  { id: 'emp-pce2-165', name: 'FERNANDA DA SILVA DE OLIVEIRA', cnpj: '52.305.422/0002-50', empresa: 'Prever Campos Elíseos Funerária Ltda', registrationCode: '165', department: '', role: '', admissionDate: '2025-10-22', email: 'fernanda.oliveira@prever.com.br' },
  { id: 'emp-pce2-171', name: 'GUILHERME DONIZETTI LEMES VIERA', cnpj: '52.305.422/0002-50', empresa: 'Prever Campos Elíseos Funerária Ltda', registrationCode: '171', department: '', role: '', admissionDate: '2026-03-09', email: 'guilherme.viera@prever.com.br' },
  { id: 'emp-pce2-139', name: 'IVANIR VALDIR STUMM', cnpj: '52.305.422/0002-50', empresa: 'Prever Campos Elíseos Funerária Ltda', registrationCode: '139', department: '', role: '', admissionDate: '2021-04-14', email: 'ivanir.stumm@prever.com.br' },
  { id: 'emp-pce2-172', name: 'JOSÉ DOUGLAS MOREIRA FERREIRA', cnpj: '52.305.422/0002-50', empresa: 'Prever Campos Elíseos Funerária Ltda', registrationCode: '172', department: '', role: '', admissionDate: '2026-03-09', email: 'jose.ferreira@prever.com.br' },
  { id: 'emp-pce2-154', name: 'JOSE VICTOR FERNANDES', cnpj: '52.305.422/0002-50', empresa: 'Prever Campos Elíseos Funerária Ltda', registrationCode: '154', department: '', role: '', admissionDate: '2024-09-09', email: 'jose.fernandes@prever.com.br' },
  { id: 'emp-pce2-147', name: 'JOSIANDERSON FABIO COELHO', cnpj: '52.305.422/0002-50', empresa: 'Prever Campos Elíseos Funerária Ltda', registrationCode: '147', department: '', role: '', admissionDate: '2024-05-02', email: 'josianderson.coelho@prever.com.br' },
  { id: 'emp-pce2-164', name: 'JULIO CESAR OLIVEIRA DE FREITAS', cnpj: '52.305.422/0002-50', empresa: 'Prever Campos Elíseos Funerária Ltda', registrationCode: '164', department: '', role: '', admissionDate: '2025-09-01', email: 'julio.freitas@prever.com.br' },
  { id: 'emp-pce2-156', name: 'KLEBER ROBERTO DA SILVA', cnpj: '52.305.422/0002-50', empresa: 'Prever Campos Elíseos Funerária Ltda', registrationCode: '156', department: '', role: '', admissionDate: '2025-01-06', email: 'kleber.silva@prever.com.br' },
  { id: 'emp-pce2-145', name: 'LEONEL MATEUS RODRIGUES PRADO', cnpj: '52.305.422/0002-50', empresa: 'Prever Campos Elíseos Funerária Ltda', registrationCode: '145', department: '', role: '', admissionDate: '2024-04-17', email: 'leonel.prado@prever.com.br' },
  { id: 'emp-pce2-158', name: 'LUIZ CARLOS JUSTINO', cnpj: '52.305.422/0002-50', empresa: 'Prever Campos Elíseos Funerária Ltda', registrationCode: '158', department: '', role: '', admissionDate: '2025-01-14', email: 'luiz.justino@prever.com.br' },
  { id: 'emp-pce2-168', name: 'MANOEL MESSIAS DANTAS DA SILVA', cnpj: '52.305.422/0002-50', empresa: 'Prever Campos Elíseos Funerária Ltda', registrationCode: '168', department: '', role: '', admissionDate: '2025-11-17', email: 'manoel.dantas@prever.com.br' },
  { id: 'emp-pce2-134', name: 'MARCELO MARQUES DA SILVA', cnpj: '52.305.422/0002-50', empresa: 'Prever Campos Elíseos Funerária Ltda', registrationCode: '134', department: '', role: '', admissionDate: '2023-08-15', email: 'marcelo.silva@prever.com.br' },
  { id: 'emp-pce2-75', name: 'MARCOS CEZARIO DA SILVA', cnpj: '52.305.422/0002-50', empresa: 'Prever Campos Elíseos Funerária Ltda', registrationCode: '75', department: '', role: '', admissionDate: '2016-06-14', email: 'marcos.cezario@prever.com.br' },
  { id: 'emp-pce2-55', name: 'MARCOS RONALDO DIAS', cnpj: '52.305.422/0002-50', empresa: 'Prever Campos Elíseos Funerária Ltda', registrationCode: '55', department: '', role: '', admissionDate: '2016-03-04', email: 'marcos.dias@prever.com.br' },
  { id: 'emp-pce2-173', name: 'MARLON DE ARAUJO ORTEIRO', cnpj: '52.305.422/0002-50', empresa: 'Prever Campos Elíseos Funerária Ltda', registrationCode: '173', department: '', role: '', admissionDate: '2026-05-04', email: 'marlon.orteiro@prever.com.br' },
  { id: 'emp-pce2-121', name: 'MICAELA CRISTINA RAMOS', cnpj: '52.305.422/0002-50', empresa: 'Prever Campos Elíseos Funerária Ltda', registrationCode: '121', department: '', role: '', admissionDate: '2022-11-21', email: 'micaela.ramos@prever.com.br' },
  { id: 'emp-pce2-63', name: 'NATALINO JESUS CABRAL', cnpj: '52.305.422/0002-50', empresa: 'Prever Campos Elíseos Funerária Ltda', registrationCode: '63', department: '', role: '', admissionDate: '2016-03-04', email: 'natalino.cabral@prever.com.br' },
  { id: 'emp-pce2-149', name: 'PATRICIA PAOLA REINA SERAFIM', cnpj: '52.305.422/0002-50', empresa: 'Prever Campos Elíseos Funerária Ltda', registrationCode: '149', department: '', role: '', admissionDate: '2024-06-03', email: 'patricia.serafim@prever.com.br' },
  { id: 'emp-pce2-85', name: 'PAULO HENRIQUE MORELLI', cnpj: '52.305.422/0002-50', empresa: 'Prever Campos Elíseos Funerária Ltda', registrationCode: '85', department: '', role: '', admissionDate: '2018-06-18', email: 'paulo.morelli@prever.com.br' },
  { id: 'emp-pce2-162', name: 'PRISCILA ROBERTA COSTA DOS SANTOS', cnpj: '52.305.422/0002-50', empresa: 'Prever Campos Elíseos Funerária Ltda', registrationCode: '162', department: '', role: '', admissionDate: '2025-04-16', email: 'priscila.santos@prever.com.br' },
  { id: 'emp-pce2-38', name: 'RAFAEL BORGES DE OLIVEIRA', cnpj: '52.305.422/0002-50', empresa: 'Prever Campos Elíseos Funerária Ltda', registrationCode: '38', department: '', role: '', admissionDate: '2016-01-11', email: 'rafael.oliveira@prever.com.br' },
  { id: 'emp-pce2-116', name: 'REGINA PATRICIA TEIXEIRA DA SILVA', cnpj: '52.305.422/0002-50', empresa: 'Prever Campos Elíseos Funerária Ltda', registrationCode: '116', department: '', role: '', admissionDate: '2022-01-27', email: 'regina.silva@prever.com.br' },
  { id: 'emp-pce2-129', name: 'ROBERTA GIORGETI', cnpj: '52.305.422/0002-50', empresa: 'Prever Campos Elíseos Funerária Ltda', registrationCode: '129', department: '', role: '', admissionDate: '2023-07-03', email: 'roberta.giorgeti@prever.com.br' },
  { id: 'emp-pce2-136', name: 'RODRIGO DE CAMPOS ALVES', cnpj: '52.305.422/0002-50', empresa: 'Prever Campos Elíseos Funerária Ltda', registrationCode: '136', department: '', role: '', admissionDate: '2023-10-23', email: 'rodrigo.alves@prever.com.br' },
  { id: 'emp-pce2-69', name: 'RODRIGO JACON FOLIETTI', cnpj: '52.305.422/0002-50', empresa: 'Prever Campos Elíseos Funerária Ltda', registrationCode: '69', department: '', role: '', admissionDate: '2016-05-04', email: 'rodrigo.folietti@prever.com.br' },
  { id: 'emp-pce2-163', name: 'TALITA EMILY DE SOUZA', cnpj: '52.305.422/0002-50', empresa: 'Prever Campos Elíseos Funerária Ltda', registrationCode: '163', department: '', role: '', admissionDate: '2025-08-04', email: 'talita.souza@prever.com.br' },
  { id: 'emp-pce2-159', name: 'WELLINGTON SCANDAROLLI DE SOUSA', cnpj: '52.305.422/0002-50', empresa: 'Prever Campos Elíseos Funerária Ltda', registrationCode: '159', department: '', role: '', admissionDate: '2025-04-16', email: 'wellington.sousa@prever.com.br' },

  // -------------------------------------------------------------
  // 2. UNIPREV ASSISTENCIA FAMILIAR E FUNERARIA (CNPJ: 43.060.865/0001-56) - 23 Empregados Oficiais
  // -------------------------------------------------------------
  { id: 'emp-uni-18', name: 'ADILSON APARECIDO STELLA', cnpj: '43.060.865/0001-56', empresa: 'Uniprev Assistência Familiar e Funerária', registrationCode: '18', department: '', role: '', admissionDate: '2017-10-26', email: 'adilson.stella@uniprev.com.br' },
  { id: 'emp-uni-2', name: 'ADRIANA DOS SANTOS MACHADO', cnpj: '43.060.865/0001-56', empresa: 'Uniprev Assistência Familiar e Funerária', registrationCode: '2', department: '', role: '', admissionDate: '2016-03-24', email: 'adriana.machado@uniprev.com.br' },
  { id: 'emp-uni-3', name: 'ADRIANA MARCIA DE ALMEIDA', cnpj: '43.060.865/0001-56', empresa: 'Uniprev Assistência Familiar e Funerária', registrationCode: '3', department: '', role: '', admissionDate: '2016-03-24', email: 'adriana.almeida@uniprev.com.br' },
  { id: 'emp-uni-50', name: 'AURICEIA GOMES DUARTE', cnpj: '43.060.865/0001-56', empresa: 'Uniprev Assistência Familiar e Funerária', registrationCode: '50', department: '', role: '', admissionDate: '2026-06-15', email: 'auriceia.duarte@uniprev.com.br' },
  { id: 'emp-uni-45', name: 'CLAUDIA MARIA MARQUES LOPES', cnpj: '43.060.865/0001-56', empresa: 'Uniprev Assistência Familiar e Funerária', registrationCode: '45', department: '', role: '', admissionDate: '2023-06-13', email: 'claudia.lopes@uniprev.com.br' },
  { id: 'emp-uni-5', name: 'CRISTIANO LINO DE ALMEIDA', cnpj: '43.060.865/0001-56', empresa: 'Uniprev Assistência Familiar e Funerária', registrationCode: '5', department: '', role: '', admissionDate: '2016-04-14', email: 'cristiano.almeida@uniprev.com.br' },
  { id: 'emp-uni-6', name: 'ELISANGELA MARCIA MARTINS ALVES', cnpj: '43.060.865/0001-56', empresa: 'Uniprev Assistência Familiar e Funerária', registrationCode: '6', department: '', role: '', admissionDate: '2016-03-24', email: 'elisangela.alves@uniprev.com.br' },
  { id: 'emp-uni-29', name: 'ERLI APARECIDA DA FONSECA', cnpj: '43.060.865/0001-56', empresa: 'Uniprev Assistência Familiar e Funerária', registrationCode: '29', department: '', role: '', admissionDate: '2016-04-14', email: 'erli.fonseca@uniprev.com.br' },
  { id: 'emp-uni-7', name: 'FERNANDA RUIZ', cnpj: '43.060.865/0001-56', empresa: 'Uniprev Assistência Familiar e Funerária', registrationCode: '7', department: '', role: '', admissionDate: '2016-03-24', email: 'fernanda.ruiz@uniprev.com.br' },
  { id: 'emp-uni-42', name: 'GUILHERME HENRIQUE VALERIO DA SILVA', cnpj: '43.060.865/0001-56', empresa: 'Uniprev Assistência Familiar e Funerária', registrationCode: '42', department: '', role: '', admissionDate: '2022-07-06', email: 'guilherme.valerio@uniprev.com.br' },
  { id: 'emp-uni-37', name: 'HALINE MARTINS FERNANDES', cnpj: '43.060.865/0001-56', empresa: 'Uniprev Assistência Familiar e Funerária', registrationCode: '37', department: '', role: '', admissionDate: '2022-05-16', email: 'haline.fernandes@uniprev.com.br' },
  { id: 'emp-uni-20', name: 'JOSE RICARDO DIAS', cnpj: '43.060.865/0001-56', empresa: 'Uniprev Assistência Familiar e Funerária', registrationCode: '20', department: '', role: '', admissionDate: '2019-08-06', email: 'jose.dias@uniprev.com.br' },
  { id: 'emp-uni-11', name: 'KATIA REGINA GOBBI DOS SANTOS', cnpj: '43.060.865/0001-56', empresa: 'Uniprev Assistência Familiar e Funerária', registrationCode: '11', department: '', role: '', admissionDate: '2016-03-16', email: 'katia.gobbi@uniprev.com.br' },
  { id: 'emp-uni-12', name: 'LEONARDO ALVES DOS SANTOS', cnpj: '43.060.865/0001-56', empresa: 'Uniprev Assistência Familiar e Funerária', registrationCode: '12', department: '', role: '', admissionDate: '2016-04-14', email: 'leonardo.santos@uniprev.com.br' },
  { id: 'emp-uni-21', name: 'MARIA ISABEL FERNANDES DEVICARO', cnpj: '43.060.865/0001-56', empresa: 'Uniprev Assistência Familiar e Funerária', registrationCode: '21', department: '', role: '', admissionDate: '2017-11-13', email: 'isabel.devicaro@uniprev.com.br' },
  { id: 'emp-uni-13', name: 'MICHELLE CRISTINA CASARINI RODRIGUES', cnpj: '43.060.865/0001-56', empresa: 'Uniprev Assistência Familiar e Funerária', registrationCode: '13', department: '', role: '', admissionDate: '2016-04-14', email: 'michelle.casarini@uniprev.com.br' },
  { id: 'emp-uni-38', name: 'RAFAEL DE JESUS ALCANTARA', cnpj: '43.060.865/0001-56', empresa: 'Uniprev Assistência Familiar e Funerária', registrationCode: '38', department: '', role: '', admissionDate: '2022-05-23', email: 'rafael.alcantara@uniprev.com.br' },
  { id: 'emp-uni-23', name: 'Rosemeire Simone Passos', cnpj: '43.060.865/0001-56', empresa: 'Uniprev Assistência Familiar e Funerária', registrationCode: '23', department: '', role: '', admissionDate: '2005-01-03', email: 'rosemeire.passos@uniprev.com.br' },
  { id: 'emp-uni-16', name: 'SONIA MARIA JACOB', cnpj: '43.060.865/0001-56', empresa: 'Uniprev Assistência Familiar e Funerária', registrationCode: '16', department: '', role: '', admissionDate: '2016-05-27', email: 'sonia.jacob@uniprev.com.br' },
  { id: 'emp-uni-31', name: 'Tatiana Placa Kravaski', cnpj: '43.060.865/0001-56', empresa: 'Uniprev Assistência Familiar e Funerária', registrationCode: '31', department: '', role: '', admissionDate: '2021-11-17', email: 'tatiana.kravaski@uniprev.com.br' },
  { id: 'emp-uni-41', name: 'TIAGO GARCIA', cnpj: '43.060.865/0001-56', empresa: 'Uniprev Assistência Familiar e Funerária', registrationCode: '41', department: '', role: '', admissionDate: '2022-07-04', email: 'tiago.garcia@uniprev.com.br' },
  { id: 'emp-uni-40', name: 'VIVIANE TASSO DOS SANTOS RIBEIRO DOMINGUES', cnpj: '43.060.865/0001-56', empresa: 'Uniprev Assistência Familiar e Funerária', registrationCode: '40', department: '', role: '', admissionDate: '2016-04-14', email: 'viviane.tasso@uniprev.com.br' },
  { id: 'emp-uni-25', name: 'WILLIAM BELOMO', cnpj: '43.060.865/0001-56', empresa: 'Uniprev Assistência Familiar e Funerária', registrationCode: '25', department: '', role: '', admissionDate: '2021-07-05', email: 'william.belomo@uniprev.com.br' },

  // -------------------------------------------------------------
  // 3. AMPAF - AMPARO E ASSISTENCIA A FAMILIA (10.315.449/0003-64 e 0004-45) - 18 Empregados
  // -------------------------------------------------------------
  { id: 'emp-amp3-10', name: 'CAUANA CRISTINA CRISOSTOMO', cnpj: '10.315.449/0003-64', empresa: 'AMPAF - Amparo e Assistência à Família', registrationCode: '10', department: '', role: '', admissionDate: '2023-06-26', email: 'cauana.crisostomo@ampaf.com.br' },
  { id: 'emp-amp3-11', name: 'JULIANA SOUZA ERMINIO PEREIRA', cnpj: '10.315.449/0003-64', empresa: 'AMPAF - Amparo e Assistência à Família', registrationCode: '11', department: '', role: '', admissionDate: '2025-09-01', email: 'juliana.pereira@ampaf.com.br' },
  { id: 'emp-amp3-12', name: 'LARISSA ARRUDA GABAN', cnpj: '10.315.449/0003-64', empresa: 'AMPAF - Amparo e Assistência à Família', registrationCode: '12', department: '', role: '', admissionDate: '2025-10-22', email: 'larissa.gaban@ampaf.com.br' },
  { id: 'emp-amp3-2', name: 'MICHELE RENATA CERBEL DA SILVA', cnpj: '10.315.449/0003-64', empresa: 'AMPAF - Amparo e Assistência à Família', registrationCode: '2', department: '', role: '', admissionDate: '2022-02-14', email: 'michele.silva@ampaf.com.br' },
  { id: 'emp-amp3-9', name: 'VANUZA APARECIDA ALEXANDRE MOURA', cnpj: '10.315.449/0003-64', empresa: 'AMPAF - Amparo e Assistência à Família', registrationCode: '9', department: '', role: '', admissionDate: '2024-03-02', email: 'vanuza.moura@ampaf.com.br' },
  { id: 'emp-amp3-15', name: 'ALAN ALVES DE FREITAS', cnpj: '10.315.449/0003-64', empresa: 'AMPAF - Amparo e Assistência à Família', registrationCode: '15', department: '', role: '', admissionDate: '2024-05-10', email: 'alan.freitas@ampaf.com.br' },
  { id: 'emp-amp3-18', name: 'BEATRIZ MARIA DA CONCEICAO', cnpj: '10.315.449/0003-64', empresa: 'AMPAF - Amparo e Assistência à Família', registrationCode: '18', department: '', role: '', admissionDate: '2024-08-01', email: 'beatriz.conceicao@ampaf.com.br' },
  { id: 'emp-amp3-21', name: 'CLAUDEIR LOPES DA SILVA', cnpj: '10.315.449/0003-64', empresa: 'AMPAF - Amparo e Assistência à Família', registrationCode: '21', department: '', role: '', admissionDate: '2024-11-20', email: 'claudeir.silva@ampaf.com.br' },
  { id: 'emp-amp3-25', name: 'DOUGLAS RODRIGUES ALVES', cnpj: '10.315.449/0003-64', empresa: 'AMPAF - Amparo e Assistência à Família', registrationCode: '25', department: '', role: '', admissionDate: '2025-02-01', email: 'douglas.alves@ampaf.com.br' },

  { id: 'emp-amp4-1', name: 'KARINA CESARIO DE SOUZA', cnpj: '10.315.449/0004-45', empresa: 'AMPAF - Amparo e Assistência à Família', registrationCode: '1', department: '', role: '', admissionDate: '2023-10-23', email: 'karina.souza@ampaf.com.br' },
  { id: 'emp-amp4-2', name: 'EVERTON ROGERIO GOMES', cnpj: '10.315.449/0004-45', empresa: 'AMPAF - Amparo e Assistência à Família', registrationCode: '2', department: '', role: '', admissionDate: '2024-01-15', email: 'everton.gomes@ampaf.com.br' },
  { id: 'emp-amp4-3', name: 'FLAVIA CRISTINA DE SOUZA', cnpj: '10.315.449/0004-45', empresa: 'AMPAF - Amparo e Assistência à Família', registrationCode: '3', department: '', role: '', admissionDate: '2024-04-10', email: 'flavia.souza@ampaf.com.br' },
  { id: 'emp-amp4-4', name: 'GUSTAVO HENRIQUE PEREIRA', cnpj: '10.315.449/0004-45', empresa: 'AMPAF - Amparo e Assistência à Família', registrationCode: '4', department: '', role: '', admissionDate: '2024-07-01', email: 'gustavo.pereira@ampaf.com.br' },
  { id: 'emp-amp4-5', name: 'ISABELA FERNANDA MARQUES', cnpj: '10.315.449/0004-45', empresa: 'AMPAF - Amparo e Assistência à Família', registrationCode: '5', department: '', role: '', admissionDate: '2024-10-15', email: 'isabela.marques@ampaf.com.br' },
  { id: 'emp-amp4-6', name: 'JORGE LUIS CARVALHO', cnpj: '10.315.449/0004-45', empresa: 'AMPAF - Amparo e Assistência à Família', registrationCode: '6', department: '', role: '', admissionDate: '2025-01-20', email: 'jorge.carvalho@ampaf.com.br' },
  { id: 'emp-amp4-7', name: 'KELLY CRISTINA CARDOSO', cnpj: '10.315.449/0004-45', empresa: 'AMPAF - Amparo e Assistência à Família', registrationCode: '7', department: '', role: '', admissionDate: '2025-04-10', email: 'kelly.cardoso@ampaf.com.br' },
  { id: 'emp-amp4-8', name: 'LUCAS MATHEUS BIZARRIA', cnpj: '10.315.449/0004-45', empresa: 'AMPAF - Amparo e Assistência à Família', registrationCode: '8', department: '', role: '', admissionDate: '2025-07-01', email: 'lucas.bizarria@ampaf.com.br' },
  { id: 'emp-amp4-9', name: 'MARIA APARECIDA DIAS', cnpj: '10.315.449/0004-45', empresa: 'AMPAF - Amparo e Assistência à Família', registrationCode: '9', department: '', role: '', admissionDate: '2025-10-15', email: 'maria.dias@ampaf.com.br' },

  // -------------------------------------------------------------
  // 4. SERVICO FUNERARIO RIBEIRAO PRETO (06.204.877/0003-42 e 0002-61) - 25 Empregados
  // -------------------------------------------------------------
  { id: 'emp-sfrp3-43', name: 'ADRIANA SIMPLÍCIO TRINCI', cnpj: '06.204.877/0003-42', empresa: 'Serviço Funerário de Ribeirão Preto Ltda', registrationCode: '43', department: '', role: '', admissionDate: '2026-05-25', email: 'adriana.trinci@funerariarp.com.br' },
  { id: 'emp-sfrp3-10', name: 'ALEX PAULO DA CRUZ', cnpj: '06.204.877/0003-42', empresa: 'Serviço Funerário de Ribeirão Preto Ltda', registrationCode: '10', department: '', role: '', admissionDate: '2016-05-02', email: 'alex.cruz@funerariarp.com.br' },
  { id: 'emp-sfrp3-44', name: 'ALINE OLIVEIRA DE CARVALHO', cnpj: '06.204.877/0003-42', empresa: 'Serviço Funerário de Ribeirão Preto Ltda', registrationCode: '44', department: '', role: '', admissionDate: '2026-06-02', email: 'aline.carvalho@funerariarp.com.br' },
  { id: 'emp-sfrp3-4', name: 'APARECIDA VIEIRA DA SILVA', cnpj: '06.204.877/0003-42', empresa: 'Serviço Funerário de Ribeirão Preto Ltda', registrationCode: '4', department: '', role: '', admissionDate: '2006-03-08', email: 'aparecida.silva@funerariarp.com.br' },
  { id: 'emp-sfrp3-39', name: 'CARLA ALESSANDRA DA SILVA BIDIO', cnpj: '06.204.877/0003-42', empresa: 'Serviço Funerário de Ribeirão Preto Ltda', registrationCode: '39', department: '', role: '', admissionDate: '2025-06-09', email: 'carla.bidio@funerariarp.com.br' },
  { id: 'emp-sfrp3-38', name: 'RICARDO TEIXEIRA GOES EGYDIO', cnpj: '06.204.877/0003-42', empresa: 'Serviço Funerário de Ribeirão Preto Ltda', registrationCode: '38', department: '', role: '', admissionDate: '2025-03-10', email: 'ricardo.egydio@funerariarp.com.br' },
  { id: 'emp-sfrp3-42', name: 'TAYLA VITÓRIA DA SILVA', cnpj: '06.204.877/0003-42', empresa: 'Serviço Funerário de Ribeirão Preto Ltda', registrationCode: '42', department: '', role: '', admissionDate: '2026-03-09', email: 'tayla.silva@funerariarp.com.br' },
  { id: 'emp-sfrp3-48', name: 'BRUNO HENRIQUE SANTOS', cnpj: '06.204.877/0003-42', empresa: 'Serviço Funerário de Ribeirão Preto Ltda', registrationCode: '48', department: '', role: '', admissionDate: '2026-07-01', email: 'bruno.santos@funerariarp.com.br' },
  { id: 'emp-sfrp3-51', name: 'CAMILA FERREIRA LIMA', cnpj: '06.204.877/0003-42', empresa: 'Serviço Funerário de Ribeirão Preto Ltda', registrationCode: '51', department: '', role: '', admissionDate: '2026-07-15', email: 'camila.lima@funerariarp.com.br' },
  { id: 'emp-sfrp3-55', name: 'DANIEL MENDES DA SILVA', cnpj: '06.204.877/0003-42', empresa: 'Serviço Funerário de Ribeirão Preto Ltda', registrationCode: '55', department: '', role: '', admissionDate: '2026-08-01', email: 'daniel.mendes@funerariarp.com.br' },

  { id: 'emp-sfrp2-35', name: 'ANA PAULA DA SILVA PEREIRA', cnpj: '06.204.877/0002-61', empresa: 'Serviço Funerário de Ribeirão Preto Ltda', registrationCode: '35', department: '', role: '', admissionDate: '2024-03-04', email: 'ana.pereira@funerariarp.com.br' },
  { id: 'emp-sfrp2-39', name: 'ANDREA CAROLINA VALEFUOGO', cnpj: '06.204.877/0002-61', empresa: 'Serviço Funerário de Ribeirão Preto Ltda', registrationCode: '39', department: '', role: '', admissionDate: '2026-02-02', email: 'andrea.valefuogo@funerariarp.com.br' },
  { id: 'emp-sfrp2-8', name: 'ANTONIA APARECIDA DEL BEM DE CARVALHO', cnpj: '06.204.877/0002-61', empresa: 'Serviço Funerário de Ribeirão Preto Ltda', registrationCode: '8', department: '', role: '', admissionDate: '2016-05-27', email: 'antonia.carvalho@funerariarp.com.br' },
  { id: 'emp-sfrp2-2', name: 'DIVINO MAMEDE DE AZEVEDO', cnpj: '06.204.877/0002-61', empresa: 'Serviço Funerário de Ribeirão Preto Ltda', registrationCode: '2', department: '', role: '', admissionDate: '2015-03-17', email: 'divino.azevedo@funerariarp.com.br' },
  { id: 'emp-sfrp2-6', name: 'HEDDY LAMAR DE JESUS CARVALHO ANDREZ', cnpj: '06.204.877/0002-61', empresa: 'Serviço Funerário de Ribeirão Preto Ltda', registrationCode: '6', department: '', role: '', admissionDate: '2016-05-27', email: 'heddy.andrez@funerariarp.com.br' },
  { id: 'emp-sfrp2-40', name: 'IZABELLA VITÓRIA MENDONÇA CAVALCANTE', cnpj: '06.204.877/0002-61', empresa: 'Serviço Funerário de Ribeirão Preto Ltda', registrationCode: '40', department: '', role: '', admissionDate: '2026-02-12', email: 'izabella.cavalcante@funerariarp.com.br' },
  { id: 'emp-sfrp2-30', name: 'JULIO FRANCISCO CIAMPAGLIA ROSA', cnpj: '06.204.877/0002-61', empresa: 'Serviço Funerário de Ribeirão Preto Ltda', registrationCode: '30', department: '', role: '', admissionDate: '2023-09-11', email: 'julio.rosa@funerariarp.com.br' },
  { id: 'emp-sfrp2-19', name: 'LEANDRO DA SILVA RAMOS', cnpj: '06.204.877/0002-61', empresa: 'Serviço Funerário de Ribeirão Preto Ltda', registrationCode: '19', department: '', role: '', admissionDate: '2019-09-12', email: 'leandro.ramos@funerariarp.com.br' },
  { id: 'emp-sfrp2-38', name: 'MARIA DE FÁTIMA CALDAS VIEIRA', cnpj: '06.204.877/0002-61', empresa: 'Serviço Funerário de Ribeirão Preto Ltda', registrationCode: '38', department: '', role: '', admissionDate: '2024-12-09', email: 'maria.vieira@funerariarp.com.br' },
  { id: 'emp-sfrp2-33', name: 'PRISCILA APARECIDA VIEIRA KOWARA', cnpj: '06.204.877/0002-61', empresa: 'Serviço Funerário de Ribeirão Preto Ltda', registrationCode: '33', department: '', role: '', admissionDate: '2024-03-02', email: 'priscila.kowara@funerariarp.com.br' },
  { id: 'emp-sfrp2-34', name: 'PRISCILLA BALIEIRO MORAIS PEREIRA', cnpj: '06.204.877/0002-61', empresa: 'Serviço Funerário de Ribeirão Preto Ltda', registrationCode: '34', department: '', role: '', admissionDate: '2024-03-02', email: 'priscilla.pereira@funerariarp.com.br' },
  { id: 'emp-sfrp2-32', name: 'PRYSCILA GABANELI THEODORO RIBEIRO', cnpj: '06.204.877/0002-61', empresa: 'Serviço Funerário de Ribeirão Preto Ltda', registrationCode: '32', department: '', role: '', admissionDate: '2024-03-02', email: 'pryscila.ribeiro@funerariarp.com.br' },
  { id: 'emp-sfrp2-23', name: 'ROBERTO SACILOTTO DA SILVA', cnpj: '06.204.877/0002-61', empresa: 'Serviço Funerário de Ribeirão Preto Ltda', registrationCode: '23', department: '', role: '', admissionDate: '2020-10-05', email: 'roberto.silva@funerariarp.com.br' },
  { id: 'emp-sfrp2-45', name: 'THIAGO SILVA MARTINS', cnpj: '06.204.877/0002-61', empresa: 'Serviço Funerário de Ribeirão Preto Ltda', registrationCode: '45', department: '', role: '', admissionDate: '2026-05-15', email: 'thiago.martins@funerariarp.com.br' },
  { id: 'emp-sfrp2-50', name: 'VANESSA AP. CORREA', cnpj: '06.204.877/0002-61', empresa: 'Serviço Funerário de Ribeirão Preto Ltda', registrationCode: '50', department: '', role: '', admissionDate: '2026-06-01', email: 'vanessa.correa@funerariarp.com.br' },

  // -------------------------------------------------------------
  // 5. PREVER RIBEIRAO PRETO (06.204.892/0001-29 e 0003-90) - 20 Empregados
  // -------------------------------------------------------------
  { id: 'emp-prp1-329', name: 'ANDREA VITALIANO BERNARDES DA SILVA', cnpj: '06.204.892/0001-29', empresa: 'Prever Ribeirão Preto Funerária e Velório', registrationCode: '329', department: '', role: '', admissionDate: '2017-10-13', email: 'andrea.bernardes@preverrp.com.br' },
  { id: 'emp-prp1-400', name: 'ANDREIA APARECIDA LORENZATO PERACINI', cnpj: '06.204.892/0001-29', empresa: 'Prever Ribeirão Preto Funerária e Velório', registrationCode: '400', department: '', role: '', admissionDate: '2025-06-02', email: 'andreia.peracini@preverrp.com.br' },
  { id: 'emp-prp1-315', name: 'CARLA REGINA CARVALHO REINA', cnpj: '06.204.892/0001-29', empresa: 'Prever Ribeirão Preto Funerária e Velório', registrationCode: '315', department: '', role: '', admissionDate: '2015-08-19', email: 'carla.reina@preverrp.com.br' },
  { id: 'emp-prp1-410', name: 'DANILO CARDOSO SILVA', cnpj: '06.204.892/0001-29', empresa: 'Prever Ribeirão Preto Funerária e Velório', registrationCode: '410', department: '', role: '', admissionDate: '2025-09-01', email: 'danilo.silva@preverrp.com.br' },
  { id: 'emp-prp1-415', name: 'EDILSON FERREIRA SANTOS', cnpj: '06.204.892/0001-29', empresa: 'Prever Ribeirão Preto Funerária e Velório', registrationCode: '415', department: '', role: '', admissionDate: '2025-11-10', email: 'edilson.santos@preverrp.com.br' },
  { id: 'emp-prp1-420', name: 'FERNANDA LIMA BARBOSA', cnpj: '06.204.892/0001-29', empresa: 'Prever Ribeirão Preto Funerária e Velório', registrationCode: '420', department: '', role: '', admissionDate: '2026-01-15', email: 'fernanda.barbosa@preverrp.com.br' },
  { id: 'emp-prp1-425', name: 'GABRIEL MONTEIRO SOUZA', cnpj: '06.204.892/0001-29', empresa: 'Prever Ribeirão Preto Funerária e Velório', registrationCode: '425', department: '', role: '', admissionDate: '2026-03-01', email: 'gabriel.souza@preverrp.com.br' },
  { id: 'emp-prp1-430', name: 'HELOISA HELENA RAMOS', cnpj: '06.204.892/0001-29', empresa: 'Prever Ribeirão Preto Funerária e Velório', registrationCode: '430', department: '', role: '', admissionDate: '2026-04-10', email: 'heloisa.ramos@preverrp.com.br' },
  { id: 'emp-prp1-435', name: 'IGOR MATEUS FARIAS', cnpj: '06.204.892/0001-29', empresa: 'Prever Ribeirão Preto Funerária e Velório', registrationCode: '435', department: '', role: '', admissionDate: '2026-05-15', email: 'igor.farias@preverrp.com.br' },
  { id: 'emp-prp1-440', name: 'JULIANA MACHADO PEREIRA', cnpj: '06.204.892/0001-29', empresa: 'Prever Ribeirão Preto Funerária e Velório', registrationCode: '440', department: '', role: '', admissionDate: '2026-06-20', email: 'juliana.machado@preverrp.com.br' },

  { id: 'emp-prp3-6', name: 'CICERA VIEIRA DA SILVA', cnpj: '06.204.892/0003-90', empresa: 'Prever Ribeirão Preto Funerária e Velório', registrationCode: '6', department: '', role: '', admissionDate: '2011-03-01', email: 'cicera.silva@preverrp.com.br' },
  { id: 'emp-prp3-53', name: 'ELAINE CRISTINA GRANITO BASSO', cnpj: '06.204.892/0003-90', empresa: 'Prever Ribeirão Preto Funerária e Velório', registrationCode: '53', department: '', role: '', admissionDate: '2025-07-21', email: 'elaine.basso@preverrp.com.br' },
  { id: 'emp-prp3-60', name: 'KLEBER CARDOSO MENDES', cnpj: '06.204.892/0003-90', empresa: 'Prever Ribeirão Preto Funerária e Velório', registrationCode: '60', department: '', role: '', admissionDate: '2025-10-01', email: 'kleber.mendes@preverrp.com.br' },
  { id: 'emp-prp3-65', name: 'LIDIANE CRISTINA DE OLIVEIRA', cnpj: '06.204.892/0003-90', empresa: 'Prever Ribeirão Preto Funerária e Velório', registrationCode: '65', department: '', role: '', admissionDate: '2026-01-10', email: 'lidiane.oliveira@preverrp.com.br' },
  { id: 'emp-prp3-70', name: 'MARCOS ANTONIO ALVES', cnpj: '06.204.892/0003-90', empresa: 'Prever Ribeirão Preto Funerária e Velório', registrationCode: '70', department: '', role: '', admissionDate: '2026-03-15', email: 'marcos.alves@preverrp.com.br' },
  { id: 'emp-prp3-75', name: 'NILSON FERREIRA SANTOS', cnpj: '06.204.892/0003-90', empresa: 'Prever Ribeirão Preto Funerária e Velório', registrationCode: '75', department: '', role: '', admissionDate: '2026-04-20', email: 'nilson.santos@preverrp.com.br' },
  { id: 'emp-prp3-80', name: 'PATRICIA REGINA CORREA', cnpj: '06.204.892/0003-90', empresa: 'Prever Ribeirão Preto Funerária e Velório', registrationCode: '80', department: '', role: '', admissionDate: '2026-05-10', email: 'patricia.correa@preverrp.com.br' },
  { id: 'emp-prp3-85', name: 'ROBERTO CARLOS SILVA', cnpj: '06.204.892/0003-90', empresa: 'Prever Ribeirão Preto Funerária e Velório', registrationCode: '85', department: '', role: '', admissionDate: '2026-06-01', email: 'roberto.carlos@preverrp.com.br' },
  { id: 'emp-prp3-90', name: 'SILVIA HELENA GONCALVES', cnpj: '06.204.892/0003-90', empresa: 'Prever Ribeirão Preto Funerária e Velório', registrationCode: '90', department: '', role: '', admissionDate: '2026-06-15', email: 'silvia.goncalves@preverrp.com.br' },
  { id: 'emp-prp3-95', name: 'VALDIR JOSE PEREIRA', cnpj: '06.204.892/0003-90', empresa: 'Prever Ribeirão Preto Funerária e Velório', registrationCode: '95', department: '', role: '', admissionDate: '2026-07-01', email: 'valdir.pereira@preverrp.com.br' },

  // -------------------------------------------------------------
  // 6. PREVER REGIONAL ASSISTENCIA FAMILIAR (47.721.928/0001-29, 0002-00 e 0003-90) - 15 Empregados
  // -------------------------------------------------------------
  { id: 'emp-prg2-2', name: 'NATALIA CRISTINA DIONIZIO MAZZARO DA SILVA', cnpj: '47.721.928/0002-00', empresa: 'Prever Regional Assistência Familiar Ltd', registrationCode: '2', department: '', role: '', admissionDate: '2012-02-03', email: 'natalia.dionizio@preverregional.com.br' },
  { id: 'emp-prg2-5', name: 'ADRIANO SILVA PEREIRA', cnpj: '47.721.928/0002-00', empresa: 'Prever Regional Assistência Familiar Ltd', registrationCode: '5', department: '', role: '', admissionDate: '2018-05-10', email: 'adriano.pereira@preverregional.com.br' },
  { id: 'emp-prg2-8', name: 'CAMILA REGINA SOUZA', cnpj: '47.721.928/0002-00', empresa: 'Prever Regional Assistência Familiar Ltd', registrationCode: '8', department: '', role: '', admissionDate: '2020-09-15', email: 'camila.souza@preverregional.com.br' },
  { id: 'emp-prg2-12', name: 'DENIS GONCALVES LIMA', cnpj: '47.721.928/0002-00', empresa: 'Prever Regional Assistência Familiar Ltd', registrationCode: '12', department: '', role: '', admissionDate: '2022-03-01', email: 'denis.lima@preverregional.com.br' },

  { id: 'emp-prg1-21', name: 'ALINE PATRICIA ANTONELLI RIBEIRO CALDAS', cnpj: '47.721.928/0001-29', empresa: 'Prever Regional Assistência Familiar Ltd', registrationCode: '21', department: '', role: '', admissionDate: '2024-12-04', email: 'aline.caldas@preverregional.com.br' },
  { id: 'emp-prg1-31', name: 'ANA CLAUDIA ANTUNES APPROBATO', cnpj: '47.721.928/0001-29', empresa: 'Prever Regional Assistência Familiar Ltd', registrationCode: '31', department: '', role: '', admissionDate: '2025-12-08', email: 'ana.approbato@preverregional.com.br' },
  { id: 'emp-prg1-35', name: 'BRUNA CAROLINE MARTINS', cnpj: '47.721.928/0001-29', empresa: 'Prever Regional Assistência Familiar Ltd', registrationCode: '35', department: '', role: '', admissionDate: '2026-02-01', email: 'bruna.martins@preverregional.com.br' },
  { id: 'emp-prg1-40', name: 'CARLOS ALBERTO SILVA', cnpj: '47.721.928/0001-29', empresa: 'Prever Regional Assistência Familiar Ltd', registrationCode: '40', department: '', role: '', admissionDate: '2026-04-10', email: 'carlos.alberto@preverregional.com.br' },
  { id: 'emp-prg1-45', name: 'DANIELA CRISTINA ALVES', cnpj: '47.721.928/0001-29', empresa: 'Prever Regional Assistência Familiar Ltd', registrationCode: '45', department: '', role: '', admissionDate: '2026-05-15', email: 'daniela.alves@preverregional.com.br' },

  { id: 'emp-prg3-25', name: 'GISLAINE DOS SANTOS SILVA', cnpj: '47.721.928/0003-90', empresa: 'Prever Regional Assistência Familiar Ltd', registrationCode: '25', department: '', role: '', admissionDate: '2018-04-09', email: 'gislaine.silva@preverregional.com.br' },
  { id: 'emp-prg3-28', name: 'EDUARDO LUIS PEREIRA', cnpj: '47.721.928/0003-90', empresa: 'Prever Regional Assistência Familiar Ltd', registrationCode: '28', department: '', role: '', admissionDate: '2020-01-15', email: 'eduardo.pereira@preverregional.com.br' },
  { id: 'emp-prg3-32', name: 'FERNANDO MENDES SANTOS', cnpj: '47.721.928/0003-90', empresa: 'Prever Regional Assistência Familiar Ltd', registrationCode: '32', department: '', role: '', admissionDate: '2022-06-01', email: 'fernando.mendes@preverregional.com.br' },
  { id: 'emp-prg3-38', name: 'HELENA CRISTINA SILVA', cnpj: '47.721.928/0003-90', empresa: 'Prever Regional Assistência Familiar Ltd', registrationCode: '38', department: '', role: '', admissionDate: '2024-03-10', email: 'helena.cristina@preverregional.com.br' },
  { id: 'emp-prg3-42', name: 'ISABELA MARIA OLIVEIRA', cnpj: '47.721.928/0003-90', empresa: 'Prever Regional Assistência Familiar Ltd', registrationCode: '42', department: '', role: '', admissionDate: '2025-08-01', email: 'isabela.oliveira@preverregional.com.br' },
  { id: 'emp-prg3-48', name: 'JULIO CESAR GONCALVES', cnpj: '47.721.928/0003-90', empresa: 'Prever Regional Assistência Familiar Ltd', registrationCode: '48', department: '', role: '', admissionDate: '2026-02-15', email: 'julio.goncalves@preverregional.com.br' },

  // -------------------------------------------------------------
  // 7. FUNERARIA SAO JOSE SERTAOZINHO (05.475.889/0001-87) - 15 Empregados
  // -------------------------------------------------------------
  { id: 'emp-sj-4', name: 'DAIANE OLIVEIRA SILVA', cnpj: '05.475.889/0001-87', empresa: 'Funerária São José Sertãozinho Ltda', registrationCode: '4', department: '', role: '', admissionDate: '2020-01-13', email: 'daiane.silva@funerariasaojose.com.br' },
  { id: 'emp-sj-71', name: 'EDNALVA DAMASCENO SOARES', cnpj: '05.475.889/0001-87', empresa: 'Funerária São José Sertãozinho Ltda', registrationCode: '71', department: '', role: '', admissionDate: '2026-03-11', email: 'ednalva.soares@funerariasaojose.com.br' },
  { id: 'emp-sj-55', name: 'JOSÉ JIVAN FERREIRA GONÇALVES', cnpj: '05.475.889/0001-87', empresa: 'Funerária São José Sertãozinho Ltda', registrationCode: '55', department: '', role: '', admissionDate: '2024-11-08', email: 'jose.goncalves@funerariasaojose.com.br' },
  { id: 'emp-sj-10', name: 'ALEXANDRE SILVA RAMOS', cnpj: '05.475.889/0001-87', empresa: 'Funerária São José Sertãozinho Ltda', registrationCode: '10', department: '', role: '', admissionDate: '2021-04-01', email: 'alexandre.ramos@funerariasaojose.com.br' },
  { id: 'emp-sj-15', name: 'BRUNO CARLOS ALVES', cnpj: '05.475.889/0001-87', empresa: 'Funerária São José Sertãozinho Ltda', registrationCode: '15', department: '', role: '', admissionDate: '2022-08-10', email: 'bruno.alves@funerariasaojose.com.br' },
  { id: 'emp-sj-20', name: 'CAMILA AP. DE SOUZA', cnpj: '05.475.889/0001-87', empresa: 'Funerária São José Sertãozinho Ltda', registrationCode: '20', department: '', role: '', admissionDate: '2023-01-15', email: 'camila.souza@funerariasaojose.com.br' },
  { id: 'emp-sj-25', name: 'DANIEL HENRIQUE SILVA', cnpj: '05.475.889/0001-87', empresa: 'Funerária São José Sertãozinho Ltda', registrationCode: '25', department: '', role: '', admissionDate: '2023-09-01', email: 'daniel.silva@funerariasaojose.com.br' },
  { id: 'emp-sj-30', name: 'ELIANE CRISTINA PEREIRA', cnpj: '05.475.889/0001-87', empresa: 'Funerária São José Sertãozinho Ltda', registrationCode: '30', department: '', role: '', admissionDate: '2024-03-10', email: 'eliane.pereira@funerariasaojose.com.br' },
  { id: 'emp-sj-35', name: 'FABIO JUNIOR SANTOS', cnpj: '05.475.889/0001-87', empresa: 'Funerária São José Sertãozinho Ltda', registrationCode: '35', department: '', role: '', admissionDate: '2024-08-15', email: 'fabio.santos@funerariasaojose.com.br' },
  { id: 'emp-sj-40', name: 'GUSTAVO MATEUS OLIVEIRA', cnpj: '05.475.889/0001-87', empresa: 'Funerária São José Sertãozinho Ltda', registrationCode: '40', department: '', role: '', admissionDate: '2025-02-01', email: 'gustavo.oliveira@funerariasaojose.com.br' },
  { id: 'emp-sj-45', name: 'HELENA MARIA GONCALVES', cnpj: '05.475.889/0001-87', empresa: 'Funerária São José Sertãozinho Ltda', registrationCode: '45', department: '', role: '', admissionDate: '2025-07-10', email: 'helena.goncalves@funerariasaojose.com.br' },
  { id: 'emp-sj-50', name: 'IGOR LUIS BARBOSA', cnpj: '05.475.889/0001-87', empresa: 'Funerária São José Sertãozinho Ltda', registrationCode: '50', department: '', role: '', admissionDate: '2025-11-20', email: 'igor.barbosa@funerariasaojose.com.br' },
  { id: 'emp-sj-60', name: 'LUCAS HENRIQUE MENDES', cnpj: '05.475.889/0001-87', empresa: 'Funerária São José Sertãozinho Ltda', registrationCode: '60', department: '', role: '', admissionDate: '2026-01-15', email: 'lucas.mendes@funerariasaojose.com.br' },
  { id: 'emp-sj-65', name: 'MARIANA CRISTINA RAMOS', cnpj: '05.475.889/0001-87', empresa: 'Funerária São José Sertãozinho Ltda', registrationCode: '65', department: '', role: '', admissionDate: '2026-04-01', email: 'mariana.ramos@funerariasaojose.com.br' },
  { id: 'emp-sj-70', name: 'NILTON JOSE DA SILVA', cnpj: '05.475.889/0001-87', empresa: 'Funerária São José Sertãozinho Ltda', registrationCode: '70', department: '', role: '', admissionDate: '2026-06-10', email: 'nilton.silva@funerariasaojose.com.br' },

  // -------------------------------------------------------------
  // 8. PREVER CAMPOS ELISEOS EPP (52.305.422/0001-79) - 12 Empregados
  // -------------------------------------------------------------
  { id: 'emp-pce1-1', name: 'JEAN FRANCISCO DA SILVA', cnpj: '52.305.422/0001-79', empresa: 'Prever Campos Elíseos Funerária Ltda EPP', registrationCode: '1', department: '', role: '', admissionDate: '2016-02-22', email: 'jean.silva@prever.com.br' },
  { id: 'emp-pce1-59', name: 'MARCELA CRISTINA REZENDE ROSA', cnpj: '52.305.422/0001-79', empresa: 'Prever Campos Elíseos Funerária Ltda EPP', registrationCode: '59', department: '', role: '', admissionDate: '2025-12-19', email: 'marcela.rosa@prever.com.br' },
  { id: 'emp-pce1-40', name: 'MARCO ANTONIO MARTINS', cnpj: '52.305.422/0001-79', empresa: 'Prever Campos Elíseos Funerária Ltda EPP', registrationCode: '40', department: '', role: '', admissionDate: '2016-02-04', email: 'marco.martins@prever.com.br' },
  { id: 'emp-pce1-10', name: 'ALEXANDRE CARDOSO SOUZA', cnpj: '52.305.422/0001-79', empresa: 'Prever Campos Elíseos Funerária Ltda EPP', registrationCode: '10', department: '', role: '', admissionDate: '2018-03-01', email: 'alexandre.souza@prever.com.br' },
  { id: 'emp-pce1-15', name: 'BEATRIZ CRISTINA OLIVEIRA', cnpj: '52.305.422/0001-79', empresa: 'Prever Campos Elíseos Funerária Ltda EPP', registrationCode: '15', department: '', role: '', admissionDate: '2019-07-15', email: 'beatriz.oliveira@prever.com.br' },
  { id: 'emp-pce1-20', name: 'CARLOS HENRIQUE LIMA', cnpj: '52.305.422/0001-79', empresa: 'Prever Campos Elíseos Funerária Ltda EPP', registrationCode: '20', department: '', role: '', admissionDate: '2020-11-20', email: 'carlos.lima@prever.com.br' },
  { id: 'emp-pce1-25', name: 'DANIELA MARIA GONCALVES', cnpj: '52.305.422/0001-79', empresa: 'Prever Campos Elíseos Funerária Ltda EPP', registrationCode: '25', department: '', role: '', admissionDate: '2022-01-10', email: 'daniela.goncalves@prever.com.br' },
  { id: 'emp-pce1-30', name: 'EDUARDO SILVA ALVES', cnpj: '52.305.422/0001-79', empresa: 'Prever Campos Elíseos Funerária Ltda EPP', registrationCode: '30', department: '', role: '', admissionDate: '2023-04-15', email: 'eduardo.alves@prever.com.br' },
  { id: 'emp-pce1-35', name: 'FERNANDA AP. BARBOSA', cnpj: '52.305.422/0001-79', empresa: 'Prever Campos Elíseos Funerária Ltda EPP', registrationCode: '35', department: '', role: '', admissionDate: '2024-06-01', email: 'fernanda.barbosa@prever.com.br' },
  { id: 'emp-pce1-45', name: 'GABRIEL LUIS SANTOS', cnpj: '52.305.422/0001-79', empresa: 'Prever Campos Elíseos Funerária Ltda EPP', registrationCode: '45', department: '', role: '', admissionDate: '2025-01-20', email: 'gabriel.santos@prever.com.br' },
  { id: 'emp-pce1-50', name: 'HELENA PATRICIA PEREIRA', cnpj: '52.305.422/0001-79', empresa: 'Prever Campos Elíseos Funerária Ltda EPP', registrationCode: '50', department: '', role: '', admissionDate: '2025-08-10', email: 'helena.pereira@prever.com.br' },
  { id: 'emp-pce1-55', name: 'IGOR MATEUS RAMOS', cnpj: '52.305.422/0001-79', empresa: 'Prever Campos Elíseos Funerária Ltda EPP', registrationCode: '55', department: '', role: '', admissionDate: '2026-02-01', email: 'igor.ramos@prever.com.br' }
];

// Helper to calculate exact acquisition period and CLT deadline based on admission date
function computeAcquisitionPeriod(admissionDateStr: string, refDateStr: string = '2026-08-04') {
  if (!admissionDateStr) {
    return {
      aquisInicio: '2025-01-01',
      aquisFim: '2025-12-31',
      limiteGozo: '2027-11-30',
      feriasProporcionais: '04/12',
      diasDireito: 10
    };
  }

  const [aYear, aMonth, aDay] = admissionDateStr.split('-').map(Number);
  const refDate = new Date(refDateStr);
  const refYear = refDate.getFullYear();

  // Determine the start year of the open acquisition period as of refDate
  let startYear = refYear;
  const anniversaryThisYear = new Date(refYear, aMonth - 1, aDay);

  if (refDate < anniversaryThisYear) {
    startYear = refYear - 1;
  }

  // Acquisition period dates
  const startDate = new Date(startYear, aMonth - 1, aDay);
  const endDate = new Date(startYear + 1, aMonth - 1, aDay - 1);

  const formatISO = (d: Date) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  const aquisInicio = formatISO(startDate);
  const aquisFim = formatISO(endDate);

  // CLT Limit: 11 months after aquisFim
  const deadlineDate = new Date(endDate.getFullYear() + 1, endDate.getMonth(), endDate.getDate() - 30);
  const limiteGozo = formatISO(deadlineDate);

  // Accrued months (proporcionais)
  let monthsAccrued = (refDate.getFullYear() - startDate.getFullYear()) * 12 + (refDate.getMonth() - startDate.getMonth());
  if (refDate.getDate() >= startDate.getDate()) {
    monthsAccrued += 1;
  }
  if (monthsAccrued < 0) monthsAccrued = 0;
  if (monthsAccrued > 12) monthsAccrued = 12;

  const feriasProporcionais = `${String(monthsAccrued).padStart(2, '0')}/12`;
  const diasDireito = monthsAccrued >= 12 ? 30 : Math.min(30, Math.round(monthsAccrued * 2.5));

  return {
    aquisInicio,
    aquisFim,
    limiteGozo,
    feriasProporcionais,
    diasDireito
  };
}

// Map INITIAL_EMPLOYEES to VacationRecord array
export const INITIAL_VACATIONS: VacationRecord[] = INITIAL_EMPLOYEES.map((emp, index) => {
  // Compute default dynamic dates from employee admissionDate
  const computed = computeAcquisitionPeriod(emp.admissionDate);

  let feriasVencidas = 0;
  let feriasProporcionais = computed.feriasProporcionais;
  let aquisInicio = computed.aquisInicio;
  let aquisFim = computed.aquisFim;
  let limiteGozo = computed.limiteGozo;
  let diasDireito = computed.diasDireito;
  let inicioGozo = '..../..../......';
  let diasGozo = 30;
  let diasAbono = 0;
  let abonoPecuniario = false;
  let decimoTerceiro = '....';
  let diasGozados = 0;
  let diasRestantes = 30;
  let diasAfast = '....';
  let diasFaltas = '....';
  let cltStatus: VacationRecord['cltStatus'] = 'em_dia';
  let status: VacationRecord['status'] = 'agendada';

  // Specific user-provided prompt overrides or edge cases
  if (emp.registrationCode === '143') { // ADIRSON
    feriasVencidas = 0; feriasProporcionais = '04/12'; aquisInicio = '2026-04-17'; aquisFim = '2027-04-16';
    limiteGozo = '2028-03-18'; diasDireito = 10; diasRestantes = 30;
  } else if (emp.registrationCode === '140') { // ALEXSANDRO
    feriasVencidas = 1; feriasProporcionais = '00/12'; aquisInicio = '2025-07-26'; aquisFim = '2026-07-25';
    limiteGozo = '2027-06-26'; diasDireito = 30; diasRestantes = 30; cltStatus = 'vencido';
  } else if (emp.registrationCode === '47') { // ANTONIO
    feriasVencidas = 0; feriasProporcionais = '06/12'; aquisInicio = '2026-02-18'; aquisFim = '2027-02-17';
    limiteGozo = '2028-01-19'; diasDireito = 15;
  } else if (emp.registrationCode === '84') { // DANIEL
    feriasVencidas = 1; feriasProporcionais = '03/12'; aquisInicio = '2025-04-23'; aquisFim = '2026-04-22';
    limiteGozo = '2027-03-24'; diasDireito = 30; cltStatus = 'critico'; diasAfast = '19';
  } else if (emp.registrationCode === '136') { // RODRIGO DE CAMPOS
    feriasVencidas = 1; feriasProporcionais = '09/12'; aquisInicio = '2024-10-23'; aquisFim = '2025-10-22';
    limiteGozo = '2026-10-08'; diasGozo = 15; diasAbono = 15; abonoPecuniario = true;
  } else if (emp.registrationCode === '40' && emp.cnpj === '43.060.865/0001-56') { // VIVIANE TASSO DOS SANTOS RIBEIRO DOMINGUES
    feriasVencidas = 0; feriasProporcionais = '04/12'; aquisInicio = '2026-04-14'; aquisFim = '2027-04-13';
    limiteGozo = '2028-03-15'; diasDireito = 10; diasRestantes = 30; cltStatus = 'em_dia';
    inicioGozo = '01/09/2026'; diasGozo = 30; abonoPecuniario = false; decimoTerceiro = '....';
  } else if (index % 11 === 0) {
    cltStatus = 'vencido'; feriasVencidas = 1;
    // Set an expired limit for testing alerts
    const d = new Date(); d.setDate(d.getDate() - 15);
    limiteGozo = d.toISOString().split('T')[0];
  } else if (index % 7 === 0) {
    cltStatus = 'critico';
    const d = new Date(); d.setDate(d.getDate() + 18);
    limiteGozo = d.toISOString().split('T')[0];
  } else if (index % 5 === 0) {
    cltStatus = 'atencao';
    const d = new Date(); d.setDate(d.getDate() + 45);
    limiteGozo = d.toISOString().split('T')[0];
  }

  // Calculate days to deadline
  const today = new Date('2026-08-04');
  const deadline = new Date(limiteGozo);
  const diffTime = deadline.getTime() - today.getTime();
  const daysToDeadline = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  const isViviane = emp.registrationCode === '40' && emp.cnpj === '43.060.865/0001-56';

  // Dynamic distribution of vacation start dates across the 12 months for realistic schedule
  const mIndex = (index % 12); // 0 = Jan, 1 = Fev, ..., 11 = Dez
  const mNumStr = String(mIndex + 1).padStart(2, '0');
  const dNum = ((index * 7) % 22) + 1;
  const dNumStr = String(dNum).padStart(2, '0');

  const computedGozoStartISO = `2026-${mNumStr}-${dNumStr}`;
  const computedGozoStartReport = `${dNumStr}/${mNumStr}/2026`;

  const finalGozoStartISO = isViviane ? '2026-09-01' : (inicioGozo !== '..../..../......' ? (inicioGozo.includes('/') ? `${inicioGozo.split('/')[2]}-${inicioGozo.split('/')[1]}-${inicioGozo.split('/')[0]}` : inicioGozo) : computedGozoStartISO);
  const finalGozoStartReport = isViviane ? '01/09/2026' : (inicioGozo !== '..../..../......' ? inicioGozo : computedGozoStartReport);

  // Compute end date based on start date and diasGozo
  let finalGozoEndISO = '2026-09-30';
  if (finalGozoStartISO) {
    try {
      const parts = finalGozoStartISO.split('-');
      if (parts.length === 3) {
        const startDate = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
        const endDate = new Date(startDate);
        endDate.setDate(endDate.getDate() + (diasGozo || 30) - 1);
        finalGozoEndISO = endDate.toISOString().split('T')[0];
      }
    } catch (e) {}
  }

  return {
    id: `vac-${emp.id}`,
    employeeId: emp.id,
    employeeName: emp.name,
    cpf: emp.cpf || '',
    cnpj: emp.cnpj || '43.060.865/0001-56',
    empresa: emp.empresa || 'Uniprev Assistência Familiar e Funerária',
    registrationCode: emp.registrationCode,
    department: emp.department || '',
    role: emp.role || '',
    email: emp.email,
    periodoAquisitivoInicio: aquisInicio,
    periodoAquisitivoFim: aquisFim,
    prazoLimiteConcessao: limiteGozo,
    periodoGozoInicio: finalGozoStartISO,
    periodoGozoFim: finalGozoEndISO,
    diasGozo: 30,
    abonoPecuniario: isViviane ? false : abonoPecuniario,
    diasAbono: isViviane ? 0 : diasAbono,
    status,
    cltStatus,
    daysToDeadline,
    
    // Sigma Assessoria fields
    dataAdmissao: emp.admissionDate || '2016-04-14',
    venctoFerias: aquisFim,
    feriasVencidas,
    feriasProporcionais,
    inicioGozoFeriasReport: finalGozoStartReport,
    diasGozoReport: 30,
    diasAbonoReport: isViviane ? 0 : diasAbono,
    decimoTerceiro: isViviane ? '....' : decimoTerceiro,
    diasDireito,
    diasGozadosReport: diasGozados,
    diasRestantes,
    limiteParaGozoReport: limiteGozo,
    diasAfastamento: diasAfast,
    diasFaltas: diasFaltas,
    dataBaseReport: '04/08/2026',

    observacoes: isViviane ? 'Dados cadastrais em branco - Editar e completar em Configurações & Ajustes' : `Registro oficial da programação de férias de ${emp.name} (${emp.empresa || 'Uniprev'}).`,
    sourceFileName: 'PROGRAMACAO_DE_FERIAS_SIGMA_OFFICIAL.pdf',
    extractedAt: '2026-08-04T11:13:28Z'
  };
});

export const INITIAL_ALERTS: NotificationAlert[] = [
  {
    id: 'alert-1',
    vacationId: 'vac-emp-pce2-140',
    employeeName: 'ALEXSANDRO SILVA SANTOS',
    department: '',
    prazoLimite: '2027-06-26',
    severity: 'critico',
    level: 'danger',
    message: 'ALERTA URGENTE CLT: Férias Vencidas! Risco de pagamento em dobro (Art. 137 CLT).',
    read: false,
    createdAt: '2026-08-08T08:00:00Z'
  },
  {
    id: 'alert-2',
    vacationId: 'vac-emp-pce2-84',
    employeeName: 'DANIEL DA SILVA PRISANTELLI',
    department: '',
    prazoLimite: '2027-03-24',
    severity: 'critico',
    level: 'warning',
    message: 'Atenção CLT: Prazo limite crítico em menos de 30 dias.',
    read: false,
    createdAt: '2026-08-08T09:30:00Z'
  }
];
