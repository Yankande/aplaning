export const newsletterTemplate = {
    subject: 'Bienvenue à la newsletter PLANNING+',
    html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="text-align: center; margin-bottom: 30px;">
                <h1 style="color: #2563eb;">PLANNING+</h1>
            </div>
            
            <p style="font-size: 16px; line-height: 1.5; color: #374151;">
                Merci de vous être inscrit à notre newsletter !
            </p>
            
            <p style="font-size: 16px; line-height: 1.5; color: #374151;">
                Vous recevrez bientôt nos actualités et les dernières mises à jour concernant PLANNING+.
            </p>
            
            <div style="margin: 30px 0; padding: 20px; background-color: #f3f4f6; border-radius: 8px;">
                <h3 style="color: #1f2937; margin-bottom: 15px;">Ce qui vous attend :</h3>
                <ul style="color: #4b5563; line-height: 1.6;">
                    <li>Les nouveautés de PLANNING+</li>
                    <li>Des conseils pour optimiser votre gestion de rendez-vous</li>
                    <li>Des offres exclusives</li>
                    <li>Et bien plus encore !</li>
                </ul>
            </div>
            
            <p style="font-size: 14px; color: #6b7280; margin-top: 30px;">
                Si vous souhaitez vous désabonner, cliquez sur ce lien : 
                <a href="{{unsubscribeLink}}" style="color: #2563eb;">Me désabonner</a>
            </p>
            
            <div style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #e5e7eb; text-align: center; color: #9ca3af;">
                <p style="font-size: 12px;">
                    © 2025 PLANNING+. Tous droits réservés.
                </p>
            </div>
        </div>
    `,
    text: `
        Bienvenue à la newsletter PLANNING+ !
        
        Merci de vous être inscrit à notre newsletter !
        
        Vous recevrez bientôt nos actualités et les dernières mises à jour concernant PLANNING+.
        
        Ce qui vous attend :
        - Les nouveautés de PLANNING+
        - Des conseils pour optimiser votre gestion de rendez-vous
        - Des offres exclusives
        - Et bien plus encore !
        
        Pour vous désabonner : {{unsubscribeLink}}
        
        © 2025 PLANNING+. Tous droits réservés.
    `
};
