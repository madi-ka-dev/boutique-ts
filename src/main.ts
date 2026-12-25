import {
    ajouterAuPanier,
    retirerDuPanier,
    quantiteDans,
    changerQuantite,
    nombreArticles,
    totalPanier
    
} from "./panier";
import "./style.css";
console.log("La boutique démarre")


import { catalogue } from "./catalogue";
import { formatPrix } from "./outils";

import type { Produit, LignePanier } from "./types";

function trouver<T extends HTMLElement>(selecteur: string): T {

    const element = document.querySelector<T>(selecteur);

    if (!element) {
        throw new Error(`Élément ${selecteur} introuvable : vérifiez index.html`);
    }

    return element;
}

const zoneCatalogue = trouver<HTMLDivElement>("#catalogue");

const listePanier = trouver<HTMLUListElement>("#lignes-panier");

const zoneTotal = trouver<HTMLElement>("#total");

const compteur = trouver<HTMLSpanElement>("#compteur");

const champRecherche = trouver<HTMLInputElement>("#recherche");

const filtreCategorie = trouver<HTMLSelectElement>("#filtre-categorie");
const messagePanierVide =
    trouver<HTMLParagraphElement>("#panier-vide");

const boutonVider =

    trouver<HTMLButtonElement>("#vider-panier");
const CLE_PANIER = "boutique-panier";

function chargerPanier(): LignePanier[] {
  try {
    const texte = localStorage.getItem(CLE_PANIER);
    if (!texte) return [];
    const lignes = JSON.parse(texte) as { id: number; quantite: number }[];
    return lignes.flatMap((ligne) => {
      const produit = produits.find((p) => p.id === ligne.id);
      if (!produit) return [];
      return [{ produit, quantite: Math.min(ligne.quantite, produit.stock) }];
    });
  } catch {
    return [];
  }
}

function sauvegarderPanier(): void {
  const lignes = panier.map((ligne) => ({
    id: ligne.produit.id,
    quantite: ligne.quantite
  }));
  localStorage.setItem(CLE_PANIER, JSON.stringify(lignes));
}

let panier: LignePanier[] = chargerPanier();
function creerCarte(produit: Produit): HTMLElement {

    const article = document.createElement("article");
    article.className = "carte";

    const titre = document.createElement("h3");
    titre.textContent = produit.nom;

    const prix = document.createElement("p");
    prix.className = "prix";
    prix.textContent = formatPrix(produit.prix);

    const bouton = document.createElement("button");
    bouton.type = "button";

    if (produit.stock === 0) {
        bouton.textContent = "Épuisé";
        bouton.disabled = true;
    } else {
        bouton.textContent = "Ajouter au panier";
    }

    
    bouton.addEventListener("click", () => {
      panier = ajouterAuPanier(panier,produit);
      afficherPanier();
      afficherCatalogue();
      
    });
        const reste = produit.stock - quantiteDans(panier, produit.id);
    const ligneStock = document.createElement("p");
    if (produit.stock === 0) {
      ligneStock.textContent = "Rupture de stock";
    } else if (reste === 0) {
      ligneStock.textContent = "Tout le stock est dans votre panier";
    } else if (reste <= 3) {
      ligneStock.textContent = `Plus que ${reste} disponible(s)`;
    } else {
      ligneStock.textContent = `En stock : ${reste}`;
    }
    if (produit.stock === 0) {
  bouton.textContent = "Épuisé";
  bouton.disabled = true;
} else if (reste === 0) {
  bouton.textContent = "Stock atteint";
  bouton.disabled = true;
}
    article.append(titre, prix, ligneStock, bouton);

    return article;
}

function afficherCatalogue(): void {
    

    const produits = produitsAffiches();

    if (produits.length === 0) {

        zoneCatalogue.textContent =
            "Aucun produit ne correspond à votre recherche.";

        return;

    }

    zoneCatalogue.replaceChildren(
        ...produits.map(creerCarte)
    );

}

afficherCatalogue();


function creerLignePanier(ligne: LignePanier): HTMLLIElement {

    const li = document.createElement("li");

    li.textContent =
        `${ligne.quantite} x ${ligne.produit.nom} : ${formatPrix(ligne.produit.prix * ligne.quantite)} `;
const boutonMoins = document.createElement("button");
boutonMoins.textContent = "-";
boutonMoins.addEventListener("click", () => {
  panier = changerQuantite(panier, ligne.produit.id, -1);
  afficherPanier();
  afficherCatalogue();
});

const boutonPlus = document.createElement("button");
boutonPlus.textContent = "+";
boutonPlus.disabled = ligne.quantite >= ligne.produit.stock;
boutonPlus.addEventListener("click", () => {
  panier = changerQuantite(panier, ligne.produit.id, 1);
  afficherPanier();
  afficherCatalogue();
});

    const bouton = document.createElement("button");
    
    bouton.textContent = "Retirer";

    bouton.addEventListener("click", () => {

        panier = retirerDuPanier(panier, ligne.produit.id);

        afficherPanier();

    });

    li.append(boutonMoins, boutonPlus,bouton);

    return li;
}

function afficherPanier(): void {
      sauvegarderPanier();
        const boutonWhatsApp = document.querySelector<HTMLButtonElement>("#commander-whatsapp");
  if (boutonWhatsApp) boutonWhatsApp.disabled = panier.length === 0;
  messagePanierVide.hidden = panier.length !== 0;

boutonVider.disabled = panier.length === 0;

    listePanier.replaceChildren(
        ...panier.map(creerLignePanier)
    );

    zoneTotal.textContent = formatPrix(totalPanier(panier));

    compteur.textContent = String(nombreArticles(panier));

}
afficherPanier();
function produitsAffiches(): Produit[] {

    const recherche = champRecherche.value.trim().toLowerCase();

    const categorie = filtreCategorie.value;

    return catalogue.filter(produit => {

        const correspondCategorie =
            categorie === "toutes" ||
            produit.categorie === categorie;

        const correspondRecherche =
            produit.nom.toLowerCase().includes(recherche);

        return correspondCategorie && correspondRecherche;

    });

}
champRecherche.addEventListener("input", afficherCatalogue);

filtreCategorie.addEventListener("change", afficherCatalogue);
boutonVider.addEventListener("click", () => {

    const confirmation = confirm(
        "Voulez-vous vraiment vider votre panier ?"
    );

    if (confirmation) {

        panier = [];

        afficherPanier();

        afficherCatalogue();

    }

});
const boutonWhatsApp = document.querySelector<HTMLButtonElement>("#commander-whatsapp")!;

boutonWhatsApp.addEventListener("click", () => {
  if (panier.length === 0) return;

  const lignes = panier.map((ligne) =>
    `- ${ligne.quantite} x ${ligne.produit.nom} : ${ligne.produit.prix * ligne.quantite} F CFA`
  );

  const total = panier.reduce((somme, ligne) => somme + ligne.produit.prix * ligne.quantite, 0);

  const message = [
    "Bonjour, je veux commander :",
    ...lignes,
    `Total : ${total} F CFA`
  ].join("\n");

  const numero = "221770000000";
  window.open(`https://wa.me/${numero}?text=${encodeURIComponent(message)}`, "_blank");
});


