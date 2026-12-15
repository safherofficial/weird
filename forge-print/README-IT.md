# HISSWIRE · Print Edition

Questi file sono **copie fisiche monocromatiche** del gatto digitale, non una nuova NFT. Il GLB originale, il mint e i metadati non cambiano. Le tinte del pelo e dei materiali restano sulla card da usare come riferimento per la pittura; non vengono simulate con filamenti multicolore.

## File pronti da aprire

- `NIGHT-HALO.3mf`: esempio con occhiali, cravatta e aureola. È il formato consigliato: contiene le unità in millimetri.
- `NIGHT-HALO.stl`: stesso modello; quando lo slicer chiede l'unità, scegli **mm**.
- `TABBY.3mf`: esempio senza cappello.
- `*.print-check.json`: controlli digitali sulle maglie e sulle sezioni. Non è stato eseguito un test fisico né generato G-code per una stampante specifica.

La base è già orientata sul piatto, l'altezza è circa **85 mm**. Il modello è una shell chiusa singola che lo slicer può riempire con l'infill scelto. La bocca non è più solo una texture: è incisa in rilievo, così si vede anche in monocromia. Le parti che fluttuano, ad esempio un'aureola, ricevono un raccordo fisico solo se la distanza è compatibile; se non si riesce a ottenere un corpo unico e integro, il convertitore non rilascia un modello non verificato.

### Prima della stampa

Apri il 3MF in PrusaSlicer, OrcaSlicer o nel programma della tua stampante. Come punto di partenza per FDM: altezza strato **0,20 mm**, ugello **0,4 mm**. Verifica nella preview dello slicer che i dettagli sottili siano presenti e abilita i supporti dove servono, soprattutto sotto coda, tesa e aureola. Non è un modello “senza supporti”. Chi stampa in resina deve orientare il modello e scegliere i supporti nel proprio slicer. Non scendere sotto la scala prevista senza ricontrollare i dettagli. [Guida ufficiale Prusa su spessori e supporti](https://help.prusa3d.com/article/modeling-with-3d-printing-in-mind_164135).

## Conversione del proprio gatto

Il convertitore lavora **in locale** sul GLB autorizzato del Character Forge, senza servizio esterno e senza collegare un wallet al programma. In PowerShell, con Blender 4.3.2 o un'installazione compatibile:

```powershell
& "C:\Program Files\Blender Foundation\Blender 4.3\blender.exe" -b --python-exit-code 1 -P .\hisswire_print.py -- --input .\character.glb --output .\print --name MIO-GATTO
```

Per confrontare il file con la ricevuta privata, aggiungi `--expected-sha256 HASH`. La pipeline non va usata come convertitore GLB generico: riconosce i nodi Forge, ricostruisce il rilievo dalla texture alfa e si ferma se manca la bocca di origine o se la mesh finale non è chiusa. Conserva gli originali digitali.

Controllo ripetibile della coppia STL/3MF, con Python, NumPy e SciPy: `python check_print.py print/MIO-GATTO`. Controlla coerenza di unità e triangoli, bordo chiuso, connettività, impronta e sezioni ogni 0,20 mm. La ricostruzione usa il remesh volumetrico di Blender; [documentazione Blender](https://docs.blender.org/manual/en/4.3/sculpt_paint/sculpting/tool_settings/remesh.html).

## Accesso per detentori

Questa consegna prepara il modello e il convertitore. **Non c'è ancora un download sul sito.** Il mint ufficiale rimane chiuso. L'integrazione successiva deve fornire soltanto il derivato STL/3MF dopo una verifica effettiva del proprietario attuale della NFT. Il GLB privato e il suo pacchetto di originali mantengono le autorizzazioni già definite. Nessun file privato deve finire nella repo, nei metadati pubblici o su IPFS.
