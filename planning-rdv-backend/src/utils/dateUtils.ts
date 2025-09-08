// Utilitaires pour la gestion des dates et créneaux

export class DateUtils {
  
  /**
   * Formater une date en français
   */
  static formaterDate(date: Date, options?: Intl.DateTimeFormatOptions): string {
    const defaultOptions: Intl.DateTimeFormatOptions = {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    };

    return date.toLocaleDateString('fr-FR', options || defaultOptions);
  }

  /**
   * Formater une heure
   */
  static formaterHeure(date: Date): string {
    return date.toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  /**
   * Obtenir le début et la fin d'une journée
   */
  static getBornesJournee(date: Date): { debut: Date; fin: Date } {
    const debut = new Date(date);
    debut.setHours(0, 0, 0, 0);

    const fin = new Date(date);
    fin.setHours(23, 59, 59, 999);

    return { debut, fin };
  }

  /**
   * Vérifier si une date est un jour ouvré (lundi à vendredi)
   */
  static estJourOuvre(date: Date): boolean {
    const jour = date.getDay();
    return jour >= 1 && jour <= 5; // 1 = lundi, 5 = vendredi
  }

  /**
   * Obtenir les jours ouvrés dans une période
   */
  static getJoursOuvres(dateDebut: Date, dateFin: Date): Date[] {
    const jours: Date[] = [];
    const date = new Date(dateDebut);

    while (date <= dateFin) {
      if (this.estJourOuvre(date)) {
        jours.push(new Date(date));
      }
      date.setDate(date.getDate() + 1);
    }

    return jours;
  }

  /**
   * Ajouter des jours ouvrés à une date
   */
  static ajouterJoursOuvres(date: Date, nombreJours: number): Date {
    const resultat = new Date(date);
    let joursAjoutes = 0;

    while (joursAjoutes < nombreJours) {
      resultat.setDate(resultat.getDate() + 1);
      if (this.estJourOuvre(resultat)) {
        joursAjoutes++;
      }
    }

    return resultat;
  }

  /**
   * Vérifier si deux créneaux se chevauchent
   */
  static creneauxSeChevachent(
    debut1: Date,
    fin1: Date,
    debut2: Date,
    fin2: Date
  ): boolean {
    return debut1 < fin2 && debut2 < fin1;
  }

  /**
   * Arrondir une date au quart d'heure le plus proche
   */
  static arrondirAuQuartHeure(date: Date): Date {
    const resultat = new Date(date);
    const minutes = resultat.getMinutes();
    const minutesArrondies = Math.round(minutes / 15) * 15;
    
    resultat.setMinutes(minutesArrondies, 0, 0);
    
    // Si on dépasse 60 minutes, passer à l'heure suivante
    if (minutesArrondies >= 60) {
      resultat.setHours(resultat.getHours() + 1);
      resultat.setMinutes(0);
    }
    
    return resultat;
  }
}

export class CreneauUtils {
  
  /**
   * Horaires d'ouverture par défaut
   */
  static readonly HORAIRES_DEFAUT = {
    ouverture: { heure: 8, minute: 0 },
    fermeture: { heure: 18, minute: 0 },
    pauseDebut: { heure: 12, minute: 0 },
    pauseFin: { heure: 14, minute: 0 }
  };

  /**
   * Générer tous les créneaux possibles pour une journée
   */
  static genererCreneauxJournee(
    date: Date,
    dureeRdv: number,
    intervalleMinutes: number = 15
  ): Date[] {
    const creneaux: Date[] = [];
    
    if (!DateUtils.estJourOuvre(date)) {
      return creneaux;
    }

    const { ouverture, fermeture, pauseDebut, pauseFin } = this.HORAIRES_DEFAUT;

    // Matin : ouverture -> pause déjeuner
    const debutMatin = new Date(date);
    debutMatin.setHours(ouverture.heure, ouverture.minute, 0, 0);
    
    const finMatin = new Date(date);
    finMatin.setHours(pauseDebut.heure, pauseDebut.minute, 0, 0);

    this.ajouterCreneauxPeriode(creneaux, debutMatin, finMatin, dureeRdv, intervalleMinutes);

    // Après-midi : fin pause -> fermeture
    const debutApresMidi = new Date(date);
    debutApresMidi.setHours(pauseFin.heure, pauseFin.minute, 0, 0);
    
    const finApresMidi = new Date(date);
    finApresMidi.setHours(fermeture.heure, fermeture.minute, 0, 0);

    this.ajouterCreneauxPeriode(creneaux, debutApresMidi, finApresMidi, dureeRdv, intervalleMinutes);

    return creneaux;
  }

  /**
   * Ajouter des créneaux pour une période donnée
   */
  private static ajouterCreneauxPeriode(
    creneaux: Date[],
    debut: Date,
    fin: Date,
    dureeRdv: number,
    intervalleMinutes: number
  ): void {
    const creneauActuel = new Date(debut);

    while (creneauActuel < fin) {
      const finCreneau = new Date(creneauActuel.getTime() + dureeRdv * 60000);
      
      // Vérifier que le RDV se termine avant la fin de la période
      if (finCreneau <= fin) {
        creneaux.push(new Date(creneauActuel));
      }
      
      // Passer au créneau suivant
      creneauActuel.setMinutes(creneauActuel.getMinutes() + intervalleMinutes);
    }
  }

