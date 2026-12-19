use reqwest::Client;
use serde::Deserialize;
use std::time::Duration;
use crate::db::Database;

#[derive(Debug, Deserialize)]
struct CamaraListResponse<T> {
    dados: Vec<T>,
}

#[derive(Debug, Deserialize)]
struct ProposicaoItem {
    id: i64,
    #[serde(rename = "siglaTipo")]
    sigla_tipo: String,
    numero: Option<i64>,
    ano: i32,
    ementa: Option<String>,
}

#[derive(Debug, Deserialize)]
struct AutorItem {
    nome: String,
    #[serde(rename = "siglaPartido")]
    sigla_partido: Option<String>,
}

#[derive(Debug, Deserialize)]
#[allow(dead_code)]
struct VotacaoItem {
    id: String,
    data: Option<String>,
    #[serde(rename = "dataHoraRegistro")]
    data_hora_registro: Option<String>,
    descricao: Option<String>,
    #[serde(rename = "siglaOrgao")]
    sigla_orgao: Option<String>,
    aprovacao: Option<i32>,
}

#[derive(Debug, Deserialize)]
struct VotoDeputado {
    deputado_: Option<DeputadoInfo>,
    #[serde(rename = "tipoVoto")]
    tipo_voto: String,
}

#[derive(Debug, Deserialize)]
struct DeputadoInfo {
    nome: String,
    #[serde(rename = "siglaPartido")]
    sigla_partido: Option<String>,
    #[serde(rename = "siglaUf")]
    sigla_uf: Option<String>,
}

pub struct CamaraCollector {
    client: Client,
}

impl CamaraCollector {
    pub fn new() -> Self {
        Self {
            client: Client::builder()
                .timeout(Duration::from_secs(30))
                .user_agent("AtlasGov/1.0 (Mozilla/5.0; Brasil Data)")
                .build()
                .unwrap(),
        }
    }

    pub async fn collect_propositions(
        &self,
        db: &Database,
        year: i32,
        limit: usize,
    ) -> Result<usize, Box<dyn std::error::Error + Send + Sync>> {
        let url = format!(
            "https://dadosabertos.camara.leg.br/api/v2/proposicoes?siglaTipo=PL,PEC,MPV,PLP&ano={}&ordem=DESC&ordenarPor=id&itens={}",
            year, limit
        );

        let resp = self.client.get(&url).send().await?;
        if !resp.status().is_success() {
            return Err(format!("Camara API proposicoes returned {}", resp.status()).into());
        }

        let list: CamaraListResponse<ProposicaoItem> = resp.json().await?;
        let mut count = 0;

        for prop in list.dados.into_iter().take(limit) {
            let title = format!("{} {}/{}", prop.sigla_tipo, prop.numero.unwrap_or(0), prop.ano);
            
            // Busca autores dessa proposição
            let autor_url = format!("https://dadosabertos.camara.leg.br/api/v2/proposicoes/{}/autores", prop.id);
            let mut author_name = None;
            let mut author_party = None;

            if let Ok(aresp) = self.client.get(&autor_url).send().await {
                if let Ok(autores) = aresp.json::<CamaraListResponse<AutorItem>>().await {
                    if let Some(first) = autores.dados.first() {
                        author_name = Some(first.nome.clone());
                        author_party = first.sigla_partido.clone();
                    }
                }
            }

            if db.insert_proposition(
                &prop.id.to_string(),
                "camara",
                &prop.sigla_tipo,
                prop.numero,
                prop.ano,
                Some(&title),
                prop.ementa.as_deref(),
                Some("Legislação"),
                Some("Em tramitação"),
                author_name.as_deref(),
                author_party.as_deref(),
                None,
            ).is_ok() {
                count += 1;
            }

            tokio::time::sleep(Duration::from_millis(150)).await;
        }

        Ok(count)
    }

    pub async fn collect_votacoes(
        &self,
        db: &Database,
        limit: usize,
    ) -> Result<usize, Box<dyn std::error::Error + Send + Sync>> {
        let url = format!(
            "https://dadosabertos.camara.leg.br/api/v2/votacoes?ordem=DESC&ordenarPor=dataHoraRegistro&itens={}",
            limit
        );

        let resp = self.client.get(&url).send().await?;
        if !resp.status().is_success() {
            return Err(format!("Camara API votacoes returned {}", resp.status()).into());
        }

        let list: CamaraListResponse<VotacaoItem> = resp.json().await?;
        let mut count = 0;

        for vot in list.dados.into_iter().take(limit) {
            let date = vot.data.or_else(|| {
                vot.data_hora_registro.as_ref().map(|d| {
                    if d.len() >= 10 { d[0..10].to_string() } else { d.clone() }
                })
            }).unwrap_or_else(|| "2024-01-01".to_string());

            let result_str = match vot.aprovacao {
                Some(1) => "Aprovada",
                Some(0) => "Rejeitada",
                _ => "Finalizada",
            };

            // Busca votos nominais da votação se disponível
            let votos_url = format!("https://dadosabertos.camara.leg.br/api/v2/votacoes/{}/votos", vot.id);
            let mut yes_count = 0;
            let mut no_count = 0;
            let mut abs_count = 0;

            if let Ok(vresp) = self.client.get(&votos_url).send().await {
                if let Ok(votos_list) = vresp.json::<CamaraListResponse<VotoDeputado>>().await {
                    for v in &votos_list.dados {
                        let vote_val = v.tipo_voto.to_lowercase();
                        if vote_val.contains("sim") {
                            yes_count += 1;
                        } else if vote_val.contains("não") || vote_val.contains("nao") {
                            no_count += 1;
                        } else {
                            abs_count += 1;
                        }

                        if let Some(dep) = &v.deputado_ {
                            let _ = db.insert_individual_vote(
                                &vot.id,
                                &dep.nome,
                                dep.sigla_partido.as_deref(),
                                dep.sigla_uf.as_deref(),
                                &v.tipo_voto,
                            );
                        }
                    }
                }
            }

            if db.insert_vote(
                &vot.id,
                "camara",
                vot.descricao.as_deref(),
                &date,
                vot.descricao.as_deref(),
                Some(result_str),
                Some(yes_count),
                Some(no_count),
                Some(abs_count),
            ).is_ok() {
                count += 1;
            }

            tokio::time::sleep(Duration::from_millis(150)).await;
        }

        Ok(count)
    }

    pub async fn collect_all(&self, db: &Database) -> Result<usize, Box<dyn std::error::Error + Send + Sync>> {
        let mut total = 0;
        let current_year = 2024;
        for year in [current_year - 1, current_year] {
            match self.collect_propositions(db, year, 40).await {
                Ok(n) => total += n,
                Err(e) => eprintln!("Erro ao coletar proposições {} da Câmara: {}", year, e),
            }
        }
        match self.collect_votacoes(db, 25).await {
            Ok(n) => total += n,
            Err(e) => eprintln!("Erro ao coletar votações da Câmara: {}", e),
        }
        Ok(total)
    }
}
