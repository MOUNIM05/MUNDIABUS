import { expect, Page, test } from '@playwright/test';

const visibleText = (page: Page, text: string) => page.getByText(text, { exact: true }).filter({ visible: true });
async function setCasablancaTestTime(page: Page, time: string) {
  // Use the browser's timezone database rather than assuming a fixed UTC offset.
  const utc = await page.evaluate((target) => {
    const base = Date.parse('2026-12-28T' + target + ':00Z');
    const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Casablanca', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
    for (let offset = -180; offset <= 180; offset += 15) {
      const candidate = base + offset * 60000;
      if (fmt.format(new Date(candidate)) === target) return candidate;
    }
    throw new Error('Cannot resolve Casablanca test instant');
  }, time);
  await page.clock.setFixedTime(new Date(utc));
}

async function login(page: Page, admin = false) {
  await page.goto('/login');
  if (admin) await page.getByRole('button', { name: 'Administration', exact: true }).click();
  await page.getByRole('button', { name: 'Remplir le compte démo', exact: true }).click();
  await expect(page.getByLabel('Adresse e-mail universitaire', { exact: true })).toHaveValue(admin ? 'admin@transport.demo.ma' : 'sara.bennani@etudiant.demo.ma');
  await expect(page.getByLabel('Mot de passe', { exact: true })).toHaveValue('Campus2026!');
  const response = page.waitForResponse(value => value.url().endsWith('/api/auth/login') && value.request().method() === 'POST');
  await page.getByRole('button', { name: 'Se connecter', exact: true }).click();
  const result = await response;
  expect(result.ok()).toBeTruthy();
  await expect(page).toHaveURL(admin ? /\/admin$/ : /\/student$/);
  return (await result.json()).access_token as string;
}

test('étudiant : lignes, arrêts, horaires, notifications et cache hors connexion', async ({ page, context }) => {
  const errors: string[] = []; page.on('pageerror', error => errors.push(error.message));
  await login(page);
  await expect(visibleText(page, 'Bonjour Sara.')).toBeVisible();
  await expect(visibleText(page, 'L01 · Les Orangers')).toBeVisible();
  await page.screenshot({ path: '../tmp/validation/student-home.png', fullPage: true });
  await page.getByRole('button', { name: 'Mes lignes', exact: true }).click();
  await page.getByLabel('Rechercher une ligne').fill('Parc des Sciences');
  await expect(visibleText(page, 'L01 · Les Orangers')).toBeVisible();
  await expect(visibleText(page, 'L02 · Jardin Atlas')).toHaveCount(0);
  await page.getByLabel('Rechercher une ligne').fill('Marina introuvable');
  await expect(visibleText(page, 'Aucun résultat')).toBeVisible();
  await page.getByRole('button', { name: 'Réinitialiser', exact: true }).click();
  await visibleText(page, 'L01 · Les Orangers').click();
  await expect(visibleText(page, 'Parc des Sciences')).toBeVisible();
  await page.screenshot({ path: '../tmp/validation/student-line.png', fullPage: true });
  await page.getByRole('button', { name: 'Consulter les horaires', exact: true }).click();
  await page.getByRole('button', { name: 'Lun', exact: true }).click();
  await expect(visibleText(page, '07:40')).toBeVisible();
  await page.getByRole('button', { name: 'Profil', exact: true }).click();
  await page.getByRole('button', { name: 'Mes notifications', exact: true }).click();
  await expect(visibleText(page, 'Bienvenue à bord')).toBeVisible();
  await page.getByRole('button', { name: 'Lignes', exact: true }).click();
  await expect(visibleText(page, 'L03 · Cité Horizon')).toHaveCount(0);
  await context.route('**/api/**', route => route.abort('connectionfailed'));
  await page.getByRole('button', { name: 'Profil', exact: true }).click();
  await page.getByRole('button', { name: 'Lignes', exact: true }).click();
  await expect(visibleText(page, 'Vous êtes hors connexion')).toBeVisible();
  await expect(visibleText(page, 'L01 · Les Orangers')).toBeVisible();
  await page.screenshot({ path: '../tmp/validation/student-offline.png', fullPage: true });
  expect(errors).toEqual([]);
});

