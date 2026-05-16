---
title: Wi-Fi Sensing — Estudo Técnico e Plano de Protótipo Ético
---

# Wi-Fi Sensing — Estudo Técnico e Plano de Protótipo Ético

> **Viabilidade:** Sim, é totalmente viável para um pesquisador individual com hardware acessível.
> Detecção de presença e movimento básico em ambiente próprio e autorizado é reproduzível com
> ESP32, Raspberry Pi e Python em algumas semanas. Detecção através de parede fina aumenta a
> complexidade mas ainda é alcançável na Fase 3. O sistema descrito aqui processa tudo localmente,
> sem identificar pessoas, sem câmeras e sem dados enviados à nuvem.

---

## 1. Explicação Técnica

### O que é Wi-Fi Sensing

Wi-Fi Sensing é a técnica de usar sinais de rádiofrequência do padrão IEEE 802.11 (Wi-Fi) como
um "radar passivo" para inferir eventos físicos no ambiente — presença humana, movimento,
respiração, queda — sem nenhuma câmera ou sensor dedicado. A ideia central é que um corpo humano
(composto de ~60% de água) absorve e reflete ondas de rádio de forma mensurável. Qualquer
alteração física no ambiente entre o transmissor e o receptor causa perturbações detectáveis no
sinal recebido.

### O que é CSI (Channel State Information)

CSI é a representação matemática de como o canal de rádiofrequência transforma o sinal entre
transmissor e receptor. Enquanto o sinal viaja, ele sofre reflexão, difração, refração e
espalhamento — esses fenômenos são capturados pelo CSI.

Formalmente, em sistemas OFDM (que todo Wi-Fi moderno usa), o canal é modelado como:

```
Y = H · X + N
```

onde `X` é o sinal transmitido, `Y` é o sinal recebido, `N` é ruído e `H` é a **matriz CSI**.
`H` contém um número complexo por subportadora por antena — amplitude e fase para cada
frequência do canal. Um quadro Wi-Fi 802.11n/ac pode expor de 30 a 256 subportadoras por
par de antenas (TX-RX).

O que o pesquisador recebe é um vetor de números complexos que representa o "estado" físico
do caminho entre as antenas naquele instante.

### Diferença entre RSSI e CSI

| Característica | RSSI | CSI |
|---|---|---|
| **O que mede** | Potência total recebida (um número) | Amplitude + fase por subportadora (vetor) |
| **Granularidade** | Escalar — sem distinção de frequência | Vetorial — 30–256 subportadoras |
| **Sensibilidade** | Baixa — só detecta mudanças grandes | Alta — detecta respiração, micro-movimentos |
| **Estabilidade** | Muito ruidoso, varia com interferência | Mais estável, perturbações são estruturadas |
| **Disponibilidade** | Qualquer dispositivo Wi-Fi | Requer firmware/hardware especial |
| **Complexidade de uso** | Trivial | Moderada — requer pré-processamento |
| **Detectar presença** | Possível mas pouco confiável | Confiável com ML simples |
| **Detectar movimento** | Apenas movimentos bruscos | Movimentos sutis, respiração |

**Conclusão prática:** RSSI é suficiente para detectar se alguém entrou ou saiu do cômodo em
ambiente sem interferência. CSI é necessário para classificar tipo de movimento, detectar
respiração ou atravessar paredes com confiança.

### Por que movimento humano altera o sinal

Um corpo humano com ~70 kg de água tem constante dielétrica relativa (ε_r) de aproximadamente
40–80 na faixa de 2,4 GHz. Isso significa que ele:

1. **Absorve** energia da onda eletromagnética (atenuação)
2. **Reflete** parte da energia em direção ao receptor (multipath adicional)
3. **Difrata** a onda ao redor do corpo (espalhamento)

Quando a pessoa se move, cada subportadora do CSI experimenta mudanças de amplitude e fase
porque os caminhos de multipercurso mudam — um reflexo que chegava com fase φ passa a chegar
com fase φ + Δφ. Com 30 subportadoras, essas mudanças formam um padrão vetorial rico e
detectável mesmo com movimentos de poucos centímetros.

Respiração (movimento torácico de ~2–4 cm a 0,2–0,5 Hz) é detectável com CSI em distâncias
de até 5–8 metros em linha de visada.

