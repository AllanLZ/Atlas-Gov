use reqwest::Client;
use serde::Deserialize;
use std::time::Duration;
use crate::db::Database;

#[derive(Debug, Deserialize)]
struct IpeaResponse {
    value: Vec<IpeaDataPoint>,
}

#[derive(Debug, Deserialize)]
struct IpeaDataPoint {
    #[serde(rename = "VALDATA")]
    valdata: Option<String>,
    #[serde(rename = "VALVALOR")]
    valvalor: Option<f64>,
}

pub struct IpeaCollector {
    client: Client,
}

impl IpeaCollector {
    pub fn new() -> Self {
        Self {
            client: Client::builder()
                .timeout(Duration::from_secs(25))
                .user_agent("AtlasGov/1.0 (Mozilla/5.0; Brasil Data)")
                .build()
                .unwrap(),
        }
    }

    pub async fn collect_series(
        &self,
        db: &Database,
        series_code: &str,
        name: &str,
        category: &str,
        unit: &str,
    ) -> Result<usize, Box<dyn std::error::Error + Send + Sync>> {
        let url = format!(
            "http://www.ipeadata.gov.br/api/odata4/ValoresSerie(SERCODIGO='{}')",
            series_code
        );

        let resp = self.client.get(&url).header("Accept", "application/json").send().await?;
        if !resp.status().is_success() {
            return Err(format!("IPEA API returned {}", resp.status()).into());
        }

        let data: IpeaResponse = resp.json().await?;
        let mut count = 0;

        for point in data.value.into_iter().rev().take(60) {
            if let (Some(dt), Some(val)) = (point.valdata, point.valvalor) {
                let date_str = if dt.len() >= 10 { &dt[0..10] } else { &dt };
                if db.insert_economic_indicator(
                    "ipea",
                    series_code,
                    name,
                    category,
                    date_str,
                    val,
                    Some(unit),
                ).is_ok() {
                    count += 1;
                }
            }
        }

        Ok(count)
    }

    pub async fn collect_all(&self, db: &Database) -> Result<usize, Box<dyn std::error::Error + Send + Sync>> {
        let mut total = 0;
        // Indicadores do IPEA
        let series = [
            ("PAN_TDESP", "Taxa de Desocupação IPEA", "emprego", "%"),
            ("PAN_SALMIN", "Salário Mínimo Real", "renda", "R$"),
        ];

        for (code, name, cat, unit) in series {
            match self.collect_series(db, code, name, cat, unit).await {
                Ok(n) => total += n,
                Err(e) => eprintln!("Erro ao coletar série IPEA {}: {}", code, e),
            }
            tokio::time::sleep(Duration::from_millis(300)).await;
        }

        Ok(total)
    }
}
