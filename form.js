// form.js — Orderform logic for Flowing (load this after the HTML)
(function(){
  // Konfiguration — ändra vid behov
  const swishNummer = "0703721234"; // <--- ändra till ditt nummer
  const plusgiro = "357735-0";

  // Hämta element
  const antalInput = document.getElementById("antal");
  const prisRuta = document.getElementById("prisruta");
  const betalInfo = document.getElementById("betalinfo");
  const betalRadio = document.getElementsByName("betalning");

  // Säkerställ att element finns (annars avbryt utan fel)
  if (!antalInput || !prisRuta || !betalInfo || !betalRadio) return;

  function getValdBetalning() {
    for (let i = 0; i < betalRadio.length; i++) {
      if (betalRadio[i].checked) return betalRadio[i].value;
    }
    return "swish";
  }

  function visaPris() {
    const antal = parseInt(antalInput.value, 10);
    if (isNaN(antal) || antal < 1 || antal > 10) {
      prisRuta.innerHTML = "<span style='color:red'>Ange ett antal mellan 1 och 10.</span>";
      betalInfo.innerHTML = "";
      return;
    }

    const prisPerSkiva = 200;
    const emballage = 10;
    let frakt = 0;
    if (antal === 1) frakt = 54;
    else if (antal === 2) frakt = 63;
    else if (antal <= 4) frakt = 95;
    else if (antal <= 8) frakt = 125;
    else frakt = 155;

    const totalSkivpris = antal * prisPerSkiva;
    const total = totalSkivpris + emballage + frakt;

    prisRuta.innerHTML = ''
      + `<p style="margin:0">Pris per skiva: <strong>${prisPerSkiva} kr</strong></p>`
      + `<p style="margin:0">Totalt skivpris: <strong>${totalSkivpris} kr</strong></p>`
      + `<p style="margin:0">Frakt: <strong>${frakt} kr</strong></p>`
      + `<p style="margin:0">Emballage: <strong>${emballage} kr</strong></p>`
      + `<hr>`
      + `<p style="font-size:1.05em;margin:0">💰 <strong>Totalt: ${total} kr</strong></p>`;

    const vald = getValdBetalning();
    if (vald === "plusgiro") {
      betalInfo.innerHTML = ''
        + `<p>🏦 <strong>Betala ${total} kr till Plusgiro ${plusgiro}</strong></p>`
        + `<p>När din betalning har registrerats skickas skivan till din adress.</p>`;
    } else {
      const data = {
        version: 1,
        payee: { value: swishNummer },
        amount: { value: total.toString() },
        message: { value: "Beställning Flowing" }
      };
      const swishLänk = `swish://payment?data=${encodeURIComponent(JSON.stringify(data))}`;
      betalInfo.innerHTML = ''
        + `<p>📱 <strong>Swisha ${total} kr till <a href="${swishLänk}" style="color:#0070ba;text-decoration:underline">${swishNummer}</a></strong></p>`
        + `<p>Ange ditt <strong>namn</strong> som meddelande.<br>När betalningen är gjord skickas skivan snarast.</p>`;
    }
  }

  // Koppla events
  antalInput.addEventListener("input", visaPris);
  for (let i = 0; i < betalRadio.length; i++) {
    betalRadio[i].addEventListener("change", visaPris);
  }

  // Init
  // Om HTML-skriptet ligger före detta skript (det gör det i ditt block),
  // kör vi direkt. Om inte, kör på DOMContentLoaded.
  try {
    visaPris();
  } catch(e) {
    document.addEventListener("DOMContentLoaded", visaPris);
  }
})();
