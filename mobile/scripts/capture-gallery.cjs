/* global __dirname */
/* Captures authentiques, navigation sans mutations métier. Démarrer l'API et Expo au préalable. */
const { chromium, expect } = require('@playwright/test');
const fs = require('node:fs');
const path = require('node:path');
const base = process.env.MUNDIABUS_WEB_URL || 'http://localhost:8082';
const dest = path.resolve(__dirname, '../../tmp/captures-gallery');
fs.mkdirSync(dest, { recursive: true });
const button = (page, name) => page.getByRole('button', { name, exact: true }).first();
const txt = (page, value) => page.getByText(value, { exact: true }).filter({ visible: true }).first();
async function capture(page, name, evidence, fullPage = true) {
  if (evidence) await expect(evidence).toBeVisible({ timeout: 20000 });
  await page.waitForTimeout(350);
  await page.screenshot({ path: path.join(dest, name + '.png'), fullPage });
  console.log('CAPTURE', name, page.url());
}
async function login(page, admin = false) {
  await page.goto(base + '/login');
  if (admin) await button(page,'Administration').click();
  const email = admin ? 'admin@transport.demo.ma' : 'sara.bennani@mundiapolis.ma';
  await expect(page.getByLabel('Adresse e-mail universitaire', {exact:true})).toHaveValue(email);
  await capture(page, admin?'admin-login':'student-login', page.getByLabel('Adresse e-mail universitaire', {exact:true}));
  await button(page,'Remplir le compte démo').click();
  await button(page,'Se connecter').click();
  await expect(page).toHaveURL(admin?/\/admin$/:/\/student$/);
}
async function main(){
  const browser = await chromium.launch({ channel: process.platform === 'win32' ? 'msedge' : undefined, headless: true });
  const student = await browser.newPage({ viewport:{width:390,height:844} });
  await login(student);
  await capture(student,'student-home',txt(student,'Bonjour Sara.'));
  await button(student,'Horaires').click();
  await expect(student).toHaveURL(/\/student\/schedules/);
  await student.waitForTimeout(450);
  await button(student,'Lun').click();
  await capture(student,'student-schedules',txt(student,'07:40'));
  await button(student,'Profil').click(); await expect(student).toHaveURL(/\/student\/profile$/); await student.waitForTimeout(500);
  await capture(student,'student-profile',txt(student,'sara.bennani@mundiapolis.ma'));
  await button(student,'Mes notifications').click(); await expect(student).toHaveURL(/\/student\/notifications$/); await student.waitForTimeout(500);
  await capture(student,'student-notifications',txt(student,'Bienvenue à bord'));
  await button(student,'Profil').click(); await expect(student).toHaveURL(/\/student\/profile$/); await student.waitForTimeout(500);
  await button(student,'Mes réclamations').click(); await expect(student).toHaveURL(/\/student\/complaints$/); await student.waitForTimeout(500);
  await capture(student,'student-complaints',txt(student,'Retard au départ'));
  await button(student,'Nouvelle réclamation').click(); await expect(student).toHaveURL(/\/student\/complaints\/new/); await student.waitForTimeout(500);
  await expect(student.getByLabel('Objet',{exact:true})).toBeVisible();
  await student.getByLabel('Objet',{exact:true}).fill('Exemple : retard du bus');
  await student.getByLabel('Description',{exact:true}).fill('Exemple de saisie pour illustrer le formulaire. Non envoyé.');
  await capture(student,'student-complaint-form',student.getByLabel('Description',{exact:true}));
  await button(student,'Envoyer la réclamation').scrollIntoViewIfNeeded();
  await capture(student,'student-complaint-submit',button(student,'Envoyer la réclamation'));
  await student.close();

  const admin = await browser.newPage({ viewport:{width:390,height:844} });
  await login(admin,true);
  await capture(admin,'admin-dashboard',txt(admin,'Lignes actives'));
  const sections = [
    ['Lignes','admin-lines','L01 · Les Orangers'],
    ['Arrêts','admin-stops','Les Orangers'],
    ['Horaires','admin-schedules','L01 · 07:40 → 08:15'],
    ['Bus','admin-buses','MB-01'],
    ['Réclamations','admin-complaints','REC-024 · Retard au départ'],
    ['Annonces','admin-announcements','Bienvenue à bord'],
    ['Étudiants','admin-students','Sara Bennani']
  ];
  for (const [label,name,proof] of sections) {
    await button(admin,'Accueil').click(); await expect(admin).toHaveURL(/\/admin$/); await admin.waitForTimeout(500);
    await expect(txt(admin,'Lignes actives')).toBeVisible();
    await button(admin,label).click(); await expect(admin).toHaveURL(/\/admin\/(lines|stops|schedules|buses|complaints|announcements|students)$/); await admin.waitForTimeout(500);
    await capture(admin,name,txt(admin,proof));
    if(name==='admin-lines'){
      await button(admin,'Créer une ligne').click();
      await capture(admin,'admin-line-form',admin.getByLabel('Code de la ligne',{exact:true}));
    } else if(name==='admin-complaints'){
      await txt(admin,proof).click(); await expect(admin).toHaveURL(/\/admin\/complaints\/\d+/); await admin.waitForTimeout(500);
      await capture(admin,'admin-complaint-form',admin.getByLabel('Réponse du service transport',{exact:true}));
    } else if(name==='admin-announcements'){
      await button(admin,'Nouvelle annonce').click();
      await capture(admin,'admin-announcement-form',admin.getByLabel('Titre',{exact:true}));
    } else if(name==='admin-students'){
      await button(admin,'Créer un compte étudiant').click();
      await admin.getByLabel('Adresse e-mail universitaire',{exact:true}).fill('exemple.demo@mundiapolis.ma');
      await capture(admin,'admin-student-form',admin.getByLabel('Adresse e-mail universitaire',{exact:true})); await button(admin,'Enregistrer').scrollIntoViewIfNeeded(); await capture(admin,'admin-student-submit',button(admin,'Enregistrer'));
    }
  }
  await admin.close();
  const desktop=await browser.newPage({viewport:{width:1280,height:800}});
  await desktop.goto('http://localhost:8000/docs');
  await expect(desktop.locator('.swagger-ui')).toBeVisible({timeout:20000});
  await capture(desktop,'api-swagger',desktop.getByText('MUNDIABUS',{exact:false}).first(),false);
  await browser.close();
  console.log('Galerie validée',fs.readdirSync(dest).filter(f=>f.endsWith('.png')).length,'captures.');
}
main().catch(e=>{console.error('GALERIE',e.message);process.exit(1)});
