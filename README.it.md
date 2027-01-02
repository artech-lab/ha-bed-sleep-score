# Bed Sleep Score

[![HACS Default](https://img.shields.io/badge/HACS-Default-41BDF5.svg)](https://github.com/hacs/default)
[![GitHub release](https://img.shields.io/github/v/release/artech-lab/ha-bed-sleep-score)](https://github.com/artech-lab/ha-bed-sleep-score/releases)
[![Downloads](https://img.shields.io/github/downloads/artech-lab/ha-bed-sleep-score/total)](https://github.com/artech-lab/ha-bed-sleep-score/releases)
[![Validate](https://github.com/artech-lab/ha-bed-sleep-score/actions/workflows/validate.yml/badge.svg)](https://github.com/artech-lab/ha-bed-sleep-score/actions/workflows/validate.yml)
[![Licenza: GPL-3.0](https://img.shields.io/badge/license-GPL--3.0-blue.svg)](LICENSE)

[English](README.md) | **Italiano**

Un **punteggio della qualità del sonno da 0 a 100**, ogni notte, da un accelerometro sul letto: per esempio un
MPU6050 su un ESP32 con ESPHome. Scegli i sensori di accelerazione e aggiungi la card: l'analisi la fa tutta
l'integrazione. Niente helper, template, automazioni o YAML.

Tutto resta in locale, dentro Home Assistant. L'interfaccia è disponibile in inglese, italiano e tedesco.

<img src="https://raw.githubusercontent.com/artech-lab/ha-bed-sleep-score/main/images/card-it.png" alt="La card con dati dimostrativi, tema chiaro e scuro" width="760">

## Come funziona

```text
accelerazione X, Y, Z  →  modulo  →  deviazione standard mobile ("agitazione")
                       →  movimenti  →  conteggi della notte  →  punteggio alla fine della finestra di sonno
```

- **Analisi del segnale**: l'integrazione legge gli assi, calcola il modulo e la sua deviazione standard su 2
  minuti e rileva i movimenti con isteresi.
- **Notte**: dentro la finestra di sonno conta i movimenti, quelli ravvicinati (indizio di un risveglio) e il
  tratto più lungo senza movimenti. I conteggi resistono ai riavvii.
- **Punteggio**: cinque componenti basate su studi pubblicati ([dettagli](#il-punteggio)).
- **Card**: la fornisce e la carica l'integrazione, senza risorse da aggiungere alla dashboard.
- **Archivio**: le ultime 400 notti con punteggio, con ora, durata e forza di ogni movimento.

## Requisiti

- Home Assistant 2025.2 o successivo.
- Un accelerometro fissato alla struttura del letto (non al materasso) che pubblica gli assi in m/s² circa una
  volta al secondo. Con ESPHome e un MPU6050 basta questo:

```yaml
i2c:
  sda: GPIO21
  scl: GPIO22

sensor:
  - platform: mpu6050
    update_interval: 1s
    accel_x:
      name: "Bed accel X"
    accel_y:
      name: "Bed accel Y"
    accel_z:
      name: "Bed accel Z"
```

Va bene anche un solo sensore che contiene già il modulo dell'accelerazione.

> Questi sensori cambiano ogni secondo. Per non far crescere il database, escludili dal
> [recorder](https://www.home-assistant.io/integrations/recorder/#exclude): all'integrazione servono solo i
> valori dal vivo.

## Installazione

[![Apri questa repository in HACS.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=artech-lab&repository=ha-bed-sleep-score&category=integration)

1. Usa il pulsante qui sopra, oppure apri HACS (*Marketplace* da Home Assistant 2026.11) e cerca **Bed Sleep
   Score**.
2. Scaricala e riavvia Home Assistant.

In alternativa copia `custom_components/bed_sleep_score` nella tua cartella `custom_components` e riavvia.

## Configurazione

[![Configura Bed Sleep Score.](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=bed_sleep_score)

1. *Impostazioni → Dispositivi e servizi → Aggiungi integrazione → Bed Sleep Score*.

   | Campo | Descrizione |
   | --- | --- |
   | Nome | Nome del dispositivo e prefisso degli ID entità (predefinito `Sleep tracker`). |
   | Sensori dell'accelerometro del letto | Gli assi X, Y e Z, oppure un solo sensore con il modulo. |
   | Entità di presenza | Opzionale. La notte viene valutata solo se è `home`/`on`, così un letto vuoto non sembra una notte perfetta. |
   | Inizio e fine della finestra di sonno | Predefinito 00:00 → 08:00. La finestra può passare la mezzanotte. |

2. In una dashboard: *Aggiungi scheda → Bed Sleep Score*. La card trova da sola le sue entità.

   ```yaml
   type: custom:bed-sleep-score-card
   entity: sensor.sleep_tracker_score
   ```

Il primo punteggio arriva alla fine della prima finestra di sonno completa.

### Opzioni della card

| Opzione | Predefinito | Descrizione |
| --- | --- | --- |
| `entity` | | **Obbligatoria.** Il sensore del punteggio. |
| `layout` | `print` | `print`, la notte su un orologio, oppure `classic`, la card delle versioni 1.x (deprecato). |
| `name` | "Qualità del sonno" | Titolo. |
| `history_days` | `7` | Numero di impronte piccole, o giorni nel grafico classico (3-14). |
| `show_breakdown` | `false` in print, `true` in classic | Riga con le componenti del punteggio. |
| `show_window` | `true` | Orari del monitoraggio; in print anche la luna e il sole da trascinare. |
| `show_history` | `true` | Riga delle impronte piccole, o grafico classico con la media a 7 giorni. |

Tutte le opzioni sono nell'editor visuale. Altri esempi in [`examples/`](examples).

### Come si legge l'impronta

La notte è appoggiata su un orologio come un'impronta digitale. Gli anelli riempiono lo spicchio fra due
lancette: la luna all'inizio del monitoraggio e il sole alla fine.

- **Anelli lisci**: eri fermo. **Una piega**: ti sei mosso, all'ora che l'orologio indica in quel punto.
- **Una pallina arancione** sta in ogni piega. Più forte il movimento, più grande la pallina e più profonda la
  piega. I movimenti a meno di 15 minuti l'uno dall'altro piegano gli anelli ancora di più.
- **Il numero** al centro è il punteggio: l'impronta è indaco da 60 in su, arancione sotto.
- Sotto: il tempo più lungo senza muoverti, i movimenti e quelli ravvicinati. Toccane uno, o l'orologio, per
  aprire la sua entità.
- **Le impronte piccole** sono gli ultimi giorni. Toccane una per vedere quella notte; un cerchio grigio è un
  giorno senza notte.

Se gli anelli non sono pieni, gli orari di quella notte e quelli attuali sono diversi: **a puntini** le ore non
monitorate, **sbiadite** le ore monitorate allora e oggi fuori dalla finestra.

### Cambiare gli orari del monitoraggio

Trascina la luna o il sole, a passi di 5 minuti, oppure tocca la matita e scrivi il minuto esatto. Nulla viene
scritto prima di **Salva**. Le lancette funzionano anche da tastiera: frecce per 5 minuti, Pag su e Pag giù per
un'ora, Esc per annullare.

- Trascinando, una notte dura da 1 a 11 ore. Per una finestra più lunga usa i due campi: l'orologio passa a 24
  ore e le lancette arrivano fino a 23 ore.
- A notte in corso il cambio vale da subito. Una fine spostata prima di adesso chiude la notte e le dà il
  punteggio; un inizio spostato prima di adesso, fuori da una notte, ne comincia una nuova.
- La card mostra sempre le ore in formato 24 ore, nel fuso di Home Assistant. I due campi dell'ora li disegna
  il browser o il telefono, con il proprio formato.

### L'archivio delle notti

Le impronte vengono da un archivio che l'integrazione tiene in un suo file. Comincia con la versione 2.0.0:
**delle notti precedenti è rimasto solo il punteggio**, e la loro impronta è a puntini. Lo stesso vale per i
punteggi importati con `set_score`. Rimuovere l'integrazione cancella l'archivio.

### Il layout classico (deprecato)

**Il layout classico è deprecato**: funziona ancora, ma sarà rimosso in una versione futura.

La versione 2.0.0 cambia l'aspetto predefinito della card. Per tornare a quello di prima scegli *Aspetto:
Classico (deprecato)* nell'editor visuale, oppure:

```yaml
type: custom:bed-sleep-score-card
entity: sensor.sleep_tracker_score
layout: classic
```

<img src="https://raw.githubusercontent.com/artech-lab/ha-bed-sleep-score/main/images/card-classic.png" alt="Il layout classico con dati dimostrativi, tema chiaro e scuro" width="760">

## Lingue

La card e l'integrazione seguono la lingua di Home Assistant: inglese, italiano e tedesco; per le altre si usa
l'inglese. Le correzioni di chi è madrelingua sono benvenute, soprattutto per il tedesco. Per aggiungere una
lingua vedi il [README in inglese](README.md#languages).

## Entità

Gli ID sono sempre in inglese (qui con il nome predefinito); i nomi mostrati seguono la lingua di Home Assistant.

| Entità | Descrizione |
| --- | --- |
| `sensor.sleep_tracker_score` | Punteggio dell'ultima notte, con i dettagli negli attributi. |
| `sensor.sleep_tracker_score_7_day_average` | Media mobile esponenziale del punteggio (circa 7 giorni). |
| `sensor.sleep_tracker_movements` | Movimenti della notte. |
| `sensor.sleep_tracker_clustered_movements` | Movimenti a meno di 15 minuti dal precedente. |
| `sensor.sleep_tracker_longest_undisturbed_sleep` | Tratto più lungo senza movimenti, in minuti. |
| `binary_sensor.sleep_tracker_window_active` | `on` dentro la finestra di sonno. |
| `binary_sensor.sleep_tracker_movement` | `on` mentre il letto si muove. |
| `time.sleep_tracker_window_start`, `time.sleep_tracker_window_end` | La finestra di sonno. |
| `sensor.sleep_tracker_agitation` | Diagnostica, disattivata: il segnale analizzato, per la taratura. |

I conteggi ripartono all'inizio della finestra e di giorno conservano i valori dell'ultima notte.

## Migrare da un altro sistema

Per portare con te i valori precedenti usa una volta l'azione `bed_sleep_score.set_score` (*Strumenti per
sviluppatori → Azioni*):

```yaml
action: bed_sleep_score.set_score
data:
  config_entry_id: 0123456789abcdef0123456789abcdef  # sceglilo dall'editor
  score: 82
  average: 78.5          # facoltativo, 0-100
  night_of: "2026-11-14" # facoltativo, predefinito oggi
```

## Il punteggio

| Componente | Punti | Misura | Punti pieni | Zero punti |
| --- | --- | --- | --- | --- |
| Continuità | 30 | Tratto più lungo senza movimenti, bordi della finestra compresi | ≥ 120 min | ≤ 30 min |
| Movimenti | 25 | Numero di movimenti | ≤ 8 | ≥ 20 |
| Risvegli | 20 | Movimenti ravvicinati (il primo della notte escluso) | ≤ 2 | ≥ 8 |
| Calma | 15 | Agitazione netta: media − minimo del segnale | ≤ 0,008 | ≥ 0,020 |
| Intensità | 10 | Picco di agitazione, scala logaritmica | ≤ 0,3 | ≥ 3,0 |

Fra i due estremi ogni componente è lineare. Con troppo poco segnale calma e intensità valgono la metà e
`neutral_signal` è `true`. Le motivazioni e gli studi sono nel [README in inglese](README.md#the-score).

> È un indicatore di comfort e abitudini, non un dispositivo medico: misura l'agitazione del letto in una
> finestra di tempo, non le fasi del sonno né il tempo dormito.

### Taratura

C'è una sola impostazione, in *Impostazioni → Dispositivi e servizi → Bed Sleep Score → Configura*: la **soglia
di movimento** (predefinita 0,102 m/s²). Abbassala se i movimenti non vengono rilevati, alzala se ne vengono
contati troppi. Il sensore diagnostico `Agitazione` aiuta a scegliere il valore.

## Problemi

- **La card non c'è nell'elenco**: ricarica la pagina del browser dopo l'installazione o l'aggiornamento.
- **La card mostra solo i punteggi, con impronte a puntini**: riavvia Home Assistant dopo l'aggiornamento e
  ricarica la pagina. Le notti prima della versione 2.0.0 restano così.
- **Una notte è senza punteggio**: se Home Assistant è rimasto spento per tutta la finestra non è stato
  registrato nulla, e la notte viene saltata.
- **Il punteggio è `unknown`**: arriva alla fine della prima finestra completa; con un'entità di presenza,
  questa deve essere `home`/`on` in quel momento.
- **Dopo un riavvio non rileva nulla**: per 3 minuti le letture vengono ignorate, mentre il sensore si
  assesta.
- **Altro**: allega la diagnostica (*pagina del dispositivo → ⋮ → Scarica diagnostica*) a una
  [nuova segnalazione](https://github.com/artech-lab/ha-bed-sleep-score/issues).

## Licenza

Copyright © 2026 The ha-bed-sleep-score contributors. Rilasciato con licenza
[GNU General Public License v3.0 o successiva](LICENSE).
