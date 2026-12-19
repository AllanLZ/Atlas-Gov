use reqwest::Client;
use serde::Deserialize;
use std::time::Duration;
use crate::db::Database;

#[derive(Debug, Deserialize)]
#[allow(dead_code)]
struct OrgaoItem {
    #[serde(rename = "codigoSIAFI")]
    codigo_siafi: Option<String>,
    descricao: Option<String>,
}

pub struct TransparenciaCollector {
    client: Client,
    api_key: Option<String>,
}

impl TransparenciaCollector {
    pub fn new(api_key: Option<String>) -> Self {
        Self {
            client: Client::builder()
                .timeout(Duration::from_secs(25))
                .user_agent("AtlasGov/1.0 (Mozilla/5.0; Brasil Data)")
                .build()
                .unwrap(),
            api_key,
        }
    }

    pub async fn collect_sample(&self, _db: &Database) -> Result<usize, Box<dyn std::error::Error + Send + Sync>> {
        let key = match &self.api_key {
            Some(k) if !k.trim().is_empty() => k,
            _ => {
                println!("Portal da Transparência: Chave de API não informada (opcional).");
                return Ok(0);
            }
        };

        let url = "https://api.portaldatransparencia.gov.br/api-de-dados/orgaos-siafi";
        let resp = self.client.get(url)
            .header("chave-api-dados", key)
            .header("Accept", "application/json")
            .send()
            .await?;

        if !resp.status().is_success() {
            return Err(format!("Transparência API returned {}", resp.status()).into());
        }

        let items: Vec<OrgaoItem> = resp.json().await?;
        Ok(items.len())
    }

    pub async fn collect_all(&self, db: &Database) -> Result<usize, Box<dyn std::error::Error + Send + Sync>> {
        self.collect_sample(db).await
    }
}