  /**
   * Filtrer les créneaux disponibles en excluant les RDV existants
   */
  static filtrerCreneauxDisponibles(
    tousLesCreneaux: Date[],
    rdvExistants: Array<{ dateHeure: Date; duree: number }>,
    dureeNouveauRdv: number
  ): Date[] {
    return tousLesCreneaux.filter(creneau => {
      const finNouveauRdv = new Date(creneau.getTime() + dureeNouveauRdv * 60000);

      // Vérifier qu'il n'y a pas de conflit avec les RDV existants
      return !rdvExistants.some(rdv => {
        const finRdvExistant = new Date(rdv.dateHeure.getTime() + rdv.duree * 60000);
        
        return DateUtils.creneauxSeChevachent(
          creneau,
          finNouveauRdv,
          rdv.dateHeure,
          finRdvExistant
        );
      });
    });
  }

  /**
   * Obtenir les créneaux disponibles pour une semaine
   */
  static getCreneauxSemaine(
    dateDebut: Date,
    dureeRdv: number,
    rdvExistants: Array<{ dateHeure: Date; duree: number }> = []
  ): { [key: string]: Date[] } {
    const creneauxParJour: { [key: string]: Date[] } = {};
    
    for (let i = 0; i < 7; i++) {
      const date = new Date(dateDebut);
      date.setDate(date.getDate() + i);
      
      const dateKey = date.toISOString().split('T')[0]; // YYYY-MM-DD
      
      const tousCreneaux = this.genererCreneauxJournee(date, dureeRdv);
      const rdvDuJour = rdvExistants.filter(rdv => {
        const rdvDate = rdv.dateHeure.toISOString().split('T')[0];
        return rdvDate === dateKey;
      });
      
      creneauxParJour[dateKey] = this.filtrerCreneauxDisponibles(
        tousCreneaux,
        rdvDuJour,
        dureeRdv
      );
    }
    
    return creneauxParJour;
  }

  /**
   * Obtenir le prochain créneau disponible
   */
  static getProchainCreneauDisponible(
    dureeRdv: number,
    rdvExistants: Array<{ dateHeure: Date; duree: number }> = [],
    dateMinimum: Date = new Date()
  ): Date | null {
    const dateRecherche = new Date(dateMinimum);
    const maxJoursRecherche = 30; // Chercher sur 30 jours maximum
    
    for (let i = 0; i < maxJoursRecherche; i++) {
      const creneauxJour = this.genererCreneauxJournee(dateRecherche, dureeRdv);
      const rdvDuJour = rdvExistants.filter(rdv => {
        const rdvDate = rdv.dateHeure.toISOString().split('T')[0];
        const rechercheDate = dateRecherche.toISOString().split('T')[0];
        return rdvDate === rechercheDate;
      });
      
      const creneauxLibres = this.filtrerCreneauxDisponibles(
        creneauxJour,
        rdvDuJour,
        dureeRdv
      );
      
      // Filtrer les créneaux qui sont dans le futur
      const creneauxFuturs = creneauxLibres.filter(creneau => creneau > dateMinimum);
      
      if (creneauxFuturs.length > 0) {
        return creneauxFuturs[0]; // Retourner le premier créneau libre
      }
      
      // Passer au jour suivant
      dateRecherche.setDate(dateRecherche.getDate() + 1);
    }
    
    return null; // Aucun créneau trouvé dans les 30 jours
  }

  /**
   * Calculer la durée entre deux créneaux
   */
  static calculerDuree(debut: Date, fin: Date): number {
    return Math.round((fin.getTime() - debut.getTime()) / 60000); // en minutes
  }

  /**
   * Vérifier si un créneau est dans les heures d'ouverture
   */
  static estDansHorairesOuverture(creneau: Date, dureeRdv: number): boolean {
    const finRdv = new Date(creneau.getTime() + dureeRdv * 60000);
    const { ouverture, fermeture, pauseDebut, pauseFin } = this.HORAIRES_DEFAUT;
    
    const heureDebut = creneau.getHours() + creneau.getMinutes() / 60;
    const heureFin = finRdv.getHours() + finRdv.getMinutes() / 60;
    
    const ouvertureDecimal = ouverture.heure + ouverture.minute / 60;
    const fermetureDecimal = fermeture.heure + fermeture.minute / 60;
    const pauseDebutDecimal = pauseDebut.heure + pauseDebut.minute / 60;
    const pauseFinDecimal = pauseFin.heure + pauseFin.minute / 60;
    
    // Vérifier que le RDV est entièrement dans les heures d'ouverture
    const dansHorairesMatin = heureDebut >= ouvertureDecimal && heureFin <= pauseDebutDecimal;
    const dansHorairesApresMidi = heureDebut >= pauseFinDecimal && heureFin <= fermetureDecimal;
    
    return dansHorairesMatin || dansHorairesApresMidi;
  }
}