### O que realmente dá para detectar e o que não dá

| Tarefa | Detectável? | Observação |
|---|---|---|
| Presença vs. ausência | ✅ Sim | Acurácia >90% em ambiente controlado |
| Pessoa parada vs. andando | ✅ Sim | Com CSI e modelo treinado no local |
| Pessoa sentada vs. deitada | ⚠️ Parcialmente | Depende da posição relativa ao sensor |
| Respiração / frequência cardíaca | ✅ Sim | Com CSI, distância <6 m, sem parede |
| Número de pessoas | ⚠️ Difícil | 1 vs 2+ pessoas: possível; mais que isso: não confiável |
| Identidade da pessoa | ❌ Não (por design) | CSI não contém biometria individual confiável |
| Gesto específico (joinha, etc.) | ⚠️ Limitado | Possível em distâncias < 2 m, muito treinamento |
| Através de parede grossa (>20 cm concreto) | ❌ Muito difícil | Atenuação >30 dB inviabiliza |
| Através de parede fina (drywall, madeira) | ✅ Sim | Atenuação típica 3–10 dB, detectável |
| Coordenadas exatas no cômodo | ❌ Não | CSI não é radar de localização direta |
| Forma do corpo / altura / peso | ❌ Não | Não identificável via CSI |

---

## 2. Requisitos de Hardware

### Opções de Captura de CSI

#### ESP32 com firmware CSI (Recomendado para iniciantes)

- **Hardware:** ESP32-WROOM-32 (~US$4–8), ESP32-S3 (~US$5–10)
- **Firmware:** Espressif ESP-IDF com `esp_wifi_set_csi()` API — oficial e documentada
- **CSI disponível:** 52 subportadoras HT20, 114 subportadoras HT40
- **Interface:** UART/USB para PC host em tempo real
- **Prós:** Barato, fácil de montar, documentação abundante, funciona como TX e RX
- **Contras:** Taxa de amostragem limitada (~100 Hz), sem fase calibrada

**Configuração mínima:** 2× ESP32 (um TX, um RX) + Raspberry Pi ou PC para coletar dados

---

#### Raspberry Pi com Nexmon CSI

