# ModeleFrontLucy

## instructions
- **Il est vraiment recommandé de mettre votre code dans un dossier dedié (module separé), avec ses pages, models,components et services pour une raison de maintenabilité et de faciliter le deboggage** 
- Mettre en majuscule les variables d'environnements
- Cree votre module dans le dossier `/modules` avec ses propres routing, (voir exemple du module general)
- ajouter le route menant vers votre module dans `app-routing.module.ts`
- Ajouter `canActivate: [AppGuard]` dans `app-routing.module.ts`  pour votre module pour la gestion de token venant du portail de Lucy
- decommenter  le ligne `{provide: HTTP_INTERCEPTORS,useClass: ApiInterceptor,multi: true}` dans `app.module.ts` pour utiliser l'interceptor(envoi de token dans le back-end pour voir si c'est expiré,...)
- vour pouver trouver les models de formulaires,inputs,bouttons,... et une modele de page vide dans `/modules/general/pages`
- vour pouver ajouter les menus du sidebar dans le tableau `ROUTES` dans `/modules/general/components/sidebar/sidebar.components.ts`
- Pour test en local, ne pas activer l'interceptor et l'app AppGuard

## installation

```
git clone 
cd existing_repo
git remote rename origin old-origin
git remote add origin git@192.168.7.71:manohisoa_r/tresorerie-front.git
git push -u origin --all
git push -u origin --tags
```
