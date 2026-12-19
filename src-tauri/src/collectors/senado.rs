use reqwest::Client;
use serde::Deserialize;
use std::time::Duration;
use crate::db::Database;

#[derive(Debug, Deserialize)]
struct SenadoMateriaResponse {
    #[serde(rename = "PesquisaBasicaMateria")]
    pesquisa_basica_materia: Option<PesquisaBasica>,
}

#[derive(Debug, Deserialize)]
struct PesquisaBasica {
    #[serde(rename = "Materias")]
    materias: Option<MateriaContainer>,
}

#[derive(Debug, Deserialize)]
struct MateriaContainer {
    #[serde(rename = "Materia")]
    materia: Option<Vec<MateriaItem>>,
}

#[derive(Debug, Deserialize)]
struct MateriaItem {
    #[serde(rename = "Codigo")]
    codigo: String,
    #[serde(rename = "SiglaSubtipoMateria")]
    sigla_subtipo: Option<String>,
    #[serde(rename = "NumeroMateria")]
    numero: Option<String>,
    #[serde(rename = "AnoMateria")]
    ano: Option<String>,
    #[serde(rename = "EmentaMateria")]
    ementa: Option<String>,
    #[serde(rename = "Autor")]
    autor: Option<String>,
}

pub struct SenadoCollector {
    client: Client,
}

impl SenadoCollector {
    pub fn new() -> Self {
        Self {
            client: Client::builder()
                .timeout(Duration::from_secs(30))
                .user_agent("AtlasGov/1.0 (Mozilla/5.0; Brasil Data)")
                .build()
                .unwrap(),
        }
    }

    pub async fn collect_materias(&self, db: &Database, year: i32) -> Result<usize, Box<dyn std::error::Error + Send + Sync>> {
        let url = format!("https://legis.senado.leg.br/dadosabertos/materia/pesquisa/lista.json?ano={}", year);

        let resp = self.client.get(&url).header("Accept", "application/json").send().await?;
        if !resp.status().is_success() {
            return Err(format!("Senado API returned {}", resp.status()).into());
        }

        let body: SenadoMateriaResponse = resp.json().await?;
        let mut count = 0;

        if let Some(pesquisa) = body.pesquisa_basica_materia {
            if let Some(mats) = pesquisa.materias {
                if let Some(lista) = mats.materia {
                    for m in lista.into_iter().take(30) {
                        let sigla = m.sigla_subtipo.unwrap_or_else(|| "PL".to_string());
                        let num = m.numero.and_then(|n| n.parse::<i64>().ok());
                        let ano = m.ano.and_then(|a| a.parse::<i32>().ok()).unwrap_or(year);
                        let title = format!("{} {}/{}", sigla, num.unwrap_or(0), ano);

                        if db.insert_proposition(
                            &m.codigo,
                            "senado",
                            &sigla,
                            num,
                            ano,
                            Some(&title),
                            m.ementa.as_deref(),
                            Some("Legislação Federal"),
                            Some("Em tramitação"),
                            m.autor.as_deref(),
                            None,
                            None,
                        ).is_ok() {
                            count += 1;
                        }
                    }
                }
            }
        }

        Ok(count)
    }

    pub async fn collect_all(&self, db: &Database) -> Result<usize, Box<dyn std::error::Error + Send + Sync>> {
        let mut total = 0;
        for year in [2023, 2024] {
            match self.collect_materias(db, year).await {
                Ok(n) => total += n,
                Err(e) => eprintln!("Erro ao coletar matérias do Senado (ano {}): {}", year, e),
            }
            tokio::time::sleep(Duration::from_millis(300)).await;
        }
        Ok(total)
    }
}
