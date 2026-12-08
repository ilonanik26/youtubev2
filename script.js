/* =========================================================
   Luoma – sovelluksen toiminta (vaihe 1: käyttäjätilit)
   Käyttäjätilit ja tiedot tallentuvat Supabaseen.
   Tipit ovat yhä demoa: oikeaa rahaa ei liiku.
   ========================================================= */

(function () {
    "use strict";


    /* ---------- Supabase-yhteys ----------
       Liitä tähän oman projektisi Project URL ja publishable key.
       Ne ovat julkisia. ÄLÄ KOSKAAN laita tähän secret- tai service_role-avainta. */

    const SUPABASE_URL = "https://bemdurspadidamyhkkgc.supabase.co";
    const SUPABASE_KEY = "sb_publishable_j3mR7aElOoaziDALC0giqw_tQle824y";


    /* ---------- Asetukset ---------- */

    const TOOLS = ["Sora", "Veo", "Runway", "Kling", "Pika", "Luma", "Hailuo", "Midjourney Video", "Muu"];
    const MONTHLY_POOL = 2000;   // kuukauden palkintopotti euroina
    const CREATOR_SHARE = 0.9;   // tekijä saa 90 % tipeistä
    const THEME_KEY = "luoma-theme";
    const MIN_PASSWORD_LENGTH = 8;
    // Keep this on until the backend policies, moderation workflow, privacy notice,
    // and launch review are complete. This is a UI guard, not a substitute for RLS.
    const PREVIEW_MODE = true;
    // Keep account deletion unavailable until a server endpoint removes Storage
    // objects and the Auth account through a verified, recoverable workflow.
    const SERVER_ACCOUNT_DELETION_READY = false;


    /* ---------- Kielet ja käännökset ----------
       Teksti kirjoitetaan koodiin suomeksi ja kääritään t()-funktioon.
       Englanninkielinen vastine haetaan alla olevasta listasta.
       Uuden kielen saa lisäämällä LANGUAGES-listaan ja TRANSLATIONS-olioon oman osion.
       Merkintä {nimi} korvataan arvolla, esim. t("Tervetuloa, {name}!", { name: "Ilona" }). */

    const LANGUAGE_KEY = "luoma-language";
    const LANGUAGES = { fi: "fi-FI", en: "en-GB" };   // kieli ja sen numero- ja päivämäärämuoto

    const TRANSLATIONS = {
        en: {
            // Yläpalkki ja valikko
            "Valikko": "Menu",
            "Hae": "Search",
            "Hae videoita": "Search videos",
            "Lataa": "Upload",
            "Kieli": "Language",
            "Vaihda vaalea tai tumma tila": "Switch light or dark mode",
            "Rekisteröityminen on suljettu ennakkoversiossa.": "Sign-up is disabled in this preview.",
            "Luoma on vain luettava ennakkoversio; kirjautuminen ja tallentavat toiminnot on suljettu.": "Luoma is a read-only preview; sign-in and changes are disabled.",
            "Profiili- ja tilitoiminnot eivät ole käytössä ennakkoversiossa.": "Profile and account actions are unavailable in this preview.",
            "Tilin poisto ei ole käytössä ennen kuin palvelinpuolen tiedostojen poisto on valmis.": "Account deletion stays disabled until server-side file cleanup is ready.",
            "Videolataukset ovat suljettuina ennakkoversiossa.": "Video uploads are disabled in this preview.",
            "Älä lähetä oikeita videoita tai henkilötietoja ennen kuin palvelun suojaus, ilmoitusten käsittely ja käyttöehdot ovat valmiit.": "Do not submit real videos or personal information until security, content reporting, and terms are ready.",
            "Ilmoitukset eivät ole vielä käytössä tässä ennakkoversiossa.": "Content reporting is not active in this preview.",
            "Tallennettujen videoiden poistaminen epäonnistui. Tiliä ei poistettu.": "Could not remove your stored videos. Your account was not deleted.",
            "Tallennetun videon poistaminen epäonnistui.": "Could not remove the stored video.",
            "Vaihda vaaleaan tilaan": "Switch to light mode",
            "Vaihda tummaan tilaan": "Switch to dark mode",
            "Kirjaudu": "Log in",
            "Oma tili": "My account",
            "Oma kanava": "My channel",
            "Muokkaa profiilia": "Edit profile",
            "Kirjaudu ulos": "Log out",
            "Etusivu": "Home",
            "Suosituimmat": "Popular",
            "Tilaukset": "Subscriptions",
            "Tykätyt": "Liked",
            "Ansiot": "Earnings",
            "Säännöt": "Rules",
            "Kirjaudu sisään, niin näet tilaamasi kanavat täällä.": "Log in to see your subscribed channels here.",
            "Et ole vielä tilannut kanavia.": "You haven't subscribed to any channels yet.",
            "Luoma on kehitysvaiheessa. Tipit ovat demoa, eikä oikeaa rahaa liiku vielä.": "Luoma is in development. Tips are a demo and no real money moves yet.",

            // Kirjautuminen
            "Sulje": "Close",
            "Kirjaudu sisään": "Log in",
            "Luo tili": "Create account",
            "Kanavasi nimi": "Channel name",
            "Sähköposti": "Email",
            "Salasana": "Password",
            "Näytä": "Show",
            "Piilota": "Hide",
            "Näytä salasana": "Show password",
            "Piilota salasana": "Hide password",
            "Vähintään 8 merkkiä": "At least 8 characters",
            "Pieni kirjain (a–z)": "Lowercase letter (a–z)",
            "Iso kirjain (A–Z)": "Uppercase letter (A–Z)",
            "Numero (0–9)": "Number (0–9)",
            "Erikoismerkki (! ? #)": "Special character (! ? #)",
            'Hyväksyn <a href="#saannot" target="_blank" rel="noopener">säännöt</a> ja <a href="#tietosuoja" target="_blank" rel="noopener">tietosuojaselosteen</a>.':
                'I accept the <a href="#saannot" target="_blank" rel="noopener">rules</a> and the <a href="#tietosuoja" target="_blank" rel="noopener">privacy policy</a>.',
            "Olen vähintään 14-vuotias.": "I am at least 14 years old.",
            "Kirjautuminen ei ole vielä käytössä: Supabase-avaimet puuttuvat.": "Login is not available yet: the Supabase keys are missing.",
            "Kirjaudu sisään jatkaaksesi.": "Log in to continue.",
            "Sähköposti tai salasana on väärin.": "Wrong email or password.",
            "Vahvista ensin sähköpostisi. Linkki lähetettiin sinulle.": "Please confirm your email first. We sent you a link.",
            "Tällä sähköpostilla on jo tili. Kirjaudu sisään.": "This email already has an account. Please log in.",
            "Salasanassa pitää olla pieni kirjain, iso kirjain, numero ja erikoismerkki (esim. ! tai ?).": "The password needs a lowercase letter, an uppercase letter, a number and a special character (e.g. ! or ?).",
            "Salasanassa pitää olla pieni kirjain, iso kirjain ja numero.": "The password needs a lowercase letter, an uppercase letter and a number.",
            "Salasana on liian helppo arvata tai se on löytynyt tietovuodosta. Keksi toinen.": "This password is too easy to guess or has appeared in a data leak. Please choose another.",
            "Salasana ei kelpaa. Käytä vähintään {count} merkkiä.": "Invalid password. Use at least {count} characters.",
            "Liian monta yritystä. Odota hetki ja yritä uudelleen.": "Too many attempts. Wait a moment and try again.",
            "Jokin meni vikaan. Yritä uudelleen.": "Something went wrong. Please try again.",
            "Anna kanavallesi nimi.": "Please give your channel a name.",
            "Anna kelvollinen sähköpostiosoite.": "Please enter a valid email address.",
            "Salasanassa pitää olla vähintään {count} merkkiä.": "The password must be at least {count} characters.",
            "Salasanasta puuttuu vielä jotain. Katso lista salasanan alla.": "The password is still missing something. See the list below it.",
            "Hyväksy säännöt ja tietosuojaseloste.": "Please accept the rules and the privacy policy.",
            "Palvelun käyttö vaatii, että olet vähintään 14-vuotias.": "You must be at least 14 years old to use the service.",
            "Melkein valmista! Lähetimme vahvistuslinkin osoitteeseen {email}. Avaa se, niin tilisi aktivoituu.": "Almost done! We sent a confirmation link to {email}. Open it to activate your account.",
            "Tervetuloa, {name}!": "Welcome, {name}!",
            "Kirjauduit sisään.": "You are logged in.",
            "Kirjauduit ulos.": "You are logged out.",
            "Unohtuiko salasana?": "Forgot your password?",
            "Takaisin kirjautumiseen": "Back to login",
            "Palauta salasana": "Reset password",
            "Lähetä palautuslinkki": "Send reset link",
            "Uusi salasana": "New password",
            "Tallenna uusi salasana": "Save new password",
            "Jos osoitteella on tili, lähetimme siihen linkin salasanan vaihtamiseen.": "If this address has an account, we sent it a link to change the password.",
            "Salasana vaihdettu.": "Password changed.",
            "Uuden salasanan pitää olla eri kuin vanha.": "The new password must be different from the old one.",
            "Kirjaudu sisään ilmoittaaksesi videosta.": "Log in to report this video.",
            "Olet jo ilmoittanut tästä videosta.": "You have already reported this video.",
            "Ilmoitusta ei voitu lähettää.": "Could not send the report.",
            "Poista tili": "Delete account",
            "Poistaa pysyvästi tilisi, kanavasi, videosi, tykkäyksesi ja tilauksesi. Tätä ei voi perua.": "Permanently deletes your account, channel, videos, likes and subscriptions. This cannot be undone.",
            "Vahvista: poista tili pysyvästi": "Confirm: delete account permanently",
            "Tilin poisto epäonnistui. Yritä uudelleen.": "Deleting the account failed. Please try again.",
            "Tilisi ja kaikki tietosi on poistettu.": "Your account and all your data have been deleted.",

            // Videot ja listat
            "Tuntematon tekijä": "Unknown creator",
            "esimerkki": "example",
            "katselua": "views",
            "tänään": "today",
            "Muu": "Other",
            "Kaikki": "All",
            "Suodata työkalun mukaan": "Filter by tool",
            "AI-videota": "AI videos",
            "Tekijää": "Creators",
            "Katselua": "Views",
            "Kuukauden potti": "Monthly prize pool",
            "Nyt nousussa": "Trending now",
            "Katso nyt": "Watch now",
            "Kanava": "Channel",
            "Ei osumia. Kokeile toista hakua tai työkalua.": "No results. Try another search or tool.",
            "Kaikki videot on tehty tekoälyllä, ja jokaisessa näkyy käytetty työkalu. Esimerkiksi merkityt kanavat ovat keksittyjä.": "All videos are made with AI, and each one shows the tool used. Channels marked as examples are fictional.",
            "Hakutulokset: {query}": "Search results: {query}",
            "Ei vielä videoita.": "No videos yet.",
            "Suosittua sinulle": "Popular for you",
            "Tilaamiesi kanavien ja suosion mukaan": "Based on your subscriptions and popularity",
            "Eniten katsotut": "Most watched",
            "Et ole vielä tilannut kanavia. Paina videon alla Tilaa.": "You haven't subscribed to any channels yet. Press Subscribe under a video.",
            "Kirjaudu sisään, niin näet tilaamiesi kanavien videot.": "Log in to see videos from your subscriptions.",
            "Tilaamiesi kanavien uusimmat": "Latest from your subscriptions",
            "Et ole vielä tykännyt videoista.": "You haven't liked any videos yet.",
            "Kirjaudu sisään, niin näet tykkäämäsi videot.": "Log in to see the videos you liked.",
            "Tykätyt videot": "Liked videos",

            // Soitin ja katselusivu
            "Tämä video on julkaistu ulkoisessa palvelussa.": "This video is published on an external service.",
            "Katso alkuperäinen ↗": "Watch the original ↗",
            "Toista tai pysäytä": "Play or pause",
            "Toista": "Play",
            "Kirjaudu sisään tykätäksesi videosta.": "Log in to like this video.",
            "Tykkäystä ei voitu tallentaa.": "Could not save the like.",
            "Kirjaudu sisään tilataksesi kanavan.": "Log in to subscribe to this channel.",
            "Et voi tilata omaa kanavaasi.": "You can't subscribe to your own channel.",
            "Tilaus peruttu.": "Unsubscribed.",
            "Tilasit kanavan {name}.": "You subscribed to {name}.",
            "Tilausta ei voitu tallentaa.": "Could not save the subscription.",
            "Kirjaudu sisään antaaksesi tipin.": "Log in to give a tip.",
            "Et voi tipata omaa videotasi.": "You can't tip your own video.",
            "Tippiä ei voitu tallentaa.": "Could not save the tip.",
            "Kiitos! {name} saa {amount} (demo, rahaa ei siirry).": "Thank you! {name} receives {amount} (demo, no money moves).",
            "Linkki kopioitu.": "Link copied.",
            "Kopioi linkki osoiteriviltä.": "Copy the link from the address bar.",
            "Videota ei voitu poistaa.": "Could not delete the video.",
            "Video poistettu.": "Video deleted.",
            "Tilattu": "Subscribed",
            "Tilaa": "Subscribe",
            "Poista": "Delete",
            "Vahvista poisto": "Confirm delete",
            "Jaa": "Share",
            "Ilmoita": "Report",
            "{count} tilaajaa": "{count} subscribers",
            "Ilmoitus vastaanotettu. Moderaattori tarkistaa videon.": "Report received. A moderator will review the video.",
            "Ladataan…": "Loading…",
            'Videota ei löytynyt. <a href="#">Etusivulle</a>': 'Video not found. <a href="#">Go home</a>',
            "Kehote": "Prompt",
            "AI-luotu": "AI-generated",
            "Tämä video on tehty tekoälyllä. Tekijä on vahvistanut, ettei videossa esiinny tunnistettavia oikeita ihmisiä ilman lupaa.": "This video was made with AI. The creator has confirmed that no identifiable real people appear in it without permission.",
            "Tue tekijää": "Support the creator",
            "Tekijä saa 90 %": "Creator gets 90%",

            // Kanava ja profiili
            'Kanavaa ei löytynyt. <a href="#">Etusivulle</a>': 'Channel not found. <a href="#">Go home</a>',
            'Et ole vielä julkaissut videoita. <a href="#lataa">Lataa ensimmäinen.</a>': 'You haven\'t published any videos yet. <a href="#lataa">Upload your first.</a>',
            "Kanavalla ei ole vielä videoita.": "This channel has no videos yet.",
            "{subscribers} tilaajaa · {videos} videota · tämän kuun ansiot {earnings} (demo)": "{subscribers} subscribers · {videos} videos · earnings this month {earnings} (demo)",
            "Kirjaudu sisään muokataksesi profiilia.": "Log in to edit your profile.",
            "Oma": "My",
            "profiili": "profile",
            "Kanavan nimi ja kuvaus näkyvät kaikille. Sähköpostiosoitteesi ei näy muille.": "Your channel name and description are public. Your email is not shown to others.",
            "Kanavan nimi": "Channel name",
            "Kanavan kuvaus": "Channel description",
            "Kanavan väri": "Channel colour",
            "Tallenna": "Save",
            "Tallennus epäonnistui. Yritä uudelleen.": "Saving failed. Please try again.",
            "Profiili tallennettu.": "Profile saved.",

            // Ansiot
            "Näin tekijät": "How creators",
            "ansaitsevat": "earn",
            "Demo: luvut ovat kuvitteellisia, eikä oikeaa rahaa liiku vielä.": "Demo: the numbers are fictional and no real money moves yet.",
            "Palkintopotti, {month}": "Prize pool, {month}",
            "Jaetaan katselujen mukaan. Kuukautta jäljellä {days} pv.": "Split by views. {days} days left this month.",
            "1. Katsojien tipit": "1. Viewer tips",
            "Katsoja voi antaa videolle 1, 3 tai 5 euron tipin. Tekijä saa 90 %, alusta pitää 10 % maksuliikenteen ja ylläpidon kuluihin.": "Viewers can tip a video €1, €3 or €5. The creator gets 90%, and the platform keeps 10% for payment and running costs.",
            "2. Kuukauden palkintopotti": "2. Monthly prize pool",
            "Alusta varaa joka kuukausi potin mainos- ja tilaustuloista. Se jaetaan tekijöille sen mukaan, kuinka suuri osa katseluista on heidän videoillaan.": "Every month the platform sets aside a pool from ad and subscription revenue. It is shared among creators by their share of all views.",
            "Tekijöille yhteensä {amount}": "Total to creators {amount}",
            "Tekijä": "Creator",
            "Videot": "Videos",
            "Katselut": "Views",
            "Tipit": "Tips",
            "Tekijälle 90 %": "To creator 90%",
            "Potista": "From pool",
            "Yhteensä": "Total",

            // Säännöt
            "Tekoälyvideot ovat tervetulleita, kun ne on merkitty rehellisesti eivätkä ne vahingoita ketään.": "AI videos are welcome when they are labelled honestly and don't harm anyone.",
            "<b>Jokainen video merkitään tekoälyn tekemäksi.</b> Merkintää ei voi poistaa, ja latauksessa kerrotaan käytetty työkalu.": "<b>Every video is labelled as AI-made.</b> The label can't be removed, and the tool used is named when uploading.",
            "<b>Ei deepfakeja oikeista ihmisistä.</b> Tunnistettavaa oikeaa henkilöä ei saa esittää ilman hänen kirjallista lupaansa. Tämä koskee myös julkisuuden henkilöitä.": "<b>No deepfakes of real people.</b> An identifiable real person may not be shown without their written permission. This includes public figures.",
            "<b>Ei harhaanjohtavia ”uutisia”.</b> Videot, jotka esittävät keksittyjä tapahtumia ikään kuin todellisina, poistetaan.": "<b>No misleading “news”.</b> Videos that present made-up events as if they were real are removed.",
            "<b>Videot tehdään muualla.</b> Luoma ei generoi videoita itse, vaan tekijät lataavat valmiin videon tai linkin. Näin alusta pysyy kevyenä ja tulot voidaan ohjata tekijöille.": "<b>Videos are made elsewhere.</b> Luoma doesn't generate videos itself; creators upload a finished video or a link. This keeps the platform light and lets revenue go to creators.",
            "<b>Tekijänoikeudet.</b> Lataa vain videoita, joihin sinulla on oikeudet ja joiden työkalun ehdot sallivat julkaisun.": "<b>Copyright.</b> Only upload videos you have the rights to and whose tool terms allow publishing.",
            "<b>Ilmoita epäilyttävästä.</b> Jokaisen videon alla on Ilmoita-painike. Moderaattori tarkistaa ilmoitukset.": "<b>Report anything suspicious.</b> Every video has a Report button. A moderator reviews the reports.",
            "<b>Ikäraja.</b> Tilin voi luoda 14 vuotta täyttänyt. Ansioiden nostaminen vaatii 18 vuoden iän.": "<b>Age limit.</b> You must be 14 or older to create an account. Withdrawing earnings requires being 18.",
            'Lue myös <a class="text-link" href="#tietosuoja">tietosuojaseloste</a>.': 'Also read the <a class="text-link" href="#tietosuoja">privacy policy</a>.',

            // Tietosuoja
            "Tietosuojaseloste": "Privacy policy",
            "Keräämme vain sen, mitä palvelun käyttö vaatii. Emme myy tietojasi emmekä näytä seurantaan perustuvia mainoksia.": "We only collect what the service needs. We don't sell your data or show tracking-based ads.",
            "<b>Mitä tietoja tallennetaan.</b> Sähköpostiosoite, kanavan nimi, lataamasi videot, tykkäykset, tilaukset, tipit ja ilmoitukset, katsomasi videot päivän tarkkuudella (jotta katselut lasketaan reilusti) sekä aika, jolloin hyväksyit säännöt.": "<b>What we store.</b> Your email address, channel name, uploaded videos, likes, subscriptions, tips and reports, which videos you watched on which day (so views are counted fairly), and the time you accepted the rules.",
            "<b>Salasana.</b> Salasanasi salataan kirjautumispalvelussa. Kukaan, ei myöskään ylläpito, näe sitä.": "<b>Password.</b> Your password is encrypted by the login service. Nobody, not even the admins, can see it.",
            "<b>Miksi.</b> Tietoja käytetään vain tilisi ylläpitoon, videoiden näyttämiseen ja tekijöiden ansioiden laskemiseen.": "<b>Why.</b> The data is used only to run your account, show videos and calculate creator earnings.",
            "<b>Missä tiedot ovat.</b> Tiedot säilytetään Supabase-palvelussa. Pääsy on rajattu niin, että voit muuttaa vain omia tietojasi.": "<b>Where it is kept.</b> The data is stored in Supabase. Access is restricted so you can only change your own data.",
            "<b>Maksut.</b> Kun rahansiirrot otetaan käyttöön, maksukortti- ja pankkitiedot käsittelee Stripe. Ne eivät tallennu Luomaan.": "<b>Payments.</b> When payments are enabled, card and bank details are handled by Stripe. They are not stored in Luoma.",
            "<b>Selaimeen tallennettava tieto.</b> Selaimesi muistaa valitsemasi vaalean tai tumman tilan, kielen ja kirjautumisesi. Seurantaevästeitä ei käytetä.": "<b>Data stored in your browser.</b> Your browser remembers your light or dark mode, language and login. No tracking cookies are used.",
            "<b>Oikeutesi.</b> Voit katsoa, korjata ja poistaa tietosi. Kanavan nimen voi muuttaa profiilisivulla ja videot voi poistaa itse. Koko tilin voi poistaa profiilisivulla.": "<b>Your rights.</b> You can view, correct and delete your data. You can change your channel name on the profile page and delete your own videos. You can delete your whole account on the profile page.",

            // Lataus
            "Kirjaudu sisään ladataksesi videoita.": "Log in to upload videos.",
            "Videon osoite": "Video link",
            "Otsikko": "Title",
            "Kuvaus": "Description",
            "Millä tekoälytyökalulla video tehtiin?": "Which AI tool was the video made with?",
            "Valitse työkalu": "Choose a tool",
            "Vapaaehtoinen. Kerro, millä kehotteella video syntyi.": "Optional. Tell us the prompt behind the video.",
            "Video on tehty tekoälyllä, ja siihen lisätään pysyvä AI-merkintä.": "The video is made with AI and gets a permanent AI label.",
            "Videossa ei esiinny tunnistettavia oikeita ihmisiä ilman heidän lupaansa.": "No identifiable real people appear in the video without their permission.",
            "Minulla on oikeus julkaista tämä video.": "I have the right to publish this video.",
            "Julkaise": "Publish",
            "Julkaistaan…": "Publishing…",
            "Anna https-alkuinen osoite.": "Please enter a link starting with https.",
            "Anna videolle otsikko.": "Please give the video a title.",
            "Kerro, millä työkalulla video tehtiin.": "Please tell us which tool the video was made with.",
            "Vahvista molemmat kohdat ennen julkaisua.": "Please confirm both points before publishing.",
            "Julkaisu epäonnistui. Yritä uudelleen.": "Publishing failed. Please try again.",
            "Video julkaistu!": "Video published!",
            "Tee video valitsemallasi tekoälytyökalulla ja lataa valmis tiedosto tähän. Voit myös lisätä linkin videoon, joka on jo julkaistu muualla.": "Make a video with the AI tool of your choice and upload the finished file here. You can also add a link to a video already published elsewhere.",
            "Videotiedosto": "Video file",
            "Linkki": "Link",
            "Valitse video tai raahaa se tähän": "Choose a video or drag it here",
            "MP4, WebM tai MOV, enintään {size} Mt": "MP4, WebM or MOV, up to {size} MB",
            "Tiedoston pitää olla MP4-, WebM- tai MOV-video.": "The file must be an MP4, WebM or MOV video.",
            "Video on liian suuri. Enimmäiskoko on {size} Mt.": "The video is too large. The maximum size is {size} MB.",
            "Videota ei voitu lukea. Kokeile toista tiedostoa.": "Could not read the video. Try another file.",
            "Valitse ladattava video.": "Please choose a video to upload.",
            "Ladataan videota… {percent} %": "Uploading video… {percent}%",
            "Tallennetaan pikkukuvaa…": "Saving thumbnail…",
            "Videon lataus epäonnistui. Tarkista yhteys ja yritä uudelleen.": "Uploading the video failed. Check your connection and try again.",

            // Virheilmoitukset
            "Tietojen haku epäonnistui. Tarkista Supabase-asetukset ja että SQL-koodi on ajettu.": "Loading data failed. Check the Supabase settings and that the SQL code has been run.",
            "Supabase-yhteys ei ole käytössä, joten näytetään vain esimerkkivideot.": "The Supabase connection is not available, so only example videos are shown."
        }
    };

    // Tallennettu valinta, muuten selaimen kieli (suomi tai englanti)
    function detectLanguage() {
        try {
            const saved = localStorage.getItem(LANGUAGE_KEY);
            if (LANGUAGES[saved]) return saved;
        } catch (error) {
            // Selain ei salli tallennusta
        }
        return (navigator.language || "").toLowerCase().startsWith("fi") ? "fi" : "en";
    }

    let language = detectLanguage();

    function t(text, values = {}) {
        const dictionary = TRANSLATIONS[language] || {};
        const translated = dictionary[text] ?? text;
        return translated.replace(/\{(\w+)\}/g, (match, key) => (key in values ? values[key] : match));
    }

    function locale() {
        return LANGUAGES[language];
    }

    // Kääntää index.html:n kiinteät tekstit. Alkuperäinen suomenkielinen teksti muistetaan.
    function translateStaticTexts() {
        document.documentElement.lang = language;
        document.querySelectorAll("[data-i18n]").forEach(element => {
            if (!element.dataset.i18nSource) element.dataset.i18nSource = element.textContent.trim();
            element.textContent = t(element.dataset.i18nSource);
        });
        document.querySelectorAll("[data-i18n-html]").forEach(element => {
            if (!element.dataset.i18nSource) element.dataset.i18nSource = element.innerHTML.trim();
            element.innerHTML = t(element.dataset.i18nSource);
        });
        document.querySelectorAll("[data-i18n-placeholder]").forEach(element => {
            element.placeholder = t(element.dataset.i18nPlaceholder);
        });
        document.querySelectorAll("[data-i18n-aria]").forEach(element => {
            element.setAttribute("aria-label", t(element.dataset.i18nAria));
        });
        document.getElementById("language-select").value = language;
    }

    function changeLanguage(newLanguage) {
        language = LANGUAGES[newLanguage] ? newLanguage : "fi";
        try {
            localStorage.setItem(LANGUAGE_KEY, language);
        } catch (error) {
            // Selain ei salli tallennusta: kieli vaihtuu silti tälle käynnille
        }
        translateStaticTexts();
        setAuthMode(authMode);
        updateThemeButton();
        render({ keepScroll: true });
    }


    /* ---------- Esimerkkisisältö ----------
       Näytetään oikeiden videoiden rinnalla, jotta sivu ei ole tyhjä alussa.
       Esimerkit eivät tallennu tietokantaan. */

    const EXAMPLE_CREATORS = {
        revontuli: { name: "Revontulistudio", bio: "Pohjoisen valon unikuvia. Teen 30–60 sekunnin tunnelmavideoita.", hue: 200, subscribers: 48200, isExample: true },
        pikselimetsa: { name: "Pikselimetsä", bio: "Kaupunkeja, jotka kasvavat takaisin luonnoksi.", hue: 130, subscribers: 21700, isExample: true },
        kaukoputki: { name: "Kaukoputki", bio: "Lyhyitä scifi-tarinoita tulevaisuuden Suomesta.", hue: 260, subscribers: 96400, isExample: true },
        unikuvat: { name: "Unikuvat", bio: "Surrealistisia leijuvia maailmoja.", hue: 330, subscribers: 12900, isExample: true }
    };

    const EXAMPLE_VIDEOS = [
        { id: "v1lasimeri", title: "Lasimeren aamu", creator: "revontuli", tool: "Veo", seed: 211, duration: 42, views: 18420, likes: 1320, age: 2, description: "Aurinko nousee lasisen meren yllä.", prompt: "sunrise over a glass sea, slow dolly" },
        { id: "v2metsakaupunki", title: "Kaupunki joka kasvoi metsäksi", creator: "pikselimetsa", tool: "Runway", seed: 58, duration: 55, views: 9730, likes: 860, age: 5, description: "Tuhannen vuoden aikahyppy yhdessä minuutissa.", prompt: "city overgrown by forest, timelapse" },
        { id: "v3majakka", title: "Majakan viimeinen yö", creator: "kaukoputki", tool: "Sora", seed: 303, duration: 61, views: 122110, likes: 8045, age: 3, description: "Majakanvartija sammuttaa valon viimeisen kerran.", prompt: "lighthouse at night, stars, cinematic" },
        { id: "v4pilvilaiva", title: "Pilvilaiva", creator: "unikuvat", tool: "Kling", seed: 77, duration: 38, views: 6120, likes: 540, age: 9, description: "Purjelaiva seilaa pilvimeren yllä.", prompt: "sailing ship above clouds, dreamy" },
        { id: "v5dyynit", title: "Hiekkadyynien laulu", creator: "revontuli", tool: "Luma", seed: 145, duration: 47, views: 4410, likes: 390, age: 12, description: "Tuuli piirtää kuvioita dyyneihin.", prompt: "wind over dunes, golden hour" },
        { id: "v6talvi2099", title: "Talvipäivänseisaus 2099", creator: "kaukoputki", tool: "Veo", seed: 96, duration: 58, views: 52800, likes: 4104, age: 6, description: "Pisin yö, kun aurinkoa ei enää odoteta.", prompt: "polar night future village" },
        { id: "v7kuu", title: "Kuun kasvihuone", creator: "unikuvat", tool: "Pika", seed: 412, duration: 33, views: 3050, likes: 270, age: 1, description: "Tomaatteja kasvaa kraatterin reunalla.", prompt: "greenhouse on the moon" },
        { id: "v8vuono", title: "Sumuinen vuono", creator: "pikselimetsa", tool: "Hailuo", seed: 189, duration: 50, views: 7290, likes: 615, age: 4, description: "Aamusumu nousee vuonon vesiltä.", prompt: "misty fjord morning, aerial" },
        { id: "v9saaristo", title: "Saariston kesäyö", creator: "revontuli", tool: "Sora", seed: 520, duration: 44, views: 15600, likes: 1210, age: 8, description: "Aurinko ei laske ollenkaan.", prompt: "archipelago midsummer night" },
        { id: "v10asema", title: "Avaruusasema Lapin yllä", creator: "kaukoputki", tool: "Runway", seed: 333, duration: 52, views: 33400, likes: 2650, age: 10, description: "Kiertorata kulkee revontulten läpi.", prompt: "space station over lapland aurora" },
        { id: "v11kukat", title: "Lasikukkien niitty", creator: "unikuvat", tool: "Midjourney Video", seed: 640, duration: 29, views: 8900, likes: 930, age: 2, description: "Kukat soivat kuin kellot tuulessa.", prompt: "meadow of glass flowers, chimes" },
        { id: "v12silta", title: "Silta pilvien yli", creator: "pikselimetsa", tool: "Kling", seed: 271, duration: 40, views: 11200, likes: 880, age: 7, description: "Vanha rautatiesilta, joka jatkuu taivaalle.", prompt: "railway bridge into clouds" }
    ];

    const EXAMPLE_TIPS = [
        { creator: "kaukoputki", amount: 5 },
        { creator: "kaukoputki", amount: 3 },
        { creator: "revontuli", amount: 5 },
        { creator: "pikselimetsa", amount: 3 },
        { creator: "unikuvat", amount: 1 }
    ];


    /* ---------- Sovelluksen tila ---------- */

    const state = {
        user: null,                     // kirjautunut käyttäjä tai null
        creators: {},                   // kanavat id:n mukaan (oikeat + esimerkit)
        videos: [],                     // videot (oikeat + esimerkit)
        tips: [],
        likedVideoIds: new Set(),
        subscribedCreatorIds: new Set(),
        toolFilter: "Kaikki",
        searchText: "",
        loading: true,
        loadError: ""
    };


    /* ---------- Kuvakkeet ---------- */

    const ICONS = {
        home: '<svg width="22" height="22" viewBox="0 0 24 24"><path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z" fill="currentColor"/></svg>',
        fire: '<svg width="22" height="22" viewBox="0 0 24 24"><path d="M12 2c1 4 6 6 6 12a6 6 0 01-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-4 1-6 1-9z" fill="currentColor"/></svg>',
        subscriptions: '<svg width="22" height="22" viewBox="0 0 24 24"><rect x="3" y="7" width="18" height="13" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M6 4h12M10 11v6l5-3z" stroke="currentColor" stroke-width="2" fill="currentColor"/></svg>',
        heart: '<svg width="22" height="22" viewBox="0 0 24 24"><path d="M12 21s-8-5-8-11a4.5 4.5 0 018-3 4.5 4.5 0 018 3c0 6-8 11-8 11z" fill="currentColor"/></svg>',
        heartSmall: '<svg width="18" height="18" viewBox="0 0 24 24"><path d="M12 21s-8-5-8-11a4.5 4.5 0 018-3 4.5 4.5 0 018 3c0 6-8 11-8 11z" fill="currentColor"/></svg>',
        money: '<svg width="22" height="22" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M15 9a3 3 0 00-3-1.5c-1.7 0-3 .9-3 2.2 0 3 6 1.6 6 4.6 0 1.3-1.3 2.2-3 2.2A3.2 3.2 0 019 15M12 6v12" stroke="currentColor" stroke-width="1.8" fill="none"/></svg>',
        shield: '<svg width="22" height="22" viewBox="0 0 24 24"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8.5 12l2.5 2.5 4.5-5" stroke="currentColor" stroke-width="2" fill="none"/></svg>',
        sun: '<svg width="22" height="22" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.5" fill="currentColor"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
        moon: '<svg width="22" height="22" viewBox="0 0 24 24"><path d="M20 14.5A8.5 8.5 0 019.5 4a8.5 8.5 0 1010.5 10.5z" fill="currentColor"/></svg>',
        play: '<svg width="22" height="22" viewBox="0 0 24 24"><path d="M7 4v16l13-8z" fill="currentColor"/></svg>',
        pause: '<svg width="22" height="22" viewBox="0 0 24 24"><path d="M6 4h4v16H6zM14 4h4v16h-4z" fill="currentColor"/></svg>',
        flag: '<svg width="18" height="18" viewBox="0 0 24 24"><path d="M5 21V4h11l-1.5 4L16 12H7" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
        share: '<svg width="18" height="18" viewBox="0 0 24 24"><path d="M14 5l7 7-7 7v-4c-5 0-8 1.5-11 5 1-5 4-10 11-11z" fill="currentColor"/></svg>'
    };


    /* ---------- Pienet apufunktiot ---------- */

    const app = document.getElementById("app");

    // Estää käyttäjien kirjoittamaa tekstiä muuttumasta HTML-koodiksi
    function escapeHtml(value) {
        const replacements = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
        return String(value ?? "").replace(/[&<>"']/g, character => replacements[character]);
    }

    function formatEuros(amount) {
        return amount.toLocaleString(locale(), { style: "currency", currency: "EUR" });
    }

    // Tasaeurot ilman senttejä, esim. 2 000 €
    function formatWholeEuros(amount) {
        return amount.toLocaleString(locale(), { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
    }

    function formatCount(number) {
        return new Intl.NumberFormat(locale(), { notation: "compact", maximumFractionDigits: 1 }).format(number || 0);
    }

    function formatDuration(seconds) {
        const total = Math.max(0, Math.round(seconds || 0));
        const minutes = Math.floor(total / 60);
        const rest = String(total % 60).padStart(2, "0");
        return minutes + ":" + rest;
    }

    function formatAge(days) {
        if (days < 1) return t("tänään");
        const d = Math.round(days);
        const isWeeks = d >= 7;
        const amount = isWeeks ? Math.round(d / 7) : d;
        // Intl hoitaa taivutuksen oikein kummallakin kielellä (esim. "3 päivää sitten", "3 days ago")
        return new Intl.RelativeTimeFormat(locale(), { numeric: "always" }).format(-amount, isWeeks ? "week" : "day");
    }

    function daysSince(isoDate) {
        return (Date.now() - new Date(isoDate).getTime()) / 86400000;
    }

    function currentMonthName() {
        return new Date().toLocaleDateString(locale(), { month: "long", year: "numeric" });
    }

    function daysLeftInMonth() {
        const today = new Date();
        const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
        return lastDay - today.getDate();
    }

    function getCreator(creatorId) {
        return state.creators[creatorId] || { name: t("Tuntematon tekijä"), hue: 220, subscribers: 0 };
    }

    function findVideo(videoId) {
        return state.videos.find(video => video.id === videoId);
    }

    function isOwnVideo(video) {
        return Boolean(state.user) && video.creator === state.user.id;
    }

    function showToast(message) {
        const toast = document.getElementById("toast");
        toast.textContent = message;
        toast.classList.add("show");
        clearTimeout(showToast.timer);
        showToast.timer = setTimeout(() => toast.classList.remove("show"), 3600);
    }

    // Varmistaa, että käyttäjä on kirjautunut. Jos ei ole, avaa kirjautumisikkunan.
    function requireLogin(message) {
        if (PREVIEW_MODE) {
            showToast(t("Luoma on vain luettava ennakkoversio; kirjautuminen ja tallentavat toiminnot on suljettu."));
            return false;
        }
        if (state.user) return true;
        showToast(message || t("Kirjaudu sisään jatkaaksesi."));
        openAuthModal("login");
        return false;
    }


    /* ---------- Supabase: yhteys ja tietojen haku ---------- */

    const isConfigured = !SUPABASE_URL.startsWith("LIITÄ") && !SUPABASE_KEY.startsWith("LIITÄ");
    const clientOptions = PREVIEW_MODE
        ? { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } }
        : {};
    const db = isConfigured && window.supabase
        ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, clientOptions)
        : null;

    // Muuttaa tietokannan videorivin sovelluksen käyttämään muotoon
    function videoFromRow(row) {
        return {
            id: row.id,
            title: row.title,
            description: row.description,
            prompt: row.prompt,
            tool: row.tool,
            creator: row.creator_id,
            kind: row.kind,
            url: row.url,
            storagePath: row.storage_path,
            thumbnail: row.thumbnail_url,
            seed: row.seed,
            duration: row.duration,
            views: row.views,
            likes: row.likes && row.likes[0] ? row.likes[0].count : 0,
            age: daysSince(row.created_at),
            isExample: false
        };
    }

    function addExampleContent() {
        Object.entries(EXAMPLE_CREATORS).forEach(([id, creator]) => {
            state.creators[id] = { ...creator };
        });
        EXAMPLE_VIDEOS.forEach(video => {
            state.videos.push({ ...video, kind: "demo", isExample: true });
        });
        EXAMPLE_TIPS.forEach(tip => state.tips.push({ ...tip }));
    }

    // Hakee kaikki julkiset tiedot sekä kirjautuneen käyttäjän tykkäykset ja tilaukset
    async function loadData() {
        state.creators = {};
        state.videos = [];
        state.tips = [];
        state.likedVideoIds = new Set();
        state.subscribedCreatorIds = new Set();
        state.loadError = "";

        if (db) {
            const [profiles, videos, subscriptions, tips] = await Promise.all([
                db.from("profiles").select("id, channel_name, bio, hue"),
                db.from("videos").select("*, likes(count)").order("created_at", { ascending: false }),
                db.from("subscriptions").select("subscriber_id, creator_id"),
                db.from("tips").select("creator_id, amount")
            ]);

            const failed = [profiles, videos, subscriptions, tips].find(result => result.error);
            if (failed) {
                console.error(failed.error);
                state.loadError = "Tietojen haku epäonnistui. Tarkista Supabase-asetukset ja että SQL-koodi on ajettu.";
            } else {
                profiles.data.forEach(profile => {
                    state.creators[profile.id] = { name: profile.channel_name, bio: profile.bio, hue: profile.hue, subscribers: 0 };
                });
                subscriptions.data.forEach(row => {
                    if (state.creators[row.creator_id]) state.creators[row.creator_id].subscribers += 1;
                    if (state.user && row.subscriber_id === state.user.id) state.subscribedCreatorIds.add(row.creator_id);
                });
                state.videos = videos.data.map(videoFromRow);
                state.tips = tips.data.map(row => ({ creator: row.creator_id, amount: row.amount }));

                if (state.user) {
                    const myLikes = await db.from("likes").select("video_id").eq("user_id", state.user.id);
                    if (!myLikes.error) myLikes.data.forEach(row => state.likedVideoIds.add(row.video_id));
                }
            }
        }

        addExampleContent();
        state.loading = false;
    }


    /* ---------- Kirjautuminen ---------- */

    let authMode = "login";

    function openAuthModal(mode) {
        if (PREVIEW_MODE) {
            showToast(t("Luoma on vain luettava ennakkoversio; kirjautuminen ja tallentavat toiminnot on suljettu."));
            return;
        }
        if (mode === "signup" && PREVIEW_MODE) {
            showToast(t("Rekisteröityminen on suljettu ennakkoversiossa."));
            return;
        }
        if (!db) {
            showToast(t("Kirjautuminen ei ole vielä käytössä: Supabase-avaimet puuttuvat."));
            return;
        }
        setAuthMode(mode);
        showAuthMessage("", "");
        document.getElementById("auth-modal").hidden = false;
        const firstField = { signup: "auth-channel", newpassword: "auth-password" }[mode] || "auth-email";
        document.getElementById(firstField).focus();
    }

    function closeAuthModal() {
        document.getElementById("auth-modal").hidden = true;
        document.getElementById("auth-password").value = "";
        document.getElementById("auth-password").type = "password";
        document.getElementById("password-toggle").textContent = t("Näytä");
        document.getElementById("auth-terms").checked = false;
        document.getElementById("auth-age").checked = false;
    }

    /* Ikkunan tilat:
       login = kirjautuminen, signup = uusi tili,
       reset = salasanan palautuslinkin tilaus, newpassword = uuden salasanan asetus linkin kautta */
    const AUTH_MODES = {
        login: { title: "Kirjaudu sisään", submit: "Kirjaudu" },
        signup: { title: "Luo tili", submit: "Luo tili" },
        reset: { title: "Palauta salasana", submit: "Lähetä palautuslinkki" },
        newpassword: { title: "Uusi salasana", submit: "Tallenna uusi salasana" }
    };

    function setAuthMode(mode) {
        if (mode === "signup" && PREVIEW_MODE) {
            showToast(t("Rekisteröityminen on suljettu ennakkoversiossa."));
            mode = "login";
        }
        authMode = AUTH_MODES[mode] ? mode : "login";
        const isSignup = authMode === "signup";
        const isNewPassword = authMode === "newpassword";
        const show = (id, visible) => { document.getElementById(id).hidden = !visible; };

        document.getElementById("auth-title").textContent = t(AUTH_MODES[authMode].title);
        document.getElementById("auth-submit").textContent = t(AUTH_MODES[authMode].submit);
        document.getElementById("auth-password-label").textContent = isNewPassword ? t("Uusi salasana") : t("Salasana");
        document.getElementById("auth-password").autocomplete = isSignup || isNewPassword ? "new-password" : "current-password";

        show("auth-tabs", authMode === "login" || isSignup);
        const signupTab = document.querySelector('[data-auth-mode="signup"]');
        if (signupTab) signupTab.hidden = PREVIEW_MODE;
        show("auth-channel-field", isSignup);
        show("auth-email-field", !isNewPassword);
        show("auth-password-field", authMode !== "reset");
        show("forgot-button", authMode === "login");
        show("password-rules", isSignup || isNewPassword);
        show("signup-checks", isSignup);
        show("back-to-login", authMode === "reset");

        updatePasswordRules();
        const toggle = document.getElementById("password-toggle");
        const isVisible = document.getElementById("auth-password").type === "text";
        toggle.textContent = isVisible ? t("Piilota") : t("Näytä");
        toggle.setAttribute("aria-label", isVisible ? t("Piilota salasana") : t("Näytä salasana"));
        document.querySelectorAll("[data-auth-mode]").forEach(button => {
            button.classList.toggle("active", button.dataset.authMode === authMode);
        });
    }

    /* Salasanan vaatimukset. Samat säännöt kannattaa pitää päällä myös Supabasessa. */
    const PASSWORD_RULES = {
        length: password => password.length >= MIN_PASSWORD_LENGTH,
        lower: password => /[a-zåäö]/.test(password),
        upper: password => /[A-ZÅÄÖ]/.test(password),
        number: password => /[0-9]/.test(password),
        symbol: password => /[^A-Za-z0-9åäöÅÄÖ\s]/.test(password)
    };

    function passwordIsStrong(password) {
        return Object.values(PASSWORD_RULES).every(rule => rule(password));
    }

    // Merkitsee täytetyt vaatimukset vihreällä väkäsellä kirjoittaessa
    function updatePasswordRules() {
        const password = document.getElementById("auth-password").value;
        document.querySelectorAll("#password-rules [data-rule]").forEach(item => {
            item.classList.toggle("ok", PASSWORD_RULES[item.dataset.rule](password));
        });
    }

    function togglePasswordVisibility() {
        const input = document.getElementById("auth-password");
        const button = document.getElementById("password-toggle");
        const show = input.type === "password";
        input.type = show ? "text" : "password";
        button.textContent = show ? t("Piilota") : t("Näytä");
        button.setAttribute("aria-label", show ? t("Piilota salasana") : t("Näytä salasana"));
    }

    function showAuthMessage(error, notice) {
        const errorElement = document.getElementById("auth-error");
        const noticeElement = document.getElementById("auth-notice");
        errorElement.hidden = !error;
        errorElement.textContent = error;
        noticeElement.hidden = !notice;
        noticeElement.textContent = notice;
    }

    // Muuttaa Supabasen englanninkieliset virheet ymmärrettäviksi
    function translateAuthError(error) {
        const message = (error && error.message || "").toLowerCase();
        if (message.includes("invalid login")) return t("Sähköposti tai salasana on väärin.");
        if (message.includes("email not confirmed")) return t("Vahvista ensin sähköpostisi. Linkki lähetettiin sinulle.");
        if (message.includes("already registered")) return t("Tällä sähköpostilla on jo tili. Kirjaudu sisään.");
        if (message.includes("different from the old")) return t("Uuden salasanan pitää olla eri kuin vanha.");
        if (message.includes("should contain")) {
            return message.includes("!@#")
                ? t("Salasanassa pitää olla pieni kirjain, iso kirjain, numero ja erikoismerkki (esim. ! tai ?).")
                : t("Salasanassa pitää olla pieni kirjain, iso kirjain ja numero.");
        }
        if (message.includes("weak") || message.includes("pwned") || message.includes("easy to guess")) {
            return t("Salasana on liian helppo arvata tai se on löytynyt tietovuodosta. Keksi toinen.");
        }
        if (message.includes("password")) return t("Salasana ei kelpaa. Käytä vähintään {count} merkkiä.", { count: MIN_PASSWORD_LENGTH });
        if (message.includes("rate limit")) return t("Liian monta yritystä. Odota hetki ja yritä uudelleen.");
        return t("Jokin meni vikaan. Yritä uudelleen.");
    }

    async function submitAuthForm(event) {
        event.preventDefault();
        if (authMode === "signup" && PREVIEW_MODE) {
            showAuthMessage(t("Rekisteröityminen on suljettu ennakkoversiossa."), "");
            return;
        }
        const email = document.getElementById("auth-email").value.trim();
        const password = document.getElementById("auth-password").value;
        const channelName = document.getElementById("auth-channel").value.trim();

        if (authMode === "newpassword") return saveNewPassword(password);

        if (authMode === "signup" && !channelName) return showAuthMessage(t("Anna kanavallesi nimi."), "");
        if (!/^\S+@\S+\.\S+$/.test(email)) return showAuthMessage(t("Anna kelvollinen sähköpostiosoite."), "");
        if (authMode === "reset") return sendPasswordReset(email);
        if (password.length < MIN_PASSWORD_LENGTH) return showAuthMessage(t("Salasanassa pitää olla vähintään {count} merkkiä.", { count: MIN_PASSWORD_LENGTH }), "");
        if (authMode === "signup") {
            if (!passwordIsStrong(password)) return showAuthMessage(t("Salasanasta puuttuu vielä jotain. Katso lista salasanan alla."), "");
            if (!document.getElementById("auth-terms").checked) return showAuthMessage(t("Hyväksy säännöt ja tietosuojaseloste."), "");
            if (!document.getElementById("auth-age").checked) return showAuthMessage(t("Palvelun käyttö vaatii, että olet vähintään 14-vuotias."), "");
        }

        const submitButton = document.getElementById("auth-submit");
        submitButton.disabled = true;
        showAuthMessage("", "");

        if (authMode === "signup") {
            const { data, error } = await db.auth.signUp({
                email: email,
                password: password,
                options: {
                    // Hyväksyntä ja ikävahvistus tallennetaan tilin tietoihin todisteeksi
                    data: {
                        channel_name: channelName,
                        terms_accepted_at: new Date().toISOString(),
                        age_confirmed_14: true
                    },
                    emailRedirectTo: window.location.origin + window.location.pathname
                }
            });
            if (error) {
                showAuthMessage(translateAuthError(error), "");
            } else if (!data.session) {
                showAuthMessage("", t("Melkein valmista! Lähetimme vahvistuslinkin osoitteeseen {email}. Avaa se, niin tilisi aktivoituu.", { email: email }));
            } else {
                closeAuthModal();
                showToast(t("Tervetuloa, {name}!", { name: channelName }));
            }
        } else {
            const { error } = await db.auth.signInWithPassword({ email: email, password: password });
            if (error) {
                showAuthMessage(translateAuthError(error), "");
            } else {
                closeAuthModal();
                showToast(t("Kirjauduit sisään."));
            }
        }

        submitButton.disabled = false;
    }

    // Lähettää linkin, jolla salasanan voi vaihtaa. Viesti on sama, oli tiliä tai ei,
    // jottei kukaan voi tällä selvittää, kenellä on tili.
    async function sendPasswordReset(email) {
        const submitButton = document.getElementById("auth-submit");
        submitButton.disabled = true;
        const { error } = await db.auth.resetPasswordForEmail(email, {
            redirectTo: window.location.origin + window.location.pathname
        });
        submitButton.disabled = false;
        if (error) {
            showAuthMessage(translateAuthError(error), "");
        } else {
            showAuthMessage("", t("Jos osoitteella on tili, lähetimme siihen linkin salasanan vaihtamiseen."));
        }
    }

    // Ajetaan, kun käyttäjä on avannut sähköpostin palautuslinkin
    async function saveNewPassword(password) {
        if (!passwordIsStrong(password)) {
            return showAuthMessage(t("Salasanasta puuttuu vielä jotain. Katso lista salasanan alla."), "");
        }
        const submitButton = document.getElementById("auth-submit");
        submitButton.disabled = true;
        const { error } = await db.auth.updateUser({ password: password });
        submitButton.disabled = false;
        if (error) {
            showAuthMessage(translateAuthError(error), "");
        } else {
            closeAuthModal();
            showToast(t("Salasana vaihdettu."));
        }
    }

    async function logOut() {
        closeAccountMenu();
        await db.auth.signOut();
        showToast(t("Kirjauduit ulos."));
    }

    // Päivittää yläpalkin: Kirjaudu-painike tai oma tili -valikko
    function renderAccountArea() {
        const loginButton = document.getElementById("login-button");
        const accountWrap = document.getElementById("account-wrap");

        if (PREVIEW_MODE) {
            loginButton.hidden = true;
            accountWrap.hidden = true;
            return;
        }

        if (!state.user) {
            loginButton.hidden = false;
            accountWrap.hidden = true;
            return;
        }

        const profile = getCreator(state.user.id);
        const accountButton = document.getElementById("account-button");
        loginButton.hidden = true;
        accountWrap.hidden = false;
        accountButton.textContent = (profile.name || "?")[0].toUpperCase();
        accountButton.style.background = `hsl(${Number(profile.hue) || 260},60%,45%)`;
        document.getElementById("account-name").textContent = profile.name;
        document.getElementById("account-email").textContent = state.user.email;
        document.getElementById("my-channel-link").href = "#c-" + state.user.id;
    }

    function toggleAccountMenu() {
        const menu = document.getElementById("account-menu");
        menu.hidden = !menu.hidden;
        document.getElementById("account-button").setAttribute("aria-expanded", String(!menu.hidden));
    }

    function closeAccountMenu() {
        document.getElementById("account-menu").hidden = true;
        document.getElementById("account-button").setAttribute("aria-expanded", "false");
    }


    /* ---------- Esimerkkivideoiden animaatio ----------
       Videot, joilla ei ole omaa tiedostoa, näytetään koodilla piirrettynä maisemana. */

    function createRandom(seed) {
        let value = (seed * 7919) % 2147483646 + 1;
        return function () {
            value = (value * 16807) % 2147483647;
            return value / 2147483647;
        };
    }

    function drawScene(canvas, seed, time) {
        const ctx = canvas.getContext("2d");
        const width = canvas.width;
        const height = canvas.height;
        const random = createRandom(seed);
        const hue = random() * 360;
        const isNight = seed % 3 === 0;

        // Taivas
        const sky = ctx.createLinearGradient(0, 0, 0, height);
        sky.addColorStop(0, `hsl(${hue}, ${isNight ? 45 : 72}%, ${isNight ? 11 : 60}%)`);
        sky.addColorStop(1, `hsl(${hue + 50}, ${isNight ? 50 : 85}%, ${isNight ? 30 : 88}%)`);
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, width, height);

        // Tähdet yöllä
        if (isNight) {
            ctx.fillStyle = "#fff";
            for (let i = 0; i < 70; i++) {
                const starX = random() * width;
                const starY = random() * height * 0.55;
                ctx.globalAlpha = 0.35 + 0.45 * (0.5 + 0.5 * Math.sin(time * 2 + i));
                ctx.fillRect(starX, starY, width / 500 + 1, width / 500 + 1);
            }
            ctx.globalAlpha = 1;
        }

        // Aurinko tai kuu
        const sunX = width * (0.25 + 0.5 * random()) + Math.sin(time * 0.12) * width * 0.04;
        const sunY = height * (0.26 + 0.16 * random()) + Math.sin(time * 0.2) * height * 0.015;
        ctx.fillStyle = isNight ? "rgba(255,255,255,.08)" : "rgba(255,255,255,.25)";
        ctx.beginPath();
        ctx.arc(sunX, sunY, height * 0.18, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = isNight ? `hsla(${hue + 20}, 40%, 92%, .95)` : `hsla(${hue + 30}, 100%, 96%, .95)`;
        ctx.beginPath();
        ctx.arc(sunX, sunY, height * 0.11, 0, Math.PI * 2);
        ctx.fill();

        // Neljä liikkuvaa mäkikerrosta
        for (let layer = 0; layer < 4; layer++) {
            const baseY = height * (0.5 + layer * 0.12);
            const amplitude = height * (0.05 + random() * 0.07);
            const waveA = 1 + random() * 2;
            const waveB = 3 + random() * 4;
            const speed = (layer + 1) * 0.05;
            const phase = random() * 7;
            const lightness = isNight ? 24 - layer * 5 : 62 - layer * 12;

            ctx.fillStyle = `hsl(${hue + 20 + layer * 12}, ${isNight ? 30 : 45}%, ${lightness}%)`;
            ctx.beginPath();
            ctx.moveTo(0, height);
            for (let x = 0; x <= width + 1; x += width / 80) {
                const angle = (x / width) * Math.PI * 2;
                const wave = Math.sin(angle * waveA + phase + time * speed) * 0.7
                    + Math.sin(angle * waveB + phase * 2 + time * speed * 1.7) * 0.3;
                ctx.lineTo(x, baseY - amplitude * wave);
            }
            ctx.lineTo(width, height);
            ctx.fill();
        }
    }

    const thumbnailCache = {};

    function getThumbnail(seed) {
        if (!thumbnailCache[seed]) {
            const canvas = document.createElement("canvas");
            canvas.width = 480;
            canvas.height = 270;
            drawScene(canvas, seed, 3);
            thumbnailCache[seed] = canvas.toDataURL("image/jpeg", 0.82);
        }
        return thumbnailCache[seed];
    }

    // Isompi kuva etusivun nostovideolle, jotta se pysyy tarkkana
    // Oikealla videolla on oma pikkukuva, esimerkeillä piirretty maisema
    function thumbnailSrc(video) {
        return video.thumbnail || getThumbnail(video.seed);
    }

    const heroImageCache = {};

    function getHeroImage(seed) {
        if (!heroImageCache[seed]) {
            const canvas = document.createElement("canvas");
            canvas.width = 1400;
            canvas.height = 600;
            drawScene(canvas, seed, 3);
            heroImageCache[seed] = canvas.toDataURL("image/jpeg", 0.86);
        }
        return heroImageCache[seed];
    }


    /* ---------- Suositukset ja ansiot ---------- */

    function recommendationScore(video) {
        const likedVideos = state.videos.filter(v => state.likedVideoIds.has(v.id));
        let score = Math.log10((video.views || 0) + 10) * 10;
        score += (video.likes || 0) / ((video.views || 0) + 1) * 200;
        score -= (video.age || 0) * 0.6;
        if (state.subscribedCreatorIds.has(video.creator)) score += 8;
        if (likedVideos.some(v => v.tool === video.tool)) score += 4;
        if (!video.isExample) score += 20;   // oikeat videot ennen esimerkkejä
        if (isOwnVideo(video)) score += 30;
        return score;
    }

    function calculateEarnings() {
        const byCreator = {};

        function entryFor(creatorId) {
            if (!byCreator[creatorId]) {
                byCreator[creatorId] = { id: creatorId, videos: 0, views: 0, tips: 0 };
            }
            return byCreator[creatorId];
        }

        state.videos.forEach(video => {
            const entry = entryFor(video.creator);
            entry.videos += 1;
            entry.views += video.views || 0;
        });

        state.tips.forEach(tip => {
            entryFor(tip.creator).tips += tip.amount;
        });

        const entries = Object.values(byCreator);
        const totalViews = entries.reduce((sum, entry) => sum + entry.views, 0) || 1;

        return entries
            .map(entry => {
                const fromTips = entry.tips * CREATOR_SHARE;
                const fromPool = MONTHLY_POOL * entry.views / totalViews;
                return { ...entry, fromTips, fromPool, total: fromTips + fromPool };
            })
            .sort((a, b) => b.total - a.total);
    }


    /* ---------- HTML-palat ---------- */

    function avatarHtml(creatorId, className = "avatar") {
        const creator = getCreator(creatorId);
        const initial = escapeHtml((creator.name || "?")[0].toUpperCase());
        return `<span class="${className}" style="background:hsl(${Number(creator.hue) || 0},60%,45%)">${initial}</span>`;
    }

    function aiBadgeHtml(video) {
        return `<span class="ai-badge"><i class="ai-dot"></i>AI · ${escapeHtml(t(video.tool))}</span>`;
    }

    function durationHtml(video) {
        return video.duration ? `<span class="duration">${formatDuration(video.duration)}</span>` : "";
    }

    function exampleTagHtml(video) {
        return video.isExample ? `<span class="example-tag">${t("esimerkki")}</span>` : "";
    }

    function videoCardHtml(video) {
        const creator = getCreator(video.creator);
        return `
      <a class="card" href="#v-${escapeHtml(video.id)}">
        <div class="thumb">
          <img src="${escapeHtml(thumbnailSrc(video))}" alt="" loading="lazy">
          ${aiBadgeHtml(video)}
          ${durationHtml(video)}
        </div>
        <div class="card-info">
          ${avatarHtml(video.creator)}
          <div>
            <h3>${escapeHtml(video.title)}</h3>
            <div class="meta">
              ${escapeHtml(creator.name)}${exampleTagHtml(video)}<br>
              <span data-views="${escapeHtml(video.id)}">${formatCount(video.views)}</span> ${t("katselua")} · ${formatAge(video.age || 0)}
            </div>
          </div>
        </div>
      </a>`;
    }

    // Otsikon viimeinen sana näytetään liukuvärillä
    function accentLastWordHtml(text) {
        const words = String(text).trim().split(" ");
        if (words.length < 2) return `<span class="gradient-text">${escapeHtml(text)}</span>`;
        const last = words.pop();
        return `${escapeHtml(words.join(" "))} <span class="gradient-text">${escapeHtml(last)}</span>`;
    }

    function statsHtml() {
        const totalViews = state.videos.reduce((sum, video) => sum + video.views, 0);
        const creatorCount = new Set(state.videos.map(video => video.creator)).size;
        const items = [
            { icon: ICONS.play, value: formatCount(state.videos.length), label: t("AI-videota") },
            { icon: ICONS.subscriptions, value: formatCount(creatorCount), label: t("Tekijää") },
            { icon: ICONS.fire, value: formatCount(totalViews), label: t("Katselua") },
            { icon: ICONS.money, value: formatWholeEuros(MONTHLY_POOL), label: t("Kuukauden potti") }
        ];
        const itemsHtml = items.map(item => `
      <div class="stat">
        <span class="stat-icon">${item.icon}</span>
        <div><div class="stat-value">${item.value}</div><div class="stat-label">${item.label}</div></div>
      </div>`).join("");
        return `<section class="stats">${itemsHtml}</section>`;
    }

    function heroHtml(video) {
        const creator = getCreator(video.creator);
        return `
      <section class="hero">
        <img class="hero-image" src="${escapeHtml(video.thumbnail || getHeroImage(video.seed))}" alt="">
        <div class="hero-content">
          <span class="hero-tag"><span class="ai-dot"></span>${t("Nyt nousussa")}</span>
          <div class="hero-chips">
            <span>AI · ${escapeHtml(t(video.tool))}</span>
            <span>${escapeHtml(creator.name)}</span>
          </div>
          <h1>${accentLastWordHtml(video.title)}</h1>
          ${video.description ? `<p>${escapeHtml(video.description)}</p>` : ""}
          <div class="hero-actions">
            <a class="pill accent" href="#v-${escapeHtml(video.id)}">${ICONS.play} ${t("Katso nyt")}</a>
            <a class="pill glass" href="#c-${escapeHtml(video.creator)}">${t("Kanava")}</a>
          </div>
        </div>
      </section>`;
    }

    function filterChipsHtml() {
        const usedTools = TOOLS.filter(tool => state.videos.some(video => video.tool === tool));
        const options = ["Kaikki", ...usedTools];
        const buttons = options.map(tool => {
            const activeClass = state.toolFilter === tool ? " active" : "";
            return `<button class="chip${activeClass}" data-tool="${escapeHtml(tool)}">${escapeHtml(t(tool))}</button>`;
        });
        return `<div class="chips" role="group" aria-label="${t("Suodata työkalun mukaan")}">${buttons.join("")}</div>`;
    }


    /* ---------- Teema (vaalea / tumma) ---------- */

    const themeButton = document.getElementById("theme-button");

    function getCurrentTheme() {
        const chosen = document.documentElement.dataset.theme;
        return chosen || "dark";   // tumma on oletus
    }

    function updateThemeButton() {
        const isDark = getCurrentTheme() === "dark";
        themeButton.innerHTML = isDark ? ICONS.sun : ICONS.moon;
        themeButton.title = isDark ? t("Vaihda vaaleaan tilaan") : t("Vaihda tummaan tilaan");
    }

    function toggleTheme() {
        const newTheme = getCurrentTheme() === "dark" ? "light" : "dark";
        document.documentElement.dataset.theme = newTheme;
        try {
            localStorage.setItem(THEME_KEY, newTheme);
        } catch (error) {
            // Selain ei salli tallennusta: teema vaihtuu silti tälle käynnille
        }
        updateThemeButton();
    }


    /* ---------- Sivuvalikko ---------- */

    function isMobile() {
        return window.matchMedia("(max-width: 800px)").matches;
    }

    function toggleSidebar() {
        if (isMobile()) {
            document.body.classList.toggle("sidebar-open");
        } else {
            document.body.classList.toggle("sidebar-small");
        }
    }

    function navLinkHtml(hash, icon, label, isActive) {
        return `<a href="#${hash}" class="${isActive ? "active" : ""}">${icon}<span>${label}</span></a>`;
    }

    function renderSidebar(page) {
        const subscribed = [...state.subscribedCreatorIds].filter(id => state.creators[id]);

        let subscriptionLinks;
        if (!state.user) {
            subscriptionLinks = `<p class="meta nav-note">${t("Kirjaudu sisään, niin näet tilaamasi kanavat täällä.")}</p>`;
        } else if (subscribed.length) {
            subscriptionLinks = subscribed.map(id => `<a href="#c-${escapeHtml(id)}">${avatarHtml(id, "nav-avatar")}<span>${escapeHtml(getCreator(id).name)}</span></a>`).join("");
        } else {
            subscriptionLinks = `<p class="meta nav-note">${t("Et ole vielä tilannut kanavia.")}</p>`;
        }

        document.getElementById("nav").innerHTML = `
      ${navLinkHtml("", ICONS.home, t("Etusivu"), page === "home")}
      ${navLinkHtml("suosituimmat", ICONS.fire, t("Suosituimmat"), page === "suosituimmat")}
      ${navLinkHtml("tilaukset", ICONS.subscriptions, t("Tilaukset"), page === "tilaukset")}
      ${navLinkHtml("tykatyt", ICONS.heart, t("Tykätyt"), page === "tykatyt")}
      <hr>
      ${navLinkHtml("ansiot", ICONS.money, t("Ansiot"), page === "ansiot")}
      ${navLinkHtml("saannot", ICONS.shield, t("Säännöt"), page === "saannot")}
      <div class="nav-extra">
        <hr>
        <div class="nav-heading">${t("Tilaukset")}</div>
        ${subscriptionLinks}
        <hr>
        <p class="meta nav-note">${t("Luoma on kehitysvaiheessa. Tipit ovat demoa, eikä oikeaa rahaa liiku vielä.")}</p>
      </div>`;
    }


    /* ---------- Videosoitin ---------- */

    let stopCurrentPlayer = function () { };

    // Katselu lasketaan vain kirjautuneelle ja muun kuin oman videon katsojalle.
    // Tietokanta tarkistaa saman ja laskee saman katsojan vain kerran päivässä.
    async function addView(video) {
        if (PREVIEW_MODE || !state.user || isOwnVideo(video) || video.isExample) return;
        const { data: counted, error } = await db.rpc("increment_views", { target_video: video.id });
        if (error || !counted) return;

        video.views = (video.views || 0) + 1;
        document.querySelectorAll(`[data-views="${video.id}"]`).forEach(element => {
            element.textContent = formatCount(video.views);
        });
    }

    // Esimerkkivideo tai linkki: piirretty animaatio omilla ohjaimilla
    function mountAnimatedPlayer(container, video) {
        const externalNotice = video.kind === "link"
            ? `<div class="external"><div>
           <p>${t("Tämä video on julkaistu ulkoisessa palvelussa.")}</p>
           <a href="${escapeHtml(video.url)}" target="_blank" rel="noopener noreferrer">${t("Katso alkuperäinen ↗")}</a>
         </div></div>`
            : "";

        container.innerHTML = `
      <canvas></canvas>
      <div class="controls">
        <button class="play-toggle" aria-label="${t("Toista tai pysäytä")}"></button>
        <div class="progress"><b class="progress-fill"></b></div>
        <time></time>
      </div>
      <button class="big-play play-toggle" aria-label="${t("Toista")}">${ICONS.play}</button>
      ${externalNotice}`;

        const canvas = container.querySelector("canvas");
        const playButton = container.querySelector(".controls .play-toggle");
        const bigPlayButton = container.querySelector(".big-play");
        const progressBar = container.querySelector(".progress");
        const progressFill = container.querySelector(".progress-fill");
        const timeLabel = container.querySelector("time");
        const length = video.duration || 45;

        let time = 0;
        let playing = video.kind !== "link";
        let lastFrame = 0;
        let frameRequest = 0;
        let viewCounted = false;

        // Linkkivideon katselu lasketaan, kun käyttäjä avaa alkuperäisen
        const externalLink = container.querySelector(".external a");
        if (externalLink) {
            externalLink.addEventListener("click", () => {
                if (!viewCounted) {
                    viewCounted = true;
                    addView(video);
                }
            });
        }

        if (playing) {
            viewCounted = true;
            addView(video);
        }

        function resizeCanvas() {
            const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
            canvas.width = Math.max(320, Math.round(container.clientWidth * pixelRatio));
            canvas.height = Math.round(canvas.width * 9 / 16);
            drawScene(canvas, video.seed, time);
        }

        function updateControls() {
            playButton.innerHTML = playing ? ICONS.pause : ICONS.play;
            bigPlayButton.hidden = playing || time > 0;
            progressFill.style.width = (time / length * 100) + "%";
            timeLabel.textContent = formatDuration(time) + " / " + formatDuration(length);
        }

        function nextFrame(timestamp) {
            if (playing) {
                const elapsed = (timestamp - (lastFrame || timestamp)) / 1000;
                time += Math.min(0.1, elapsed);
                if (time >= length) {
                    time = length;
                    playing = false;
                }
            }
            lastFrame = timestamp;
            drawScene(canvas, video.seed, time);
            updateControls();
            frameRequest = requestAnimationFrame(nextFrame);
        }

        function togglePlay() {
            if (time >= length) time = 0;
            playing = !playing;
            lastFrame = 0;
            if (playing && !viewCounted) {
                viewCounted = true;
                addView(video);
            }
        }

        function seek(event) {
            const box = progressBar.getBoundingClientRect();
            const position = (event.clientX - box.left) / box.width;
            time = length * Math.min(1, Math.max(0, position));
        }

        const resizeObserver = new ResizeObserver(resizeCanvas);
        resizeObserver.observe(container);

        container.querySelectorAll(".play-toggle").forEach(button => button.addEventListener("click", togglePlay));
        canvas.addEventListener("click", togglePlay);
        progressBar.addEventListener("click", seek);

        frameRequest = requestAnimationFrame(nextFrame);

        stopCurrentPlayer = () => {
            cancelAnimationFrame(frameRequest);
            resizeObserver.disconnect();
        };
    }

    // Ladattu videotiedosto: selaimen oma soitin
    function mountFilePlayer(container, video) {
        container.innerHTML = `<video controls playsinline preload="metadata" controlslist="nodownload"></video>`;
        const element = container.querySelector("video");
        element.src = video.url;
        if (video.thumbnail) element.poster = video.thumbnail;
        element.addEventListener("play", () => addView(video), { once: true });
        stopCurrentPlayer = () => element.pause();
    }

    function mountPlayer(container, video) {
        stopCurrentPlayer();
        if (video.kind === "file") {
            mountFilePlayer(container, video);
        } else {
            mountAnimatedPlayer(container, video);
        }
    }


    /* ---------- Videolistat ---------- */

    function applyFilters(videos) {
        const search = state.searchText.toLowerCase();
        return videos.filter(video => {
            const toolMatches = state.toolFilter === "Kaikki" || video.tool === state.toolFilter;
            const searchable = [video.title, video.tool, getCreator(video.creator).name, video.description].join(" ").toLowerCase();
            const searchMatches = !search || searchable.includes(search);
            return toolMatches && searchMatches;
        });
    }

    function renderVideoList(title, subtitle, videos, emptyMessage, featured) {
        const visible = applyFilters(videos);
        const isFiltering = state.searchText || state.toolFilter !== "Kaikki";

        const content = visible.length
            ? `<div class="grid">${visible.map(videoCardHtml).join("")}</div>`
            : `<div class="empty">${isFiltering ? t("Ei osumia. Kokeile toista hakua tai työkalua.") : emptyMessage}</div>`;

        const errorNote = state.loadError ? `<div class="empty">${escapeHtml(t(state.loadError))}</div><br>` : "";

        app.innerHTML = `
      ${errorNote}
      ${featured ? heroHtml(featured) + statsHtml() : ""}
      ${filterChipsHtml()}
      <div class="section-head"><h2>${accentLastWordHtml(title)}</h2><span>${escapeHtml(subtitle)}</span></div>
      ${content}
      <p class="footnote">${t("Kaikki videot on tehty tekoälyllä, ja jokaisessa näkyy käytetty työkalu. Esimerkiksi merkityt kanavat ovat keksittyjä.")}</p>`;

        app.querySelectorAll("[data-tool]").forEach(button => {
            button.addEventListener("click", () => {
                state.toolFilter = button.dataset.tool;
                render({ keepScroll: true });
            });
        });
    }

    function renderHomePage() {
        const sorted = [...state.videos].sort((a, b) => recommendationScore(b) - recommendationScore(a));
        if (state.searchText) {
            renderVideoList(t("Hakutulokset: {query}", { query: state.searchText }), "", sorted, t("Ei vielä videoita."));
        } else {
            // Nostovideo näytetään vain, kun mitään ei ole suodatettu
            const featured = state.toolFilter === "Kaikki" ? sorted[0] : null;
            renderVideoList(t("Suosittua sinulle"), t("Tilaamiesi kanavien ja suosion mukaan"), sorted, t("Ei vielä videoita."), featured);
        }
    }

    function renderPopularPage() {
        const sorted = [...state.videos].sort((a, b) => b.views - a.views);
        renderVideoList(t("Suosituimmat"), t("Eniten katsotut"), sorted, t("Ei vielä videoita."));
    }

    function renderSubscriptionsPage() {
        const videos = state.videos
            .filter(video => state.subscribedCreatorIds.has(video.creator))
            .sort((a, b) => (a.age || 0) - (b.age || 0));
        const emptyMessage = state.user
            ? t("Et ole vielä tilannut kanavia. Paina videon alla Tilaa.")
            : t("Kirjaudu sisään, niin näet tilaamiesi kanavien videot.");
        renderVideoList(t("Tilaukset"), t("Tilaamiesi kanavien uusimmat"), videos, emptyMessage);
    }

    function renderLikedPage() {
        const videos = state.videos.filter(video => state.likedVideoIds.has(video.id));
        const emptyMessage = state.user ? t("Et ole vielä tykännyt videoista.") : t("Kirjaudu sisään, niin näet tykkäämäsi videot.");
        renderVideoList(t("Tykätyt videot"), "", videos, emptyMessage);
    }


    /* ---------- Tykkäykset, tilaukset ja tipit ---------- */

    async function toggleLike(video) {
        if (!requireLogin(t("Kirjaudu sisään tykätäksesi videosta."))) return;

        const wasLiked = state.likedVideoIds.has(video.id);

        // Päivitetään näkymä heti, ja tallennetaan taustalla
        if (wasLiked) {
            state.likedVideoIds.delete(video.id);
            video.likes -= 1;
        } else {
            state.likedVideoIds.add(video.id);
            video.likes += 1;
        }

        if (video.isExample) return;

        const result = wasLiked
            ? await db.from("likes").delete().match({ user_id: state.user.id, video_id: video.id })
            : await db.from("likes").insert({ user_id: state.user.id, video_id: video.id });

        if (result.error) {
            console.error(result.error);
            showToast(t("Tykkäystä ei voitu tallentaa."));
        }
    }

    async function toggleSubscription(creatorId) {
        if (!requireLogin(t("Kirjaudu sisään tilataksesi kanavan."))) return;
        if (creatorId === state.user.id) {
            showToast(t("Et voi tilata omaa kanavaasi."));
            return;
        }

        const creator = getCreator(creatorId);
        const wasSubscribed = state.subscribedCreatorIds.has(creatorId);

        if (wasSubscribed) {
            state.subscribedCreatorIds.delete(creatorId);
            creator.subscribers -= 1;
            showToast(t("Tilaus peruttu."));
        } else {
            state.subscribedCreatorIds.add(creatorId);
            creator.subscribers += 1;
            showToast(t("Tilasit kanavan {name}.", { name: creator.name }));
        }

        if (creator.isExample) return;

        const result = wasSubscribed
            ? await db.from("subscriptions").delete().match({ subscriber_id: state.user.id, creator_id: creatorId })
            : await db.from("subscriptions").insert({ subscriber_id: state.user.id, creator_id: creatorId });

        if (result.error) {
            console.error(result.error);
            showToast(t("Tilausta ei voitu tallentaa."));
        }
    }

    async function giveTip(video, amount) {
        if (!requireLogin(t("Kirjaudu sisään antaaksesi tipin."))) return;
        if (isOwnVideo(video)) {
            showToast(t("Et voi tipata omaa videotasi."));
            return;
        }

        state.tips.push({ creator: video.creator, amount: amount });
        const name = getCreator(video.creator).name;
        showToast(t("Kiitos! {name} saa {amount} (demo, rahaa ei siirry).", { name: name, amount: formatEuros(amount * CREATOR_SHARE) }));
    }

    async function shareCurrentPage() {
        try {
            await navigator.clipboard.writeText(window.location.href);
            showToast(t("Linkki kopioitu."));
        } catch (error) {
            showToast(t("Kopioi linkki osoiteriviltä."));
        }
    }

    // Ilmoitus tallentuu tietokantaan. Sen näkee vain ylläpito Supabasesta.
    async function reportVideo(video) {
        if (PREVIEW_MODE) {
            showToast(t("Ilmoitukset eivät ole vielä käytössä tässä ennakkoversiossa."));
            return;
        }
        if (!requireLogin(t("Kirjaudu sisään ilmoittaaksesi videosta."))) return;
        if (!video.isExample) {
            const { error } = await db.from("reports").insert({ video_id: video.id, reporter_id: state.user.id });
            if (error && error.code === "23505") {
                showToast(t("Olet jo ilmoittanut tästä videosta."));
                return;
            }
            if (error) {
                console.error(error);
                showToast(t("Ilmoitusta ei voitu lähettää."));
                return;
            }
        }
        showToast(t("Ilmoitus vastaanotettu. Moderaattori tarkistaa videon."));
    }

    async function deleteVideo(video) {
        // Remove the public object first. If storage refuses, keep the video row
        // so the owner can retry instead of leaving an untracked public file.
        if (video.storagePath && !(await removeStoredFiles(video))) {
            showToast(t("Tallennetun videon poistaminen epäonnistui."));
            return;
        }
        const { error } = await db.from("videos").delete().eq("id", video.id);
        if (error) {
            console.error(error);
            showToast(t("Videota ei voitu poistaa."));
            return;
        }
        state.videos = state.videos.filter(other => other.id !== video.id);
        showToast(t("Video poistettu."));
        window.location.hash = "";
    }


    /* ---------- Katselusivu ---------- */

    function getRecommendations(video) {
        return state.videos
            .filter(other => other.id !== video.id)
            .sort((a, b) => {
                const sameCreator = (b.creator === video.creator) - (a.creator === video.creator);
                const sameTool = (b.tool === video.tool) - (a.tool === video.tool);
                return sameCreator || sameTool || recommendationScore(b) - recommendationScore(a);
            })
            .slice(0, 10);
    }

    function recommendationHtml(video) {
        return `
      <a class="rec-item" href="#v-${escapeHtml(video.id)}">
        <div class="thumb">
          <img src="${escapeHtml(thumbnailSrc(video))}" alt="" loading="lazy">
          ${durationHtml(video)}
        </div>
        <div>
          <h3>${escapeHtml(video.title)}</h3>
          <div class="meta">${escapeHtml(getCreator(video.creator).name)}<br>${formatCount(video.views)} ${t("katselua")} · AI · ${escapeHtml(t(video.tool))}</div>
        </div>
      </a>`;
    }

    // Kanavan tiedot ja painikkeet videon alla
    function renderVideoActions(video) {
        const creator = getCreator(video.creator);
        const isSubscribed = state.subscribedCreatorIds.has(video.creator);
        const isLiked = state.likedVideoIds.has(video.id);
        const ownVideo = isOwnVideo(video);

        const subscribeButton = ownVideo
            ? ""
            : `<button class="pill ${isSubscribed ? "" : "dark"}" id="subscribe-button">${isSubscribed ? t("Tilattu") : t("Tilaa")}</button>`;
        const deleteButton = ownVideo ? `<button class="pill" id="delete-button">${t("Poista")}</button>` : "";

        const actions = document.getElementById("actions");
        actions.innerHTML = `
      <a class="channel-link" href="#c-${escapeHtml(video.creator)}">
        ${avatarHtml(video.creator)}
        <span><b>${escapeHtml(creator.name)}</b><br><span class="meta">${t("{count} tilaajaa", { count: formatCount(creator.subscribers) })}</span></span>
      </a>
      ${subscribeButton}
      <button class="pill ${isLiked ? "accent" : ""}" id="like-button">${ICONS.heartSmall} ${formatCount(video.likes)}</button>
      <button class="pill" id="share-button">${ICONS.share} ${t("Jaa")}</button>
      <button class="pill" id="report-button">${ICONS.flag} ${t("Ilmoita")}</button>
      ${deleteButton}`;

        if (!ownVideo) {
            document.getElementById("subscribe-button").addEventListener("click", async () => {
                await toggleSubscription(video.creator);
                renderVideoActions(video);
                renderSidebar("v");
            });
        }

        document.getElementById("like-button").addEventListener("click", async () => {
            await toggleLike(video);
            renderVideoActions(video);
        });

        document.getElementById("share-button").addEventListener("click", shareCurrentPage);

        document.getElementById("report-button").addEventListener("click", () => reportVideo(video));

        // Poisto vaatii kaksi painallusta, ettei video poistu vahingossa
        const deleteElement = document.getElementById("delete-button");
        if (deleteElement) {
            deleteElement.addEventListener("click", () => {
                if (deleteElement.dataset.confirm) {
                    deleteVideo(video);
                } else {
                    deleteElement.dataset.confirm = "yes";
                    deleteElement.textContent = t("Vahvista poisto");
                }
            });
        }
    }

    function renderWatchPage(videoId) {
        const video = findVideo(videoId);
        if (!video) {
            app.innerHTML = `<div class="empty">${state.loading ? t("Ladataan…") : t('Videota ei löytynyt. <a href="#">Etusivulle</a>')}</div>`;
            return;
        }

        const promptHtml = video.prompt ? `<p class="meta">${t("Kehote")}: “${escapeHtml(video.prompt)}”</p>` : "";
        const tipButtons = [1, 3, 5].map(amount => `<button class="pill accent" data-tip="${amount}">${amount} €</button>`).join("");

        app.innerHTML = `
      <div class="watch">
        <div>
          <div class="player" id="player"></div>
          <h1 class="video-title">${escapeHtml(video.title)}</h1>
          <div class="actions" id="actions"></div>

          <div class="description">
            <div class="description-head">
              <span class="ai-label"><i class="ai-dot"></i>${t("AI-luotu")} · ${escapeHtml(t(video.tool))}</span>
              <span><span data-views="${escapeHtml(video.id)}">${formatCount(video.views)}</span> ${t("katselua")} · ${formatAge(video.age || 0)}</span>
              ${exampleTagHtml(video)}
            </div>
            ${video.description ? `<p>${escapeHtml(video.description)}</p>` : ""}
            ${promptHtml}
            <p class="meta">${t("Tämä video on tehty tekoälyllä. Tekijä on vahvistanut, ettei videossa esiinny tunnistettavia oikeita ihmisiä ilman lupaa.")}</p>
          </div>

          <div class="tip-box">
            <b>${t("Tue tekijää")}</b>
            <span class="meta">${t("Tekijä saa 90 %")}</span>
            ${tipButtons}
          </div>
        </div>

        <aside class="recommendations">
          ${getRecommendations(video).map(recommendationHtml).join("")}
        </aside>
      </div>`;

        renderVideoActions(video);
        mountPlayer(document.getElementById("player"), video);

        app.querySelectorAll("[data-tip]").forEach(button => {
            button.addEventListener("click", () => giveTip(video, Number(button.dataset.tip)));
        });
    }


    /* ---------- Kanavasivu ---------- */

    function renderChannelPage(creatorId) {
        if (!state.creators[creatorId]) {
            app.innerHTML = `<div class="empty">${state.loading ? t("Ladataan…") : t('Kanavaa ei löytynyt. <a href="#">Etusivulle</a>')}</div>`;
            return;
        }

        const creator = getCreator(creatorId);
        const videos = state.videos.filter(video => video.creator === creatorId);
        const earnings = calculateEarnings().find(entry => entry.id === creatorId);
        const isSubscribed = state.subscribedCreatorIds.has(creatorId);
        const isMine = state.user && state.user.id === creatorId;
        const hue = Number(creator.hue) || 0;

        const headButton = isMine
            ? `<a class="pill" href="#profiili">${t("Muokkaa profiilia")}</a>`
            : `<button class="pill ${isSubscribed ? "" : "dark"}" id="channel-subscribe">${isSubscribed ? t("Tilattu") : t("Tilaa")}</button>`;

        const emptyMessage = isMine
            ? t('Et ole vielä julkaissut videoita. <a href="#lataa">Lataa ensimmäinen.</a>')
            : t("Kanavalla ei ole vielä videoita.");

        const videoList = videos.length
            ? `<div class="grid">${videos.map(videoCardHtml).join("")}</div>`
            : `<div class="empty">${emptyMessage}</div>`;

        app.innerHTML = `
      <div class="banner" style="background:linear-gradient(120deg,hsl(${hue},60%,40%),hsl(${hue + 50},65%,55%))"></div>
      <div class="channel-head">
        ${avatarHtml(creatorId)}
        <div class="channel-text">
          <h1>${escapeHtml(creator.name)}</h1>
          <p class="meta">${t("{subscribers} tilaajaa · {videos} videota · tämän kuun ansiot {earnings} (demo)", {
            subscribers: formatCount(creator.subscribers),
            videos: videos.length,
            earnings: formatEuros(earnings ? earnings.total : 0)
        })}</p>
          <p>${escapeHtml(creator.bio || "")}</p>
        </div>
        ${headButton}
      </div>
      ${videoList}`;

        const subscribeButton = document.getElementById("channel-subscribe");
        if (subscribeButton) {
            subscribeButton.addEventListener("click", async () => {
                await toggleSubscription(creatorId);
                render({ keepScroll: true });
            });
        }
    }


    /* ---------- Profiilin muokkaus ---------- */

    function renderProfilePage() {
        if (PREVIEW_MODE) {
            app.innerHTML = `<div class="empty">${t("Profiili- ja tilitoiminnot eivät ole käytössä ennakkoversiossa.")}</div>`;
            return;
        }
        if (!state.user) {
            app.innerHTML = `<div class="empty">${t("Kirjaudu sisään muokataksesi profiilia.")}</div>`;
            if (!state.loading) openAuthModal("login");   // ei avata ennen kuin kirjautuminen on tarkistettu
            return;
        }

        const profile = getCreator(state.user.id);
        const deletionNote = SERVER_ACCOUNT_DELETION_READY
            ? ""
            : `<p class="meta">${t("Tilin poisto ei ole käytössä ennen kuin palvelinpuolen tiedostojen poisto on valmis.")}</p>`;

        app.innerHTML = `
      <h1 class="page-title">${t("Oma")} <span class="gradient-text">${t("profiili")}</span></h1>
      <p class="meta intro">${t("Kanavan nimi ja kuvaus näkyvät kaikille. Sähköpostiosoitteesi ei näy muille.")}</p>

      <form class="form" id="profile-form" novalidate>
        <label>${t("Sähköposti")}<input type="text" value="${escapeHtml(state.user.email)}" disabled></label>
        <label>${t("Kanavan nimi")}<input id="profile-name" type="text" maxlength="40" value="${escapeHtml(profile.name)}"></label>
        <label>${t("Kanavan kuvaus")}<textarea id="profile-bio" maxlength="300">${escapeHtml(profile.bio || "")}</textarea></label>
        <label>${t("Kanavan väri")}<input id="profile-hue" type="range" min="0" max="359" value="${Number(profile.hue) || 0}"></label>
        <p class="error" id="profile-error" hidden></p>
        <div><button class="pill accent" type="submit">${t("Tallenna")}</button></div>
      </form>

      <section class="danger-zone">
        <h2>${t("Poista tili")}</h2>
        <p class="meta">${t("Poistaa pysyvästi tilisi, kanavasi, videosi, tykkäyksesi ja tilauksesi. Tätä ei voi perua.")}</p>
            ${deletionNote}
            <button class="pill" id="delete-account-button" ${SERVER_ACCOUNT_DELETION_READY ? "" : "disabled"}>${t("Poista tili")}</button>
      </section>`;

        document.getElementById("profile-form").addEventListener("submit", saveProfile);
        document.getElementById("delete-account-button").addEventListener("click", deleteAccount);
    }

    async function saveProfile(event) {
        event.preventDefault();
        const name = document.getElementById("profile-name").value.trim();
        const bio = document.getElementById("profile-bio").value.trim();
        const hue = Number(document.getElementById("profile-hue").value);
        const errorElement = document.getElementById("profile-error");

        if (!name) {
            errorElement.hidden = false;
            errorElement.textContent = t("Anna kanavallesi nimi.");
            return;
        }

        const { error } = await db.from("profiles").update({ channel_name: name, bio: bio, hue: hue }).eq("id", state.user.id);
        if (error) {
            console.error(error);
            errorElement.hidden = false;
            errorElement.textContent = t("Tallennus epäonnistui. Yritä uudelleen.");
            return;
        }

        Object.assign(getCreator(state.user.id), { name: name, bio: bio, hue: hue });
        renderAccountArea();
        showToast(t("Profiili tallennettu."));
        window.location.hash = "c-" + state.user.id;
    }


    // Ensimmäinen painallus kysyy varmistuksen, toinen poistaa tilin
    async function deleteAccount(event) {
        if (!SERVER_ACCOUNT_DELETION_READY) {
            showToast(t("Tilin poisto ei ole käytössä ennen kuin palvelinpuolen tiedostojen poisto on valmis."));
            return;
        }
        const button = event.currentTarget;
        if (!button.dataset.confirm) {
            button.dataset.confirm = "yes";
            button.classList.add("warn");
            button.textContent = t("Vahvista: poista tili pysyvästi");
            return;
        }

        button.disabled = true;

        // Poista kaikki käyttäjän tiedostot erissä. Älä poista auth-tiliä, jos
        // listaus tai tiedostojen poisto epäonnistuu: muuten julkisia orpotiedostoja jää.
        const storage = db.storage.from(STORAGE_BUCKET);
        let cleanupPasses = 0;
        while (true) {
            cleanupPasses += 1;
            if (cleanupPasses > 100) {
                button.disabled = false;
                showToast(t("Tallennettujen videoiden poistaminen epäonnistui. Tiliä ei poistettu."));
                return;
            }
            const { data: files, error: listError } = await storage.list(state.user.id, { limit: 100 });
            if (listError) {
                console.error(listError);
                button.disabled = false;
                showToast(t("Tallennettujen videoiden poistaminen epäonnistui. Tiliä ei poistettu."));
                return;
            }
            if (!files || files.length === 0) break;

            const { error: removeError } = await storage.remove(files.map(file => `${state.user.id}/${file.name}`));
            if (removeError) {
                console.error(removeError);
                button.disabled = false;
                showToast(t("Tallennettujen videoiden poistaminen epäonnistui. Tiliä ei poistettu."));
                return;
            }
        }

        const { error } = await db.rpc("delete_own_account");
        if (error) {
            console.error(error);
            button.disabled = false;
            showToast(t("Tilin poisto epäonnistui. Yritä uudelleen."));
            return;
        }

        await db.auth.signOut();
        showToast(t("Tilisi ja kaikki tietosi on poistettu."));
        window.location.hash = "";
    }


    /* ---------- Ansiot-sivu ---------- */

    function renderEarningsPage() {
        const earnings = calculateEarnings();
        const highest = Math.max(1, ...earnings.map(entry => entry.total));
        const grandTotal = earnings.reduce((sum, entry) => sum + entry.total, 0);

        const rows = earnings.map(entry => `
      <tr>
        <td>
          <a href="#c-${escapeHtml(entry.id)}">${escapeHtml(getCreator(entry.id).name)}</a>
          <div class="bar"><b class="bar-fill" style="width:${entry.total / highest * 100}%"></b></div>
        </td>
        <td>${entry.videos}</td>
        <td>${formatCount(entry.views)}</td>
        <td>${formatEuros(entry.tips)}</td>
        <td>${formatEuros(entry.fromTips)}</td>
        <td>${formatEuros(entry.fromPool)}</td>
        <td><b>${formatEuros(entry.total)}</b></td>
      </tr>`).join("");

        app.innerHTML = `
      <h1 class="page-title">${t("Näin tekijät")} <span class="gradient-text">${t("ansaitsevat")}</span></h1>
      <p class="meta">${t("Demo: luvut ovat kuvitteellisia, eikä oikeaa rahaa liiku vielä.")}</p>

      <div class="boxes">
        <div class="box pool">
          <div>${t("Palkintopotti, {month}", { month: escapeHtml(currentMonthName()) })}</div>
          <div class="pool-amount">${formatWholeEuros(MONTHLY_POOL)}</div>
          <p>${t("Jaetaan katselujen mukaan. Kuukautta jäljellä {days} pv.", { days: daysLeftInMonth() })}</p>
        </div>
        <div class="box">
          <h2>${t("1. Katsojien tipit")}</h2>
          <p>${t("Katsoja voi antaa videolle 1, 3 tai 5 euron tipin. Tekijä saa 90 %, alusta pitää 10 % maksuliikenteen ja ylläpidon kuluihin.")}</p>
        </div>
        <div class="box">
          <h2>${t("2. Kuukauden palkintopotti")}</h2>
          <p>${t("Alusta varaa joka kuukausi potin mainos- ja tilaustuloista. Se jaetaan tekijöille sen mukaan, kuinka suuri osa katseluista on heidän videoillaan.")}</p>
        </div>
      </div>

      <h2>${t("Tekijöille yhteensä {amount}", { amount: formatEuros(grandTotal) })}</h2>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>${["Tekijä", "Videot", "Katselut", "Tipit", "Tekijälle 90 %", "Potista", "Yhteensä"].map(heading => `<th>${t(heading)}</th>`).join("")}</tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>`;
    }


    /* ---------- Säännöt-sivu ---------- */

    function renderRulesPage() {
        app.innerHTML = `
      <h1 class="page-title gradient-text">${t("Säännöt")}</h1>
      <p class="meta intro">${t("Tekoälyvideot ovat tervetulleita, kun ne on merkitty rehellisesti eivätkä ne vahingoita ketään.")}</p>
      <ol class="rules">
        <li>${t("<b>Jokainen video merkitään tekoälyn tekemäksi.</b> Merkintää ei voi poistaa, ja latauksessa kerrotaan käytetty työkalu.")}</li>
        <li>${t("<b>Ei deepfakeja oikeista ihmisistä.</b> Tunnistettavaa oikeaa henkilöä ei saa esittää ilman hänen kirjallista lupaansa. Tämä koskee myös julkisuuden henkilöitä.")}</li>
        <li>${t("<b>Ei harhaanjohtavia ”uutisia”.</b> Videot, jotka esittävät keksittyjä tapahtumia ikään kuin todellisina, poistetaan.")}</li>
        <li>${t("<b>Videot tehdään muualla.</b> Luoma ei generoi videoita itse, vaan tekijät lataavat valmiin videon tai linkin. Näin alusta pysyy kevyenä ja tulot voidaan ohjata tekijöille.")}</li>
        <li>${t("<b>Tekijänoikeudet.</b> Lataa vain videoita, joihin sinulla on oikeudet ja joiden työkalun ehdot sallivat julkaisun.")}</li>
        <li>${t("<b>Ilmoita epäilyttävästä.</b> Jokaisen videon alla on Ilmoita-painike. Moderaattori tarkistaa ilmoitukset.")}</li>
        <li>${t("<b>Ikäraja.</b> Tilin voi luoda 14 vuotta täyttänyt. Ansioiden nostaminen vaatii 18 vuoden iän.")}</li>
      </ol>
      <p class="meta">${t('Lue myös <a class="text-link" href="#tietosuoja">tietosuojaseloste</a>.')}</p>`;
    }

    /* ---------- Tietosuojaseloste ----------
       Luonnos: tarkistetaan ja täydennetään yhteystiedoilla ennen oikeaa julkaisua. */

    function renderPrivacyPage() {
        app.innerHTML = `
      <h1 class="page-title gradient-text">${t("Tietosuojaseloste")}</h1>
      <p class="meta intro">${t("Keräämme vain sen, mitä palvelun käyttö vaatii. Emme myy tietojasi emmekä näytä seurantaan perustuvia mainoksia.")}</p>
      <ol class="rules">
        <li>${t("<b>Mitä tietoja tallennetaan.</b> Sähköpostiosoite, kanavan nimi, lataamasi videot, tykkäykset, tilaukset, tipit ja ilmoitukset, katsomasi videot päivän tarkkuudella (jotta katselut lasketaan reilusti) sekä aika, jolloin hyväksyit säännöt.")}</li>
        <li>${t("<b>Salasana.</b> Salasanasi salataan kirjautumispalvelussa. Kukaan, ei myöskään ylläpito, näe sitä.")}</li>
        <li>${t("<b>Miksi.</b> Tietoja käytetään vain tilisi ylläpitoon, videoiden näyttämiseen ja tekijöiden ansioiden laskemiseen.")}</li>
        <li>${t("<b>Missä tiedot ovat.</b> Tiedot säilytetään Supabase-palvelussa. Pääsy on rajattu niin, että voit muuttaa vain omia tietojasi.")}</li>
        <li>${t("<b>Maksut.</b> Kun rahansiirrot otetaan käyttöön, maksukortti- ja pankkitiedot käsittelee Stripe. Ne eivät tallennu Luomaan.")}</li>
        <li>${t("<b>Selaimeen tallennettava tieto.</b> Selaimesi muistaa valitsemasi vaalean tai tumman tilan, kielen ja kirjautumisesi. Seurantaevästeitä ei käytetä.")}</li>
        <li>${t("<b>Oikeutesi.</b> Voit katsoa, korjata ja poistaa tietosi. Kanavan nimen voi muuttaa profiilisivulla ja videot voi poistaa itse. Koko tilin voi poistaa profiilisivulla.")}</li>
      </ol>`;
    }


    /* ---------- Latauslomake ----------
       Tekijä voi ladata oman videotiedoston (Supabase Storage) tai lisätä linkin.
       Tiedosto menee käyttäjän omaan kansioon: videos/<käyttäjän tunnus>/<videon tunnus>.mp4 */

    const MAX_FILE_MB = 50;   // Supabasen ilmaisen tason enimmäiskoko yhdelle tiedostolle
    const VIDEO_TYPES = { "video/mp4": "mp4", "video/webm": "webm", "video/quicktime": "mov" };
    const STORAGE_BUCKET = "videos";

    // Valitun tiedoston tiedot: tiedosto, kesto ja pikkukuva
    let selectedFile = null;

    function renderUploadPage() {
        if (PREVIEW_MODE) {
            app.innerHTML = `<div class="empty"><b>${t("Videolataukset ovat suljettuina ennakkoversiossa.")}</b><p>${t("Älä lähetä oikeita videoita tai henkilötietoja ennen kuin palvelun suojaus, ilmoitusten käsittely ja käyttöehdot ovat valmiit.")}</p></div>`;
            return;
        }
        if (!state.user) {
            app.innerHTML = `<div class="empty">${t("Kirjaudu sisään ladataksesi videoita.")}</div>`;
            if (!state.loading) openAuthModal("login");   // ei avata ennen kuin kirjautuminen on tarkistettu
            return;
        }

        selectedFile = null;
        const toolOptions = TOOLS.map(tool => `<option value="${escapeHtml(tool)}">${escapeHtml(t(tool))}</option>`).join("");

        app.innerHTML = `
      <h1 class="page-title">${t("Lataa")} <span class="gradient-text">video</span></h1>
      <p class="meta intro">${t("Tee video valitsemallasi tekoälytyökalulla ja lataa valmis tiedosto tähän. Voit myös lisätä linkin videoon, joka on jo julkaistu muualla.")}</p>

      <form class="form" id="upload-form" novalidate>
        <div class="upload-mode" role="group">
          <button type="button" class="chip active" data-upload-mode="file">${t("Videotiedosto")}</button>
          <button type="button" class="chip" data-upload-mode="link">${t("Linkki")}</button>
        </div>

        <div id="file-fields">
          <label class="drop-zone" id="drop-zone">
            <input id="file-input" type="file" accept="${Object.keys(VIDEO_TYPES).join(",")}">
            <span class="drop-text" id="drop-text">
              <b>${t("Valitse video tai raahaa se tähän")}</b>
              <span class="hint">${t("MP4, WebM tai MOV, enintään {size} Mt", { size: MAX_FILE_MB })}</span>
            </span>
            <img class="drop-preview" id="drop-preview" alt="" hidden>
          </label>
        </div>

        <label id="link-fields" hidden>${t("Videon osoite")}<input id="url-input" type="url" placeholder="https://…"></label>

        <label>${t("Otsikko")}<input id="title-input" type="text" maxlength="90"></label>
        <label>${t("Kuvaus")}<textarea id="description-input" maxlength="600"></textarea></label>
        <label>${t("Millä tekoälytyökalulla video tehtiin?")}
          <select id="tool-input"><option value="">${t("Valitse työkalu")}</option>${toolOptions}</select>
        </label>
        <label>${t("Kehote")} <span class="hint">${t("Vapaaehtoinen. Kerro, millä kehotteella video syntyi.")}</span><input id="prompt-input" type="text" maxlength="300"></label>

        <label class="check"><input type="checkbox" checked disabled>${t("Video on tehty tekoälyllä, ja siihen lisätään pysyvä AI-merkintä.")}</label>
        <label class="check"><input type="checkbox" id="no-real-people">${t("Videossa ei esiinny tunnistettavia oikeita ihmisiä ilman heidän lupaansa.")}</label>
        <label class="check"><input type="checkbox" id="has-rights">${t("Minulla on oikeus julkaista tämä video.")}</label>

        <div class="upload-progress" id="upload-progress" hidden>
          <div class="bar"><b class="bar-fill" id="upload-bar"></b></div>
          <span class="meta" id="upload-status"></span>
        </div>
        <p class="error" id="form-error" hidden></p>
        <div><button class="pill accent" id="publish-button" type="submit">${t("Julkaise")}</button></div>
      </form>`;

        app.querySelectorAll("[data-upload-mode]").forEach(button => {
            button.addEventListener("click", () => setUploadMode(button.dataset.uploadMode));
        });
        document.getElementById("file-input").addEventListener("change", event => chooseFile(event.target.files[0]));
        setupDropZone();
        document.getElementById("upload-form").addEventListener("submit", publishVideo);
    }

    function getUploadMode() {
        return document.getElementById("link-fields").hidden ? "file" : "link";
    }

    function setUploadMode(mode) {
        document.getElementById("file-fields").hidden = mode !== "file";
        document.getElementById("link-fields").hidden = mode !== "link";
        app.querySelectorAll("[data-upload-mode]").forEach(button => {
            button.classList.toggle("active", button.dataset.uploadMode === mode);
        });
        showFormError("");
    }

    function setupDropZone() {
        const zone = document.getElementById("drop-zone");
        zone.addEventListener("dragover", event => {
            event.preventDefault();
            zone.classList.add("dragging");
        });
        zone.addEventListener("dragleave", () => zone.classList.remove("dragging"));
        zone.addEventListener("drop", event => {
            event.preventDefault();
            zone.classList.remove("dragging");
            chooseFile(event.dataTransfer.files[0]);
        });
    }

    // Tarkistaa tiedoston ja tekee siitä pikkukuvan ja keston ennen latausta
    async function chooseFile(file) {
        selectedFile = null;
        const preview = document.getElementById("drop-preview");
        const text = document.getElementById("drop-text");
        preview.hidden = true;
        text.hidden = false;
        if (!file) return;

        if (!VIDEO_TYPES[file.type]) return showFormError(t("Tiedoston pitää olla MP4-, WebM- tai MOV-video."));
        if (file.size > MAX_FILE_MB * 1024 * 1024) return showFormError(t("Video on liian suuri. Enimmäiskoko on {size} Mt.", { size: MAX_FILE_MB }));
        showFormError("");

        try {
            const info = await readVideoInfo(file);
            selectedFile = { file: file, duration: info.duration, thumbnail: info.thumbnail };
            preview.src = URL.createObjectURL(info.thumbnail);
            preview.hidden = false;
            text.hidden = true;
            const titleInput = document.getElementById("title-input");
            if (!titleInput.value) titleInput.value = file.name.replace(/\.[^.]+$/, "").slice(0, 90);
        } catch (error) {
            console.error(error);
            showFormError(t("Videota ei voitu lukea. Kokeile toista tiedostoa."));
        }
    }

    // Avaa videon piilossa, lukee keston ja ottaa kuvan noin sekunnin kohdalta
    function readVideoInfo(file) {
        return new Promise((resolve, reject) => {
            const url = URL.createObjectURL(file);
            const video = document.createElement("video");
            video.muted = true;
            video.playsInline = true;
            video.preload = "auto";
            video.src = url;

            video.addEventListener("error", () => reject(new Error("video error")));
            video.addEventListener("loadedmetadata", () => {
                video.currentTime = Math.min(1, (video.duration || 0) / 3);
            });
            video.addEventListener("seeked", () => {
                const canvas = document.createElement("canvas");
                const width = 640;
                canvas.width = width;
                canvas.height = Math.round(width * (video.videoHeight || 9) / (video.videoWidth || 16));
                canvas.getContext("2d").drawImage(video, 0, 0, canvas.width, canvas.height);
                canvas.toBlob(blob => {
                    URL.revokeObjectURL(url);
                    if (blob) resolve({ duration: video.duration, thumbnail: blob });
                    else reject(new Error("thumbnail failed"));
                }, "image/jpeg", 0.85);
            }, { once: true });
        });
    }

    function showFormError(message) {
        const errorElement = document.getElementById("form-error");
        errorElement.hidden = !message;
        errorElement.textContent = message || "";
    }

    function showUploadProgress(percent, status) {
        document.getElementById("upload-progress").hidden = false;
        document.getElementById("upload-bar").style.width = percent + "%";
        document.getElementById("upload-status").textContent = status;
    }

    function validateUpload(form) {
        if (form.mode === "file" && !selectedFile) return t("Valitse ladattava video.");
        if (form.mode === "link" && !/^https:\/\/\S+$/.test(form.url)) return t("Anna https-alkuinen osoite.");
        if (!form.title) return t("Anna videolle otsikko.");
        if (!form.tool) return t("Kerro, millä työkalulla video tehtiin.");
        if (!form.noRealPeople || !form.hasRights) return t("Vahvista molemmat kohdat ennen julkaisua.");
        return "";
    }

    // Lataa tiedoston suoraan Supabaseen, jotta edistymisen voi näyttää prosentteina
    async function uploadWithProgress(path, file, onProgress) {
        const { data } = await db.auth.getSession();
        const token = data.session ? data.session.access_token : "";

        return new Promise((resolve, reject) => {
            const request = new XMLHttpRequest();
            request.open("POST", `${SUPABASE_URL}/storage/v1/object/${STORAGE_BUCKET}/${path}`);
            request.setRequestHeader("Authorization", "Bearer " + token);
            request.setRequestHeader("apikey", SUPABASE_KEY);
            request.setRequestHeader("Content-Type", file.type);
            request.setRequestHeader("x-upsert", "false");
            request.upload.addEventListener("progress", event => {
                if (event.lengthComputable) onProgress(Math.round(event.loaded / event.total * 100));
            });
            request.addEventListener("load", () => {
                if (request.status >= 200 && request.status < 300) resolve();
                else reject(new Error("upload failed: " + request.status + " " + request.responseText));
            });
            request.addEventListener("error", () => reject(new Error("network error")));
            request.send(file);
        });
    }

    function publicUrl(path) {
        return db.storage.from(STORAGE_BUCKET).getPublicUrl(path).data.publicUrl;
    }

    // Lataa videon ja pikkukuvan. Palauttaa tietokantaan tallennettavat kentät.
    async function uploadSelectedFile() {
        const videoId = crypto.randomUUID();
        const folder = state.user.id;
        const videoPath = `${folder}/${videoId}.${VIDEO_TYPES[selectedFile.file.type]}`;
        const thumbnailPath = `${folder}/${videoId}.jpg`;

        await uploadWithProgress(videoPath, selectedFile.file, percent => {
            showUploadProgress(percent, t("Ladataan videota… {percent} %", { percent: percent }));
        });

        showUploadProgress(100, t("Tallennetaan pikkukuvaa…"));
        const { error } = await db.storage.from(STORAGE_BUCKET).upload(thumbnailPath, selectedFile.thumbnail, { contentType: "image/jpeg" });
        if (error) console.error(error);   // pikkukuva ei ole pakollinen

        return {
            kind: "file",
            url: publicUrl(videoPath),
            storage_path: videoPath,
            thumbnail_url: error ? null : publicUrl(thumbnailPath),
            duration: Math.round(selectedFile.duration || 0)
        };
    }

    async function publishVideo(event) {
        event.preventDefault();
        if (PREVIEW_MODE) {
            showToast(t("Videolataukset ovat suljettuina ennakkoversiossa."));
            return;
        }

        const form = {
            mode: getUploadMode(),
            url: document.getElementById("url-input").value.trim(),
            title: document.getElementById("title-input").value.trim(),
            description: document.getElementById("description-input").value.trim(),
            tool: document.getElementById("tool-input").value,
            prompt: document.getElementById("prompt-input").value.trim(),
            noRealPeople: document.getElementById("no-real-people").checked,
            hasRights: document.getElementById("has-rights").checked
        };

        const error = validateUpload(form);
        showFormError(error);
        if (error) return;

        const publishButton = document.getElementById("publish-button");
        publishButton.disabled = true;
        publishButton.textContent = t("Julkaistaan…");

        let media = { kind: "link", url: form.url };
        try {
            if (form.mode === "file") media = await uploadSelectedFile();
        } catch (uploadError) {
            console.error(uploadError);
            showFormError(t("Videon lataus epäonnistui. Tarkista yhteys ja yritä uudelleen."));
            publishButton.disabled = false;
            publishButton.textContent = t("Julkaise");
            return;
        }

        const { data, error: saveError } = await db
            .from("videos")
            .insert({
                creator_id: state.user.id,
                title: form.title,
                description: form.description,
                prompt: form.prompt,
                tool: form.tool,
                seed: Math.floor(Math.random() * 900) + 10,
                ...media
            })
            .select("*, likes(count)")
            .single();

        if (saveError) {
            console.error(saveError);
            if (media.storage_path) await removeStoredFiles({ storagePath: media.storage_path, thumbnail: media.thumbnail_url });
            showFormError(t("Julkaisu epäonnistui. Yritä uudelleen."));
            publishButton.disabled = false;
            publishButton.textContent = t("Julkaise");
            return;
        }

        state.videos.unshift(videoFromRow(data));
        showToast(t("Video julkaistu!"));
        window.location.hash = "v-" + data.id;
    }

    // Poistaa videon tiedostot tallennustilasta (video ja pikkukuva)
    async function removeStoredFiles(video) {
        const marker = `/storage/v1/object/public/${STORAGE_BUCKET}/`;
        const paths = [video.storagePath];
        if (video.thumbnail && video.thumbnail.includes(marker)) paths.push(video.thumbnail.split(marker)[1]);
        const uniquePaths = [...new Set(paths.filter(Boolean))];
        if (!uniquePaths.length) return true;
        const { error } = await db.storage.from(STORAGE_BUCKET).remove(uniquePaths);
        if (error) {
            console.error(error);
            return false;
        }
        return true;
    }


    /* ---------- Sivujen vaihto ---------- */

    function readRoute() {
        const hash = decodeURIComponent(window.location.hash.slice(1));
        if (hash.startsWith("v-")) return { page: "v", id: hash.slice(2) };
        if (hash.startsWith("c-")) return { page: "c", id: hash.slice(2) };
        return { page: hash || "home", id: null };
    }

    const PAGES = {
        home: renderHomePage,
        suosituimmat: renderPopularPage,
        tilaukset: renderSubscriptionsPage,
        tykatyt: renderLikedPage,
        ansiot: renderEarningsPage,
        saannot: renderRulesPage,
        lataa: renderUploadPage,
        profiili: renderProfilePage,
        tietosuoja: renderPrivacyPage
    };

    function render(options = {}) {
        stopCurrentPlayer();
        const route = readRoute();

        renderSidebar(route.page);
        renderAccountArea();
        document.body.classList.remove("sidebar-open");

        if (route.page === "v") {
            renderWatchPage(route.id);
        } else if (route.page === "c") {
            renderChannelPage(route.id);
        } else {
            const renderPage = PAGES[route.page] || renderHomePage;
            renderPage();
        }

        if (!options.keepScroll) window.scrollTo(0, 0);
    }


    /* ---------- Tapahtumat ja käynnistys ---------- */

    function runSearch(event) {
        event.preventDefault();
        state.searchText = document.getElementById("search-input").value.trim();
        const onHomePage = !window.location.hash || window.location.hash === "#";
        if (onHomePage) {
            render();
        } else {
            window.location.hash = "";
        }
    }

    function clearSearchWhenEmpty(event) {
        if (!event.target.value && state.searchText) {
            state.searchText = "";
            render({ keepScroll: true });
        }
    }

    function bindEvents() {
        document.getElementById("search-form").addEventListener("submit", runSearch);
        document.getElementById("search-input").addEventListener("input", clearSearchWhenEmpty);
        document.getElementById("menu-button").addEventListener("click", toggleSidebar);
        document.getElementById("scrim").addEventListener("click", () => document.body.classList.remove("sidebar-open"));
        themeButton.addEventListener("click", toggleTheme);
        document.getElementById("language-select").addEventListener("change", event => changeLanguage(event.target.value));
        window.addEventListener("hashchange", () => render());

        // Kirjautuminen
        document.getElementById("login-button").addEventListener("click", () => openAuthModal("login"));
        document.getElementById("auth-close").addEventListener("click", closeAuthModal);
        document.getElementById("auth-form").addEventListener("submit", submitAuthForm);
        document.getElementById("auth-password").addEventListener("input", updatePasswordRules);
        document.getElementById("password-toggle").addEventListener("click", togglePasswordVisibility);
        document.getElementById("forgot-button").addEventListener("click", () => {
            setAuthMode("reset");
            showAuthMessage("", "");
        });
        document.getElementById("back-to-login").addEventListener("click", () => {
            setAuthMode("login");
            showAuthMessage("", "");
        });
        document.querySelectorAll("[data-auth-mode]").forEach(button => {
            button.addEventListener("click", () => {
                setAuthMode(button.dataset.authMode);
                showAuthMessage("", "");
            });
        });
        document.getElementById("auth-modal").addEventListener("click", event => {
            if (event.target.id === "auth-modal") closeAuthModal();
        });

        // Oma tili -valikko
        document.getElementById("account-button").addEventListener("click", toggleAccountMenu);
        document.getElementById("logout-button").addEventListener("click", logOut);
        document.getElementById("account-menu").addEventListener("click", event => {
            if (event.target.tagName === "A") closeAccountMenu();
        });
        document.addEventListener("click", event => {
            if (!event.target.closest("#account-wrap")) closeAccountMenu();
        });

        document.addEventListener("keydown", event => {
            if (event.key === "Escape") {
                closeAuthModal();
                closeAccountMenu();
            }
        });
    }

    async function start() {
        bindEvents();
        translateStaticTexts();
        updateThemeButton();
        render();

        if (PREVIEW_MODE) {
            state.user = null;
            await loadData();
            if (!db) state.loadError = "Supabase-yhteys ei ole käytössä, joten näytetään vain esimerkkivideot.";
            render({ keepScroll: true });
            return;
        }

        if (!db) {
            await loadData();
            state.loadError = "Supabase-yhteys ei ole käytössä, joten näytetään vain esimerkkivideot.";
            render({ keepScroll: true });
            return;
        }

        // Kun kirjautumistila muuttuu (sisään, ulos, sähköpostin vahvistus), haetaan tiedot uudelleen
        let lastUserId;
        db.auth.onAuthStateChange((event, session) => {
            // Käyttäjä tuli sähköpostin palautuslinkistä: kysytään uusi salasana
            if (event === "PASSWORD_RECOVERY") {
                setTimeout(() => openAuthModal("newpassword"), 0);
            }

            const user = session ? session.user : null;
            const userId = user ? user.id : null;
            if (userId === lastUserId) return;
            lastUserId = userId;
            state.user = user;
            // Odotetaan hetki, ettei Supabasen omaa käsittelyä estetä
            setTimeout(async () => {
                await loadData();
                render({ keepScroll: true });
            }, 0);
        });
    }

    start();
})();