test('administration : listes, création et suppression confirmées', async ({ page, request }) => {
  const token = await login(page, true);
  await expect(visibleText(page, 'Lignes actives')).toBeVisible();
  await page.screenshot({ path: '../tmp/validation/admin-dashboard.png', fullPage: true });
  await page.getByRole('button', { name: 'Lignes', exact: true }).first().click();
  await page.getByRole('button', { name: 'Créer une ligne', exact: true }).click();
  const code = 'T' + String(Date.now()).slice(-7); let createdId: number | undefined;
  try {
    await page.getByLabel('Code de la ligne', { exact: true }).fill(code);
    await page.getByLabel('Nom de la ligne', { exact: true }).fill('Ligne de vérification');
    await page.getByRole('button', { name: 'Enregistrer', exact: true }).click();
    await expect(visibleText(page, 'Confirmer les modifications')).toBeVisible();
    const result = page.waitForResponse(value => value.url().endsWith('/api/lines') && value.request().method() === 'POST');
    await page.getByRole('button', { name: 'Confirmer l’enregistrement', exact: true }).click();
    const saved = await result; expect(saved.status()).toBe(201); createdId = (await saved.json()).id;
    await expect(visibleText(page, 'Opération réussie')).toBeVisible();
    await page.getByRole('button', { name: 'Retour à la liste', exact: true }).click();
    await visibleText(page, `${code} · Ligne de vérification`).click();
    await expect(page.getByLabel('Nom de la ligne', { exact: true })).toHaveValue('Ligne de vérification');
    await page.screenshot({ path: '../tmp/validation/admin-line-form.png', fullPage: true });
    await page.getByRole('button', { name: 'Supprimer', exact: true }).click();
    await page.getByRole('button', { name: 'Confirmer la suppression', exact: true }).click();
    await expect(visibleText(page, 'Suppression effectuée')).toBeVisible();
    await page.getByRole('button', { name: 'Retour à la liste', exact: true }).click();
    await expect(visibleText(page, `${code} · Ligne de vérification`)).toHaveCount(0);
  } finally {
    if (createdId) await request.delete(`http://localhost:8000/api/lines/${createdId}?confirmed=true`, { headers: { Authorization: `Bearer ${token}` } });
  }
});

test('récupération du mot de passe explicitement simulée', async ({ page }) => {
  await page.goto('/forgot-password');
  await page.getByLabel('Adresse e-mail', { exact: true }).fill('sara.bennani@etudiant.demo.ma');
  await page.getByRole('button', { name: 'Envoyer la demande', exact: true }).click();
  await expect(visibleText(page, 'Demande enregistrée')).toBeVisible();
  await expect(visibleText(page, 'Démonstration · aucun e-mail réel n’est envoyé.')).toBeVisible();
});

test('simulation partagée entre administrateur et étudiant', async ({ page, browser, request }) => {
  const token = await login(page, true); let simulationId: number | undefined;
  const studentContext = await browser.newContext({ viewport: { width: 390, height: 844 } });
  try {
    await page.getByRole('button', { name: 'Ouvrir la Simulation GPS', exact: true }).click();
    await page.getByRole('button', { name: 'Bus de la simulation', exact: true }).click();
    await visibleText(page, 'MB-01').click();
    const started = page.waitForResponse(response => response.url().endsWith('/api/simulation/start') && response.request().method() === 'POST');
    await page.getByRole('button', { name: 'Démarrer la simulation', exact: true }).click();
    const response = await started; expect(response.ok()).toBeTruthy(); simulationId = (await response.json()).id;
    await expect(visibleText(page, 'Simulation active')).toBeVisible();
    const movingBus = page.getByLabel('Bus en déplacement', {exact:true});
    await expect(movingBus).toBeVisible();
    const firstBusPosition = await movingBus.boundingBox();
    expect(firstBusPosition).not.toBeNull();
    await expect.poll(async () => {
      const moved = await movingBus.boundingBox();
      return moved && firstBusPosition ? Math.hypot(moved.x-firstBusPosition.x, moved.y-firstBusPosition.y) : 0;
    }, { timeout: 20000 }).toBeGreaterThan(3);
    const student = await studentContext.newPage();
    await setCasablancaTestTime(student, '06:15');
    await login(student);
    await student.getByRole('button', { name: 'Voir la Simulation GPS', exact: true }).click();
    await expect(visibleText(student, 'Simulation active')).toBeVisible();
    await expect(visibleText(student, 'Les Orangers')).toBeVisible();
    await student.screenshot({ path: '../tmp/validation/student-simulation.png', fullPage: true });
    await page.getByRole('button', { name: 'Arrêter la simulation', exact: true }).click();
    await expect(visibleText(page, 'Simulation arrêtée')).toBeVisible();
    await student.getByRole('button', { name: 'Actualiser', exact: true }).click();
    await expect(visibleText(student, 'Simulation arrêtée')).toBeVisible();
  } finally {
    if (simulationId) await request.post(`http://localhost:8000/api/simulation/${simulationId}/stop`, { headers: { Authorization: `Bearer ${token}` } });
    await studentContext.close();
  }
});

