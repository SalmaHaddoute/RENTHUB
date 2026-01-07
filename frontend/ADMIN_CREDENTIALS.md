# RentHub - Credentials Admin

## Connexion Admin

**Email:** `admin@renthub.com`  
**Mot de passe:** `admin123`

## Système de Réservation

### Workflow
1. **Locataire** fait une demande de réservation
2. **Admin** valide ou rejette la demande
3. Si **approuvée**, le locataire peut voir le numéro de téléphone du propriétaire
4. Paiement en **espèces** lors de la récupération

### Statuts des réservations
- `pending` - En attente de validation admin
- `approved` - Approuvée (téléphone visible)
- `rejected` - Rejetée
- `completed` - Terminée
- `cancelled` - Annulée

## Rôles

- **Admin**: Gère les réservations et valide les demandes
- **Locataire**: Parcourt, réserve, voit téléphone si approuvé
- **Loueur**: Publie annonces, voit demandes de réservation

