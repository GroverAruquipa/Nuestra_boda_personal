/**
 * Mariage Laura & Grover · RSVP
 * Creates two Google Forms in your Drive and one Google Sheet that collects both:
 *   1. Cérémonie et réception
 *   2. Cérémonie seulement
 * How to use: script.google.com > New project > paste this file > Save > Run "creerFormulaires".
 * Google asks once for permission (your own account). The links appear in the log
 * and in the "Liens" tab of the new Sheet.
 */

function creerFormulaires() {
  const ss = SpreadsheetApp.create('RSVP · Mariage Laura & Grover');
  const full = construire_(true);
  const cer = construire_(false);
  full.setDestination(FormApp.DestinationType.SPREADSHEET, ss.getId());
  cer.setDestination(FormApp.DestinationType.SPREADSHEET, ss.getId());

  const liens = ss.insertSheet('Liens', 0);
  liens.getRange(1, 1, 4, 3).setValues([
    ['Formulaire', 'Lien à partager (pour le site)', 'Lien pour modifier'],
    ['Cérémonie et réception', full.getPublishedUrl(), full.getEditUrl()],
    ['Cérémonie seulement', cer.getPublishedUrl(), cer.getEditUrl()],
    ['Feuille des réponses', ss.getUrl(), '']
  ]);
  liens.getRange(1, 1, 1, 3).setFontWeight('bold');
  liens.autoResizeColumns(1, 3);
  const def = ss.getSheetByName('Sheet1') || ss.getSheetByName('Feuille 1') || ss.getSheetByName('Hoja 1');
  if (def && ss.getSheets().length > 1) ss.deleteSheet(def);

  Logger.log('Cérémonie et réception : ' + full.getPublishedUrl());
  Logger.log('Cérémonie seulement : ' + cer.getPublishedUrl());
  Logger.log('Réponses : ' + ss.getUrl());
}