test('GPS étudiant : fermeture aux heures de cours et retour en soirée', async ({ page }) => {
  await setCasablancaTestTime(page, '12:00');
  await login(page);
  await page.getByRole('button', { name: 'Voir la Simulation GPS', exact: true }).click();
  await expect(visibleText(page, 'C’est l’heure des cours !')).toBeVisible();
  await expect(visibleText(page, 'Carte du trajet')).toHaveCount(0);
  await page.screenshot({ path: '../tmp/validation/gps-cours.png', fullPage: true });
  await setCasablancaTestTime(page, '17:45');
  await expect(visibleText(page, 'GPS du soir · Service ouvert')).toBeVisible();
  await expect(visibleText(page, 'Carte du trajet')).toBeVisible();
  await expect(visibleText(page, 'Trajet estimé en cours')).toBeVisible();
  await expect(page.getByLabel('Bus en déplacement', {exact:true})).toBeVisible();
  await page.getByLabel('Carte GPS simulée avec les arrêts et le bus en déplacement', {exact:true}).scrollIntoViewIfNeeded();
  await page.screenshot({ path: '../tmp/validation/gps-soir.png', fullPage: true });
  await setCasablancaTestTime(page, '07:45');
  await expect(visibleText(page, 'GPS du matin · Service ouvert')).toBeVisible();
  await expect(visibleText(page, 'Trajet estimé en cours')).toBeVisible();
  await expect(page.getByLabel('Bus en déplacement', {exact:true})).toBeVisible();
  await page.screenshot({ path: '../tmp/validation/gps-matin.png', fullPage: true });
});

test('comptes étudiants : création, connexion, changement de trajet et bus complet', async ({ page, browser, request }) => {
  await login(page, true);
  const suffix = String(Date.now()).slice(-8);
  const email = 'validation.' + suffix + '@etudiant.demo.ma';
  const name = 'Étudiant validation ' + suffix;
  const studentContext = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await page.getByRole('button', { name: 'Étudiants', exact: true }).click();
  await page.getByRole('button', { name: 'Créer un compte étudiant', exact: true }).click();
  await page.getByLabel('Nom complet', { exact: true }).fill(name);
  await page.getByLabel('Adresse e-mail universitaire', { exact: true }).fill(email);
  await page.getByLabel('Matricule', { exact: true }).fill('TEST-' + suffix);
  await page.getByLabel('Mot de passe initial (10 caractères minimum)', { exact: true }).fill('ValidationDemo2026!');
  await page.getByRole('button', { name: 'Trajet attribué', exact: true }).click();
  await visibleText(page, 'L01 · Les Orangers').click();
  await page.getByRole('button', { name: 'Enregistrer', exact: true }).click();
  const created = page.waitForResponse(r => r.url().endsWith('/api/students') && r.request().method() === 'POST');
  await page.getByRole('button', { name: 'Confirmer l’enregistrement', exact: true }).click();
  const response = await created; expect(response.status()).toBe(201);
  const account = await response.json();
  await expect(visibleText(page, 'Opération réussie')).toBeVisible();
  await page.getByRole('button', { name: 'Retour à la liste', exact: true }).click();
  await expect(visibleText(page, name)).toBeVisible();
  await page.screenshot({path:'../tmp/validation/admin-students.png',fullPage:true});
  try {
    const student = await studentContext.newPage();
    await student.goto('/login');
    await setCasablancaTestTime(student, '07:45');
    await student.getByLabel('Adresse e-mail universitaire', { exact: true }).fill(email);
    await student.getByLabel('Mot de passe', { exact: true }).fill('ValidationDemo2026!');
    const logged = student.waitForResponse(r=>r.url().endsWith('/api/auth/login') && r.request().method()==='POST');
    await student.getByRole('button',{name:'Se connecter',exact:true}).click();
    const result = await logged; expect(result.ok()).toBeTruthy();
    const studentToken=(await result.json()).access_token;
    await expect(student).toHaveURL(/\/student$/);
    await student.getByRole('button',{name:'Voir la Simulation GPS',exact:true}).click();
    await expect(visibleText(student,'COMPLET')).toBeVisible();
    await expect(visibleText(student,'48 / 48 passagers à bord')).toBeVisible();
    await visibleText(student,'COMPLET').scrollIntoViewIfNeeded();
    await student.screenshot({path:'../tmp/validation/student-bus-full.png',fullPage:true});
    const blocked=await request.get('http://localhost:8000/api/lines/2',{headers:{Authorization:'Bearer '+studentToken}});
    expect(blocked.status()).toBe(404);
    await visibleText(page,name).click();
    await page.getByRole('button',{name:'Trajet attribué',exact:true}).click();
    await visibleText(page,'L02 · Jardin Atlas').click();
    await page.getByRole('button',{name:'Enregistrer',exact:true}).click();
    const updated=page.waitForResponse(r=>r.url().endsWith('/api/students/'+account.id)&&r.request().method()==='PUT');
    await page.getByRole('button',{name:'Confirmer l’enregistrement',exact:true}).click();
    expect((await updated).ok()).toBeTruthy();
    await expect(visibleText(student,'L02 · Jardin Atlas')).toBeVisible({timeout:20000});
    await expect(visibleText(student,'29 places libres')).toBeVisible({timeout:20000});
    await visibleText(student,'29 places libres').scrollIntoViewIfNeeded();
    await student.screenshot({path:'../tmp/validation/student-reassigned.png',fullPage:true});
    const blockedOld=await request.get('http://localhost:8000/api/lines/1',{headers:{Authorization:'Bearer '+studentToken}});
    expect(blockedOld.status()).toBe(404);
  } finally { await studentContext.close(); }
});
