# Jeu de logopédie : articulation des phonèmes

« Bien dit ! » est un jeu en français pour travailler l'articulation avec des enfants. On choisit un phonème, sa position dans le mot, puis des mots ou des phrases illustrés. Point vert : l'item est acquis. Point rouge : il revient plus tard dans la pile. Des schémas animés montrent les lèvres et la langue.

**Pour jouer :** ouvrir `bien-dit.html` dans un navigateur. Le fichier est autonome et fonctionne hors ligne. Les séances, photos et mots ajoutés restent dans le navigateur.

Les schémas, les transcriptions et les images sont à faire vérifier par une logopède avant utilisation.

## Modifier le jeu

`bien-dit.html` est généré : modifier les fichiers de `src/`, puis reconstruire.

| Fichier | Contenu |
| --- | --- |
| `mots.txt` | mots, prononciation codée, image (emoji ou dessin) |
| `phrases.txt` | phrases et description de leur scène |
| `infos.js` | phonèmes, consignes, positions absentes |
| `art.js` | dessins et scènes |
| `bouche.js` | schémas des lèvres et de la langue |
| `app.js`, `style.css` | application et apparence |
| `align.py`, `ph.py`, `data.py`, `build.py` | construction |
| `chk.py` | compare les transcriptions à celles d'eSpeak |
| `test.js` | tests dans un navigateur (demande Playwright) |

```sh
cd src
pip install -r requirements.txt
python3 data.py    # données et couverture par phonème
python3 build.py   # écrit ../bien-dit.html
node test.js       # tests, captures dans src/captures/
```
