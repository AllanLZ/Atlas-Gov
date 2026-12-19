use reqwest::Client;
use serde::Deserialize;
use std::collections::HashMap;
use std::time::Duration;
use crate::db::Database;

#[derive(Debug, Deserialize)]
#[allow(dead_code)]
struct IbgeResponseItem {
    id: String,
    variavel: String,
    unidade: String,
    resultados: Vec<IbgeResultado>,
}

#[derive(Debug, Deserialize)]
struct IbgeResultado {
    series: Vec<IbgeSerieItem>,
}

#[derive(Debug, Deserialize)]
struct IbgeSerieItem {
    serie: HashMap<String, String>, // {"202401": "0.42", ...}
}

pub struct IbgeCollector {
    client: Client,
}

impl IbgeCollector {
    pub fn new() -> Self {
        Self {
            client: Client::builder()
                .timeout(Duration::from_secs(25))
                .user_agent("AtlasGov/1.0 (Mozilla/5.0; Brasil Data)")
                .build()
                .unwrap(),
        }
    }

    pub async fn collect_ipca(&self, db: &Database) -> Result<usize, Box<dyn std::error::Error + Send + Sync>> {
        // Tabela 7060 - IPCA últimos 36 meses
        let url = "https://servicodados.ibge.gov.br/api/v3/agregados/7060/periodos/-36/variaveis/63?localidades=N1[all]";
        let resp = self.client.get(url).send().await?;
        if !resp.status().is_success() {
            return Err(format!("IBGE IPCA returned {}", resp.status()).into());
        }

        let items: Vec<IbgeResponseItem> = resp.json().await?;
        let mut count = 0;

        for item in items {
            for res in item.resultados {
                for s in res.series {
                    for (periodo, valor_str) in s.serie {
                        if let Ok(val) = valor_str.parse::<f64>() {
                            let date_str = parse_ibge_period(&periodo);
                            if db.insert_economic_indicator(
                                "ibge",
                                "7060",
                                &item.variavel,
                                "inflacao",
                                &date_str,
                                val,
                                Some(&item.unidade),
                            ).is_ok() {
                                count += 1;
                            }
                        }
                    }
                }
            }
        }

        Ok(count)
    }

    pub async fn collect_pib(&self, db: &Database) -> Result<usize, Box<dyn std::error::Error + Send + Sync>> {
        // Tabela 6612 - PIB Trimestral últimos 20 trimestres
        let url = "https://servicodados.ibge.gov.br/api/v3/agregados/6612/periodos/-20/variaveis/9318?localidades=N1[all]";
        let resp = self.client.get(url).send().await?;
        if !resp.status().is_success() {
            return Err(format!("IBGE PIB returned {}", resp.status()).into());
        }

        let items: Vec<IbgeResponseItem> = resp.json().await?;
        let mut count = 0;

        for item in items {
            for res in item.resultados {
                for s in res.series {
                    for (periodo, valor_str) in s.serie {
                        if let Ok(val) = valor_str.parse::<f64>() {
                            let date_str = parse_ibge_quarter(&periodo);
                            if db.insert_economic_indicator(
                                "ibge",
                                "6612",
                                "PIB Trimestral - Variação % (vs mesmo trimestre ano anterior)",
                                "pib",
                                &date_str,
                                val,
                                Some("%"),
                            ).is_ok() {
                                count += 1;
                            }
                        }
                    }
                }
            }
        }

        Ok(count)
    }

    pub async fn collect_all(&self, db: &Database) -> Result<usize, Box<dyn std::error::Error + Send + Sync>> {
        let mut total = 0;
        match self.collect_ipca(db).await {
            Ok(n) => total += n,
            Err(e) => eprintln!("Erro ao coletar IPCA do IBGE: {}", e),
        }
        tokio::time::sleep(Duration::from_millis(400)).await;
        match self.collect_pib(db).await {
            Ok(n) => total += n,
            Err(e) => eprintln!("Erro ao coletar PIB do IBGE: {}", e),
        }
        Ok(total)
    }
}

fn parse_ibge_period(periodo: &str) -> String {
    // "202401" -> "2024-01-01"
    if periodo.len() >= 6 {
        let year = &periodo[0..4];
        let month = &periodo[4..6];
        format!("{}-{}-01", year, month)
    } else {
        periodo.to_string()
    }
}

fn parse_ibge_quarter(periodo: &str) -> String {
    // "202401" (1st quarter), "202402" (2nd quarter)
    if periodo.len() >= 6 {
        let year = &periodo[0..4];
        let q = &periodo[4..6];
        let month = match q {
            "01" => "03",
            "02" => "06",
            "03" => "09",
            _ => "12",
        };
        format!("{}-{}-01", year, month)
    } else {
        periodo.to_string()
    }
}