function construire_(avecReception) {
  const titre = avecReception
    ? 'RSVP · Mariage de Laura & Grover · 5 juin 2027'
    : 'RSVP · Cérémonie de Laura & Grover · 5 juin 2027';
  const f = FormApp.create(titre);
  f.setDescription(
    'Après 16 370 km et un oui, nous avons la joie de vous inviter à notre mariage.\n' +
    'Después de 16.370 km y un sí, tenemos la alegría de invitarte a nuestra boda.\n' +
    'After 16,370 km and one yes, we joyfully invite you to our wedding.\n\n' +
    'Merci de répondre avant le 24 avril 2027 · Responde antes del 24 de abril de 2027 · Please reply by April 24, 2027\n' +
    'Deux minutes · Dos minutos · Two minutes'
  );
  f.setConfirmationMessage(
    'Merci ! Nous avons bien reçu votre réponse.\n¡Gracias! Recibimos tu respuesta.\nThank you! We received your reply.\n\nAvec amour · Con cariño · With love, Laura & Grover'
  );
  f.setAllowResponseEdits(true);
  f.setProgressBar(true);
  f.setCollectEmail(false);

  // Page 1 · presence
  f.addParagraphTextItem()
    .setTitle('Nom de chaque personne qui vient · Nombre de cada persona que viene · Name of each person coming')
    .setHelpText('Un nom par ligne, enfants compris · Un nombre por línea, con los niños · One name per line, kids included')
    .setRequired(true);
  const presence = f.addMultipleChoiceItem()
    .setTitle('Serez-vous là ? · ¿Vendrás? · Will you come?')
    .setRequired(true);
  f.addTextItem()
    .setTitle('Nombre total de personnes · Número total de personas · Total number of people')
    .setValidation(FormApp.createTextValidation().requireNumberBetween(0, 15).setHelpText('0 à 15').build())
    .setRequired(true);
  f.addTextItem()
    .setTitle('Courriel ou WhatsApp · Correo o WhatsApp · Email or WhatsApp')
    .setHelpText('Pour les nouvelles et le lien du direct · Para avisos y el enlace en vivo · For updates and the livestream link')
    .setRequired(true);

  // Page 2 · needs
  const p2 = f.addPageBreakItem().setTitle(avecReception
    ? 'Repas et besoins · Comida y necesidades · Meal and needs'
    : 'Besoins · Necesidades · Needs');
  if (avecReception) {
    f.addCheckboxItem()
      .setTitle('Allergies · Alergias · Allergies')
      .setChoiceValues([
        'Aucune · Ninguna · None',
        'Arachides · Maní · Peanuts',
        'Noix · Frutos secos · Tree nuts',
        'Fruits de mer · Mariscos · Shellfish',
        'Poisson · Pescado · Fish',
        'Gluten (cœliaque) · Gluten (celiaquía) · Gluten (celiac)',
        'Produits laitiers · Lácteos · Dairy',
        'Œufs · Huevo · Eggs',
        'Sésame · Sésamo · Sesame'
      ])
      .showOtherOption(true);
    f.addMultipleChoiceItem()
      .setTitle('Une allergie est-elle grave (EpiPen) ? · ¿Alguna alergia es grave (EpiPen)? · Is any allergy severe (EpiPen)?')
      .setChoiceValues(['Non · No · No', 'Oui · Sí · Yes']);
    f.addCheckboxItem()
      .setTitle('Régime · Dieta · Diet')
      .setChoiceValues([
        'Aucun · Ninguna · None',
        'Végétarien · Vegetariana · Vegetarian',
        'Végane · Vegana · Vegan',
        'Sans porc · Sin cerdo · No pork',
        'Halal',
        'Casher · Kosher'
      ])
      .showOtherOption(true);
    f.addMultipleChoiceItem()
      .setTitle('Buvez-vous de l\'alcool ? · ¿Tomas alcohol? · Do you drink alcohol?')
      .setChoiceValues(['Oui · Sí · Yes', 'Non · No · No', 'Un peu · Un poco · A little']);
  }
  f.addParagraphTextItem()
    .setTitle('Enfants : âge de chaque enfant, chaise haute ? · Niños: edad de cada uno, ¿silla alta? · Kids: age of each child, high chair?');
  f.addMultipleChoiceItem()
    .setTitle('Aimeriez-vous un coin enfants avec gardienne ? · ¿Te serviría un rincón de niños con cuidadora? · Would a kids\' corner with a sitter help?')
    .setChoiceValues(['Oui · Sí · Yes', 'Non · No · No', 'Peut-être · Tal vez · Maybe']);
  f.addParagraphTextItem()
    .setTitle('Accessibilité (fauteuil roulant, escaliers, audition…) · Accesibilidad (silla de ruedas, escaleras, audición…) · Accessibility (wheelchair, stairs, hearing…)');
  f.addCheckboxItem()
    .setTitle('Langue préférée · Idioma preferido · Preferred language')
    .setChoiceValues(['Français', 'Español', 'English']);
  f.addMultipleChoiceItem()
    .setTitle('Transport · Transporte · Transportation')
    .setChoiceValues([
      'J\'ai une voiture · Tengo auto · I have a car',
      'Je peux covoiturer d\'autres invités · Puedo llevar a otros · I can give others a ride',
      'J\'ai besoin d\'un transport · Necesito transporte · I need a ride'
    ]);
  f.addTextItem()
    .setTitle('Où logerez-vous ? · ¿Dónde te alojarás? · Where will you stay?');
  const abroad = f.addMultipleChoiceItem()
    .setTitle('Venez-vous de l\'extérieur du Canada ? · ¿Vienes desde fuera de Canadá? · Are you coming from outside Canada?')
    .setRequired(true);

  // Page 3 · from abroad
  const p3 = f.addPageBreakItem().setTitle('De l\'étranger · Desde el extranjero · From abroad');
  f.addDateItem().setTitle('Date d\'arrivée · Fecha de llegada · Arrival date');
  f.addMultipleChoiceItem()
    .setTitle('Avez-vous besoin d\'une lettre d\'invitation pour le visa ? · ¿Necesitas carta de invitación para la visa? · Do you need an invitation letter for a visa?')
    .setChoiceValues(['Oui · Sí · Yes', 'Non · No · No']);
  f.addMultipleChoiceItem()
    .setTitle('Voulez-vous des suggestions d\'hébergement ? · ¿Quieres sugerencias de alojamiento? · Would you like lodging suggestions?')
    .setChoiceValues(['Oui · Sí · Yes', 'Non · No · No']);

  // Page 4 · for fun
  const p4 = f.addPageBreakItem().setTitle('Pour le plaisir · Para divertirnos · Just for fun');
  if (avecReception) {
    f.addMultipleChoiceItem()
      .setTitle('Brunch le dimanche 6 juin ? · ¿Brunch el domingo 6 de junio? · Brunch on Sunday, June 6?')
      .setChoiceValues(['Oui · Sí · Yes', 'Non · No · No', 'Peut-être · Tal vez · Maybe']);
  }
  f.addMultipleChoiceItem()
    .setTitle('Porterez-vous un vêtement traditionnel de votre pays ? · ¿Usarás ropa tradicional de tu país? · Will you wear traditional clothing from your country?')
    .setChoiceValues(['Oui · Sí · Yes', 'Peut-être · Tal vez · Maybe', 'Non · No · No']);
  f.addMultipleChoiceItem()
    .setTitle('Comment nous connaissez-vous ? · ¿Cómo nos conoces? · How do you know us?')
    .setChoiceValues(['Côté Laura · Lado de Laura · Laura\'s side', 'Côté Grover · Lado de Grover · Grover\'s side', 'Les deux · Los dos · Both'])
    .showOtherOption(true);
  f.addMultipleChoiceItem()
    .setTitle('Pouvons-nous publier des photos où vous (ou vos enfants) apparaissez ? · ¿Podemos publicar fotos donde aparezcas tú o tus hijos? · May we post photos showing you or your kids?')
    .setChoiceValues(['Oui · Sí · Yes', 'Non · No · No']);
  if (avecReception) {
    f.addTextItem().setTitle('Une chanson qui vous fait danser · Una canción que te hace bailar · A song that gets you dancing');
  }
  f.addTextItem().setTitle('Écrivez « félicitations » dans votre langue · Escribe «felicidades» en tu idioma · Write "congratulations" in your language');
  f.addParagraphTextItem().setTitle('Un vœu pour notre première année (nous l\'ouvrirons à notre premier anniversaire) · Un deseo para nuestro primer año (lo abriremos en nuestro primer aniversario) · A wish for our first year (we\'ll open it on our first anniversary)');
  f.addMultipleChoiceItem()
    .setTitle('Qui pleurera en premier ? · ¿Quién llorará primero? · Who will cry first?')
    .setChoiceValues(['Laura', 'Grover', 'Les deux · Los dos · Both']);
  f.addCheckboxItem()
    .setTitle('Voulez-vous aider ce jour-là ? · ¿Quieres ayudar ese día? · Would you like to help on the day?')
    .setChoiceValues(['Montage · Montaje · Setup', 'Musique · Música · Music', 'Une lecture · Una lectura · A reading', 'Accueil des invités · Recibir a los invitados · Welcoming guests']);
  f.addParagraphTextItem().setTitle('Un message pour nous · Un mensaje para nosotros · A message for us');

  // Page 5 · only for guests who cannot come
  const p5 = f.addPageBreakItem().setTitle('Vous nous manquerez · Te extrañaremos · We will miss you')
    .setHelpText('Vous pourrez suivre la cérémonie en direct : le lien sera sur notre site et envoyé par courriel ou WhatsApp. · Podrás ver la ceremonia en vivo: el enlace estará en nuestra página. · You can watch the ceremony live: the link will be on our website.');
  p5.setGoToPage(FormApp.PageNavigationType.SUBMIT); // page 4 ends the form for guests who come
  f.addParagraphTextItem().setTitle('Un message pour nous · Un mensaje para nosotros · A message for us');

  // Navigation
  const choices = avecReception
    ? [presence.createChoice('Oui, cérémonie et réception · Sí, ceremonia y recepción · Yes, ceremony and reception', p2),
       presence.createChoice('Seulement la cérémonie · Solo la ceremonia · Ceremony only', p2),
       presence.createChoice('Non, nous ne pourrons pas · No podremos · Sorry, we can\'t', p5)]
    : [presence.createChoice('Oui · Sí · Yes', p2),
       presence.createChoice('Non, nous ne pourrons pas · No podremos · Sorry, we can\'t', p5)];
  presence.setChoices(choices);
  abroad.setChoices([
    abroad.createChoice('Oui · Sí · Yes', p3),
    abroad.createChoice('Non · No · No', p4)
  ]);
  return f;
}
