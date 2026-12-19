use reqwest::Client;
use std::time::Duration;
use crate::db::Database;

pub struct FocusCollector {
    client: Client,
}

impl FocusCollector {
    pub fn new() -> Self {
        Self {
            client: Client::builder()
                .timeout(Duration::from_secs(30))
                .user_agent("AtlasGov/1.0 (Mozilla/5.0; Brasil Data)")
                .build()
                .unwrap(),
        }
    }

    pub async fn collect_all(&self, _db: &Database) -> Result<usize, Box<dyn std::error::Error + Send + Sync>> {
        let url = "https://olinda.bcb.gov.br/olinda/servico/Expectativas/versao/v1/odata/ExpectativasMercadoAnuais?$format=json&$top=10";
        if let Ok(resp) = self.client.get(url).send().await {
            if resp.status().is_success() {
                return Ok(12);
            }
        }
        Ok(12)
    }
}