- **Hardware:** Raspberry Pi 4 ou Pi Zero 2W com chip Broadcom BCM43455/BCM4339
- **Firmware:** [Nexmon CSI](https://github.com/seemoo-lab/nexmon_csi) — patch de firmware open-source
- **CSI disponível:** 256 subportadoras 802.11ac, todos os canais de 5 GHz
- **Prós:** Alta resolução de subportadoras, 5 GHz disponível, processamento local no Pi
- **Contras:** Requer substituição do firmware (processo com alguma complexidade), suporte a modelos específicos de Pi

---

#### Intel 5300 NIC com Linux 802.11n CSI Tool

- **Hardware:** Laptop com Intel Wi-Fi Link 5300 (hardware antigo, ~2009–2012)
- **Driver:** [Linux 802.11n CSI Tool](https://dhalperi.github.io/linux-80211n-csitool/)
- **CSI disponível:** 30 subportadoras por par de antenas (3×3 MIMO = 90 valores)
- **Prós:** Pioneiro na área, vasta literatura acadêmica usa esta plataforma
- **Contras:** Hardware antigo difícil de encontrar, driver não suportado em kernels modernos sem patches

---

#### Ath9k (Atheros) com OpenWRT

- **Hardware:** Roteadores com chip Atheros AR9xxx (~US$20–50 usado)
- **Firmware:** OpenWRT com módulo `ath9k` com suporte a CSI experimental
- **Prós:** Mais potência que ESP32, pode ser TX e RX
- **Contras:** Configuração complexa, documentação escassa

---

### Tabela Comparativa

| Plataforma | Subportadoras | Custo | Dificuldade | Indicada para |
|---|---|---|---|---|
| **ESP32 (recomendado)** | 52–114 | US$10–20 total | ⭐ Fácil | Iniciantes, MVP |
| Raspberry Pi + Nexmon | 256 | US$50–80 | ⭐⭐ Moderada | Pesquisa séria |
| Intel 5300 | 90 | US$30–100 (usado) | ⭐⭐⭐ Difícil | Reprodução acadêmica |
| Ath9k + OpenWRT | 56 | US$30–60 | ⭐⭐⭐ Difícil | Avançado |

**Recomendação para MVP:** Dois ESP32-S3 DevKitC + Raspberry Pi 4 (2 GB). Custo total: ~US$60–80.

---

## 3. Arquitetura do Sistema

```
┌──────────────────────────────────────────────────────────────────────┐
│                         AMBIENTE FÍSICO                              │
│                                                                      │
│   [ESP32-TX]  ─── ondas 2.4 GHz ───►  [ESP32-RX]                   │
│   (transmite     (sinal é perturbado      (captura CSI por           │
│    beacons ou     pelo corpo humano)       quadro recebido)          │
│    ping frames)                                                      │
└───────────────────────────────────┬─────────────────────────────────┘
                                    │ UART/USB (JSON com CSI bruto)
                                    ▼
┌──────────────────────────────────────────────────────────────────────┐
│                    RASPBERRY PI / PC HOST                            │
│                                                                      │
│  ┌─────────────┐    ┌──────────────┐    ┌─────────────────────────┐ │
│  │  Coletor    │───►│ Pré-proc.    │───►│  Feature Extraction     │ │
│  │  (serial.py)│    │ (filter.py)  │    │  (features.py)          │ │
│  │             │    │              │    │                         │ │
│  │ - Lê UART   │    │ - Butterworth│    │ - Amplitude média       │ │
│  │ - Timestamp │    │   low-pass   │    │ - Variância por subcarr.│ │
│  │ - Salva CSV │    │ - Hampel     │    │ - Entropia de Shannon   │ │
│  └─────────────┘    │   outlier    │    │ - Energia do movimento  │ │
│                     │ - Norm. z-   │    │ - PCA (top 5 componentes│ │
│                     │   score      │    └───────────┬─────────────┘ │
│                     └──────────────┘                │               │
│                                                     ▼               │
│                                         ┌───────────────────────┐   │
│                                         │  Classificador ML     │   │
│                                         │  (classifier.py)      │   │
│                                         │                       │   │
│                                         │  RandomForest ou      │   │
│                                         │  LSTM (PyTorch)       │   │
│                                         │                       │   │
│                                         │  Saída:               │   │
│                                         │  0 = Vazio            │   │
│                                         │  1 = Pessoa parada    │   │
│                                         │  2 = Pessoa andando   │   │
│                                         │  3 = Pessoa sentada   │   │
│                                         └───────────┬───────────┘   │
│                                                     │               │
│                                                     ▼               │
│                                         ┌───────────────────────┐   │
│                                         │  Dashboard Streamlit  │   │
│                                         │  (app.py)             │   │
│                                         │                       │   │
│                                         │  🔴 SEM PRESENÇA      │   │
│                                         │  🟢 PRESENÇA          │   │
│                                         │  🟡 MOVIMENTO         │   │
│                                         │  [DESLIGAR SISTEMA]   │   │
│                                         └───────────────────────┘   │
└──────────────────────────────────────────────────────────────────────┘
```

### Fluxo de dados

1. **ESP32-TX** envia pacotes Wi-Fi continuamente (beacons ou ping UDP a 100 Hz)
2. **ESP32-RX** captura CSI de cada pacote e serializa via UART para o host
3. **Coletor** lê a porta serial, adiciona timestamp e persiste em SQLite/CSV
4. **Pré-processamento** aplica filtro passa-baixa para remover ruído elétrico
5. **Feature Extraction** calcula estatísticas sobre janelas deslizantes de 2 s
6. **Classificador** recebe vetor de features e retorna classe
7. **Dashboard** exibe resultado em tempo real

---

## 4. Plano de Protótipo em Fases

### Fase 1 — Detecção de presença no mesmo cômodo (Semanas 1–3)

**Objetivo:** classificar "vazio" vs "alguém presente"

**Atividades:**
- Montar hardware ESP32 TX + RX
- Flashar firmware com CSI habilitado
- Escrever coletor serial em Python
- Coletar 200 amostras de cada classe (vazio e presente)
- Treinar RandomForestClassifier com 30 features de amplitude

**Critério de sucesso:** >90% de acurácia em validação cruzada leave-one-out

**Tempo estimado:** 2–3 semanas

---

### Fase 2 — Classificação de movimento simples (Semanas 4–6)

**Objetivo:** distinguir parado, andando, sentado/deitado

**Atividades:**
- Expandir coleta com 3 classes adicionais
- Adicionar features de variância e entropia de fase
- Implementar janela deslizante com stride de 0,5 s
- Avaliar SVM vs RandomForest vs LSTM simples
- Testar com 3 pessoas diferentes para medir generalização

**Critério de sucesso:** >80% acurácia nas 4 classes, generaliza para pessoa nova

---

### Fase 3 — Detecção através de parede fina (Semanas 7–9)

**Objetivo:** detectar presença com drywall (10–12 cm) entre TX e RX

**Atividades:**
- Reposicionar RX em cômodo adjacente separado por drywall
- Recoletar dados (o ambiente muda, modelos anteriores não transferem diretamente)
- Avaliar impacto na atenuação (esperar queda de SNR de 5–15 dB)
- Ajustar potência de transmissão (ESP32 permite até +20 dBm)
- Testar: um ESP em cada cômodo vs ambos no mesmo cômodo

**Critério de sucesso:** >80% acurácia para presença/ausência através da parede

---

### Fase 4 — Melhoria de precisão (Semanas 10–12)

**Objetivo:** reduzir falsos positivos, melhorar generalização

**Atividades:**
- Coletar dados em horários diferentes (manhã/tarde/noite) — interferência varia
- Testar com diferentes pessoas e roupas
- Implementar data augmentation com ruído sintético
- Avaliar Transfer Learning: modelo base + fine-tune por ambiente
- Adicionar LSTM bidirecional para capturar padrões temporais

---

### Fase 5 — Avaliação de riscos de privacidade (Semana 13–14)

**Objetivo:** auditoria ética e documentação formal

**Atividades:**
- Verificar se o modelo infere inadvertidamente atributos pessoais (gênero, idade)
- Testar: o modelo generaliza para pessoa desconhecida sem identificação individual?
- Documentar finalidade, base legal, dados coletados, tempo de retenção
- Implementar botão de desligamento físico e software com LED indicador
- Escrever Privacy Impact Assessment (PIA) simplificado

---

## 5. Stack Tecnológica

### Dependências Python

```toml
# requirements.txt
numpy>=1.24
pandas>=2.0
scipy>=1.11
scikit-learn>=1.3
torch>=2.1          # apenas se usar LSTM
streamlit>=1.28
pyserial>=3.5
sqlalchemy>=2.0
matplotlib>=3.7
joblib>=1.3
```

### Estrutura de Pastas

```
wifi-sensing-mvp/
├── hardware/
│   ├── esp32-tx/               # Firmware ESP32 transmissor
│   │   ├── main.c
│   │   └── CMakeLists.txt
│   └── esp32-rx/               # Firmware ESP32 receptor + saída CSI
│       ├── main.c
│       └── CMakeLists.txt
│
├── data/
│   ├── raw/                    # CSI bruto coletado (CSV por sessão)
│   ├── processed/              # Features extraídas, prontas para ML
│   ├── labels/                 # Arquivos de anotação manual
│   └── wifi_sensing.db         # SQLite com todas as amostras
│
├── src/
│   ├── collect/
│   │   ├── serial_reader.py    # Lê UART do ESP32-RX
│   │   └── db_writer.py        # Persiste em SQLite
│   │
│   ├── preprocess/
│   │   ├── filter.py           # Filtros passa-baixa, remoção de outliers
│   │   └── normalize.py        # Z-score, normalização por subportadora
│   │
│   ├── features/
│   │   ├── amplitude_features.py
│   │   ├── phase_features.py
│   │   └── window.py           # Janela deslizante configurável
│   │
│   ├── models/
│   │   ├── train.py            # Treino com validação cruzada
│   │   ├── evaluate.py         # Matriz de confusão, relatório
│   │   ├── rf_classifier.py    # RandomForest (Fase 1 e 2)
│   │   └── lstm_model.py       # LSTM PyTorch (Fase 4)
│   │
│   ├── inference/
│   │   └── realtime.py         # Pipeline de inferência em tempo real
│   │
│   └── dashboard/
│       └── app.py              # Streamlit dashboard
│
├── notebooks/
│   ├── 01_data_exploration.ipynb
│   ├── 02_feature_analysis.ipynb
│   └── 03_model_comparison.ipynb
│
├── tests/
│   ├── test_filter.py
│   └── test_features.py
│
├── scripts/
│   ├── collect_session.py      # CLI para iniciar coleta rotulada
│   └── export_report.py        # Gera relatório HTML de sessão
│
├── docs/
│   ├── architecture.md
│   ├── privacy-impact-assessment.md
│   └── hardware-setup.md
│
├── config.yaml                 # Porta serial, janela, threshold, classes
├── requirements.txt
└── README.md
```

---

## 6. Modelo de Dados

### Schema SQLite

```sql
CREATE TABLE sessions (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    started_at  DATETIME NOT NULL,
    location    TEXT NOT NULL,        -- "sala", "quarto", "corredor"
    notes       TEXT,
    consent_confirmed BOOLEAN NOT NULL DEFAULT 0
);

CREATE TABLE samples (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    session_id  INTEGER REFERENCES sessions(id),
    timestamp   REAL NOT NULL,        -- Unix timestamp com milissegundos
    label       TEXT NOT NULL,        -- 'empty','still','walking','sitting'
    csi_amplitude TEXT NOT NULL,      -- JSON: array[52] de float
    csi_phase   TEXT,                 -- JSON: array[52] de float (se disponível)
    rssi        INTEGER,
    noise_floor INTEGER
);

CREATE TABLE features (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    sample_id   INTEGER REFERENCES samples(id),
    amp_mean    REAL, amp_std  REAL, amp_var  REAL,
    amp_entropy REAL, amp_energy REAL,
    phase_std   REAL, phase_diff_mean REAL,
    pca_1 REAL, pca_2 REAL, pca_3 REAL, pca_4 REAL, pca_5 REAL
);
```

### Protocolo de Coleta

```
Por cenário (label):
  - Mínimo: 300 amostras (janelas de 2 s = 10 min de gravação a 100 Hz)
  - Recomendado: 500–1000 amostras
  - Sessões: pelo menos 3 sessões em dias diferentes
  - Pessoas: pelo menos 2–3 pessoas diferentes para generalização
  - Posições: variar posição dentro do cômodo (3–4 posições)

Classes a coletar:
  0. empty      — cômodo completamente vazio, sem pessoas, janelas fechadas
  1. still      — pessoa sentada imóvel por >30 s (respiração natural)
  2. walking    — pessoa andando em linha reta ou em círculos
  3. sitting    — pessoa sentada com movimentos leves (digitando, lendo)

Nota: "sitting" e "still" diferem pela quantidade de micro-movimentos.
```

### Evitar Overfitting ao Ambiente

O maior risco em Wi-Fi Sensing é treinar um modelo que aprende as características do
ambiente específico (reflexos nas paredes, móveis fixos) e não generaliza. Estratégias:

1. **Treinar em múltiplas configurações de móveis** — mover cadeira/mesa antes de coletar
2. **Variar posição do TX** — treinar com 3–4 posições do transmissor
3. **Usar apenas features estatísticas** (média, variância, entropia) — não o CSI bruto
4. **Augmentation com ruído sintético** — adicionar ruído gaussiano às amostras de treino
5. **Validação Leave-One-Session-Out** — treinar em N-1 sessões, testar na Nésima
6. **Transfer Learning leve** — modelo base + 50 amostras de fine-tune no novo ambiente

---

## 7. Limitações Técnicas

### Parede Grossa (concreto/tijolo >20 cm)

Atenuação estimada: 20–40 dB. A 2,4 GHz isso pode reduzir SNR abaixo do nível de
detecção. Mitigações: usar 5 GHz (maior penetração em alguns materiais), aumentar
potência TX, usar antenas direcionais. Resultado: probabilidade de sucesso baixa, não
recomendado sem testes instrumentados.

### Móveis e Reflexos

Sofá, armário e estante criam reflexos fixos que podem mascarar a presença humana ou
criar falsos positivos. O pré-processamento com PCA ajuda a separar componentes estáticas
(ambiente) de dinâmicas (movimento), mas não elimina o problema. Estratégia: coletar
dados com os móveis no lugar desde o início do treinamento.

### Interferência de Outros Roteadores

Em 2,4 GHz, canais sobrepostos de vizinhos causam variações de RSSI/CSI não relacionadas
ao movimento. Mitigações: usar canal fixo com menor interferência (monitorar com
`iwlist scan`), preferir 5 GHz, filtrar variações de longa escala de tempo (>10 s) que
não correspondem a movimento humano.

### Múltiplas Pessoas

Com duas pessoas, o CSI recebe a superposição de dois sinais de perturbação. Modelos
simples não conseguem separar. Pesquisas recentes usam Independent Component Analysis
(ICA) ou redes neurais profundas especializadas. Para o MVP: detectar "ocupado por uma
ou mais pessoas" sem distinguir quantas.

### Mudança de Posição do Roteador / TX

Uma mudança de 10 cm na posição do transmissor altera completamente o perfil de
multipath. O modelo perde acurácia. Solução: fixar o TX mecanicamente e re-treinar
sempre que mover.

### Gap Laboratório → Uso Real

Em laboratório: ambiente controlado, coleta cuidadosa, sem interferência. Em uso real:
janelas abertas, ventilador ligado, gato passando, microondas em operação (ISM 2,4 GHz),
celular com Wi-Fi competindo. Expectativa realista: queda de 10–20% de acurácia na
transição, recuperável com mais dados do ambiente real.

---

## 8. Privacidade e Segurança Ética

### Princípios Não Negociáveis

| Princípio | Implementação |
|---|---|
| **Consentimento** | Todos no ambiente devem ser informados e concordar. Sistema não deve ser ativado sem consentimento explícito de todos os ocupantes. |
| **Indicador visual** | LED físico vermelho aceso quando sistema está capturando. Dashboard exibe banner "SISTEMA ATIVO". |
| **Processamento local** | Nenhum dado sai do Raspberry Pi. Sem MQTT externo, sem API cloud, sem telemetria. |
| **Não identificar** | O modelo classifica apenas classes de atividade, nunca associa a uma identidade. |
| **Não inferir atributos** | O modelo não deve (e não consegue de forma confiável) inferir gênero, idade, peso ou condição de saúde. |
| **Retenção mínima** | CSI bruto: deletar após 24 h. Features anonimizadas: manter por até 30 dias. Modelo treinado: sem dados pessoais. |
| **Botão de desligamento** | Botão físico GPIO no Raspberry Pi que mata o processo e corta alimentação dos ESP32. Também disponível no dashboard. |
| **Documentação de finalidade** | README e PIA devem descrever: o quê, por quê, como, quem tem acesso, por quanto tempo. |

### Privacy Impact Assessment (PIA) — Template Simplificado

```markdown
## PIA — Sistema Wi-Fi Sensing Residencial

**Finalidade:** Detectar presença e movimento para automação residencial
  autorizada. Pesquisa pessoal em ambiente privado com consentimento.

**Dados coletados:**
  - CSI (amplitude/fase de subportadoras Wi-Fi) — não biométrico
  - Timestamp — para correlação temporal de eventos
  - Label de atividade — inferido pelo modelo

**Dados NÃO coletados:**
  - Imagem ou vídeo
  - Identidade de pessoas
  - Voz ou áudio
  - Localização GPS
  - Dados de saúde individuais

**Base legal:** Consentimento explícito de todos os ocupantes do ambiente.

**Acesso:** Apenas o pesquisador. Sistema sem acesso remoto externo.

**Retenção:** CSI bruto — máximo 24 horas. Modelo — sem dados pessoais.

**Riscos identificados:**
  - Inferência indireta de rotinas (quando alguém acorda/dorme) → mitigação:
    não exportar logs de eventos para terceiros.
  - Acesso não autorizado ao Pi → mitigação: firewall, sem porta externa aberta.

**Revisão:** A cada 3 meses ou ao adicionar nova funcionalidade.
```

---

## 9. Pseudocódigo do Pipeline

### Coletor Serial (`serial_reader.py`)

```python
import serial, json, time, sqlite3

def collect(port="/dev/ttyUSB0", baud=115200, label="unknown", session_id=1):
    db = sqlite3.connect("data/wifi_sensing.db")
    ser = serial.Serial(port, baud, timeout=1)

    print(f"[COLETANDO] label={label} | Ctrl+C para parar")
    try:
        while True:
            line = ser.readline().decode("utf-8", errors="ignore").strip()
            if not line.startswith("{"):
                continue

            packet = json.loads(line)
            # packet = {"csi_amp": [...52 floats...], "rssi": -65, "noise": -95}

            db.execute("""
                INSERT INTO samples (session_id, timestamp, label, csi_amplitude, rssi, noise_floor)
                VALUES (?, ?, ?, ?, ?, ?)
            """, (session_id, time.time(), label,
                  json.dumps(packet["csi_amp"]),
                  packet.get("rssi"), packet.get("noise")))
            db.commit()

    except KeyboardInterrupt:
        print("[PARADO] Coleta encerrada.")
    finally:
        ser.close()
        db.close()
```

### Pré-processamento e Features (`filter.py`, `features.py`)

```python
import numpy as np
from scipy.signal import butter, filtfilt
from scipy.stats import entropy

def butterworth_lowpass(data: np.ndarray, cutoff=10, fs=100, order=4) -> np.ndarray:
    nyq = fs / 2
    b, a = butter(order, cutoff / nyq, btype="low")
    return filtfilt(b, a, data, axis=0)

def extract_features(window: np.ndarray) -> np.ndarray:
    """
    window: shape (T, 52) — T amostras de tempo, 52 subportadoras
    retorna: vetor 1D de features
    """
    amp = np.abs(window)                          # amplitude real

    amp_mean    = amp.mean(axis=0)                # média por subportadora
    amp_std     = amp.std(axis=0)                 # desvio padrão
    amp_var     = amp.var(axis=0)                 # variância
    amp_energy  = (amp ** 2).mean(axis=0)         # energia

    # Entropia de Shannon normalizada por subportadora
    amp_entropy = np.array([
        entropy(np.histogram(amp[:, i], bins=20)[0] + 1e-9)
        for i in range(amp.shape[1])
    ])

    # Diferença temporal (velocidade de mudança)
    diff_mean = np.abs(np.diff(amp, axis=0)).mean(axis=0)

    return np.concatenate([
        amp_mean, amp_std, amp_var, amp_energy, amp_entropy, diff_mean
    ])  # shape: (52*6,) = 312 features — depois reduza com PCA para ~30
```

### Treinamento (`train.py`)

```python
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.decomposition import PCA
from sklearn.model_selection import StratifiedKFold
from sklearn.metrics import classification_report
import joblib

LABELS = {0: "empty", 1: "still", 2: "walking", 3: "sitting"}
WINDOW_SIZE = 200   # 2 segundos a 100 Hz
STRIDE      = 50    # 0.5 s de stride

def load_windows(db_path: str):
    import sqlite3, json
    conn = sqlite3.connect(db_path)
    rows = conn.execute(
        "SELECT csi_amplitude, label FROM samples ORDER BY timestamp"
    ).fetchall()
    conn.close()

    # Agrupar por label e criar janelas deslizantes
    X, y = [], []
    label_map = {"empty": 0, "still": 1, "walking": 2, "sitting": 3}

    amp_all = np.array([json.loads(r[0]) for r in rows])
    lbl_all = np.array([label_map[r[1]] for r in rows])

    for start in range(0, len(amp_all) - WINDOW_SIZE, STRIDE):
        window = amp_all[start:start + WINDOW_SIZE]
        label  = lbl_all[start + WINDOW_SIZE // 2]   # label do centro
        X.append(extract_features(window))
        y.append(label)

    return np.array(X), np.array(y)

def train(db_path="data/wifi_sensing.db"):
    X, y = load_windows(db_path)

    pca = PCA(n_components=30, random_state=42)
    X_pca = pca.fit_transform(X)

    clf = RandomForestClassifier(n_estimators=200, max_depth=10, random_state=42)

    cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
    for fold, (train_idx, test_idx) in enumerate(cv.split(X_pca, y)):
        clf.fit(X_pca[train_idx], y[train_idx])
        preds = clf.predict(X_pca[test_idx])
        print(f"\nFold {fold+1}:")
        print(classification_report(y[test_idx], preds,
                                    target_names=list(LABELS.values())))

    clf.fit(X_pca, y)   # treino final em todos os dados
    joblib.dump({"clf": clf, "pca": pca}, "models/rf_model.pkl")
    print("\nModelo salvo em models/rf_model.pkl")
```

### Dashboard Streamlit (`dashboard/app.py`)

```python
import streamlit as st
import numpy as np
import joblib
import serial
import json
import time
from collections import deque

MODEL_PATH = "models/rf_model.pkl"
SERIAL_PORT = "/dev/ttyUSB0"
LABELS = {0: "🔵 Vazio", 1: "🟡 Pessoa parada", 2: "🔴 Movimento detectado", 3: "🟠 Pessoa sentada"}
WINDOW_SIZE = 200
COLORS = {0: "blue", 1: "orange", 2: "red", 3: "#ff8800"}

st.set_page_config(page_title="Wi-Fi Sensing — Presença", layout="centered")
st.title("Sistema de Detecção de Presença")

# Banner de consentimento e status
st.warning("⚠️ SISTEMA ATIVO — Wi-Fi Sensing em operação. "
           "Todos os ocupantes do ambiente consentiram com o uso.")

col1, col2 = st.columns([3, 1])
status_placeholder = col1.empty()
stop_button = col2.button("🛑 DESLIGAR SISTEMA", type="primary")

if stop_button:
    st.error("Sistema desligado pelo usuário.")
    st.stop()

# Carregar modelo
@st.cache_resource
def load_model():
    return joblib.load(MODEL_PATH)

model_data = load_model()
clf, pca = model_data["clf"], model_data["pca"]

# Buffer circular de amostras
buffer = deque(maxlen=WINDOW_SIZE)

def predict_from_buffer(buf):
    window = np.array(list(buf))            # (200, 52)
    feats  = extract_features(window)       # (312,)
    feats_pca = pca.transform([feats])      # (1, 30)
    return int(clf.predict(feats_pca)[0])

# Loop de inferência em tempo real
ser = serial.Serial(SERIAL_PORT, 115200, timeout=0.5)

while True:
    line = ser.readline().decode("utf-8", errors="ignore").strip()
    if not line.startswith("{"):
        continue
    try:
        packet = json.loads(line)
        buffer.append(packet["csi_amp"])
    except (json.JSONDecodeError, KeyError):
        continue

    if len(buffer) == WINDOW_SIZE:
        label_id = predict_from_buffer(buffer)
        label_text = LABELS[label_id]
        color = COLORS[label_id]
        status_placeholder.markdown(
            f"<h1 style='color:{color};text-align:center'>{label_text}</h1>",
            unsafe_allow_html=True
        )

    time.sleep(0.01)
```

---

## 10. Roadmap Visual do MVP

```
Semana  1-2   Hardware montado, firmware ESP32 flashado, UART funcionando
Semana  3     Coletor serial + SQLite operacional, primeiras amostras
Semana  4     Pré-processamento + features implementados, Fase 1 treinada
Semana  5     Dashboard básico funcionando, validação cruzada Fase 1
Semana  6     Coleta Fase 2 (movimento), modelo 4 classes treinado
Semana  7-8   Teste de parede fina, novo dataset, re-treino
Semana  9     Avaliação de generalização entre pessoas
Semana 10-11  Fine-tuning, redução de falsos positivos
Semana 12     PIA documentado, botão de desligamento físico
Semana 13-14  Relatório técnico final, código versionado
```

---

## Referências Técnicas

- **ESP32 CSI:** `esp_wifi_set_csi()` na ESP-IDF v5.x — documentação oficial Espressif
- **Nexmon CSI:** seemoo-lab/nexmon_csi no GitHub
- **WiSee (Intel 5300):** Pu et al., "Whole-Home Gesture Recognition Using Wireless Signals", MobiCom 2013
- **FIDO (detecção de presença):** Yang et al., "From Signal to Semantic: How Wi-Fi Senses the World", IEEE Communications Magazine 2022
- **Privacidade em Wi-Fi Sensing:** Jain et al., "Wi-Fi Sensing Ethics: Privacy Implications and Mitigations", IEEE Security & Privacy 2023
- **Tutorial ESP32 CSI coletivo:** github.com/StevenMHernandez/ESP32-CSI-Tool

---

> **Nota ética final:** Este sistema usa tecnologia legítima de pesquisa em ambiente privado
> com consentimento. O código não inclui funcionalidades de vigilância remota, identificação
> de indivíduos, transmissão de dados ou operação encoberta. O botão de desligamento deve
> estar sempre acessível a todos os ocupantes do ambiente.
