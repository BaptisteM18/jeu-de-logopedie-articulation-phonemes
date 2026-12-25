import json
m,p=json.load(open('data.json'));R=lambda f:open(f).read()
row=lambda a:',\n'.join(json.dumps(x,ensure_ascii=False) for x in a)
h=f'''<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8"><title>Bien dit !</title>
<meta name="claude:search" content="Jeu de logopédie en français pour travailler l'articulation avec des enfants. On choisit un phonème, sa position et le niveau mots ou phrases, puis on valide chaque image avec un point vert ou rouge. Schémas animés des lèvres et de la langue. Style iOS. Aussi : orthophonie, prononciation, cartes de dénomination.">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Bien dit !">
<style>
{R('style.css')}</style></head><body><div id="app"></div><dialog id="feuille" aria-label="Panneau"></dialog>
<script>
{{
/* ===== DONNÉES =====
 Mot : [texte, API, découpage "lettres:sons", image]. Image : un emoji, "n:8" (chiffre) ou "#nom" (dessin de ART).
 Le phonème, la position et les lettres à colorer se déduisent du découpage. Exemple : "ch:ʃ a:a t:" (t muet), "oi:w+a" (deux sons). */
const MOTS=[
{row(m)}
];
/* Phrase : [texte, mots découpés séparés par "|", scène]. "~" marque un petit mot (le, une...) qui ne compte pas, "_" un espace ou un signe. */
const PHRASES=[
{row(p)}
];
{R('infos.js')}
{R('art.js')}
{R('bouche.js')}
{R('app.js')}
}}
</script></body></html>'''
open('../bien-dit.html','w').write(h);print(len(h)//1024,'Ko')
