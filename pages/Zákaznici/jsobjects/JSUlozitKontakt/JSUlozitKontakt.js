export default {

    // ======================================
    // NOVÝ ZÁKAZNÍK
    // ======================================

    async novyZakaznik() {

        try {

            await storeValue("novyZakaznik", true);

            await storeValue("oznacenyZakaznikId", null);

            await this.resetFormular();

            await showModal(modZakaznik.name);

        } catch (error) {

            showAlert(
                "Chyba pri otvorení formulára: " + error.message,
                "error"
            );

        }

    },


    // ======================================
    // OTVORENIE EXISTUJÚCEHO ZÁKAZNÍKA
    // ======================================

    async otvorZakaznika(zakaznikId) {

        try {

            if (!zakaznikId) {
                showAlert("Nie je vybraný zákazník", "warning");
                return;
            }

            await storeValue("oznacenyZakaznikId", zakaznikId);

            await storeValue("novyZakaznik", false);

            await this.resetFormular();

            await showModal(modZakaznik.name);

        } catch (error) {

            showAlert(
                "Chyba pri otvorení zákazníka: " + error.message,
                "error"
            );

        }

    },


    // ======================================
    // RESET FORMULÁRA
    // ======================================

    async resetFormular() {

        const polia = [
            "inpPriezvisko",
            "inpMeno",
            "inpUlica",
            "inpMesto",
            "inpPSC",
            "inpTelefon",
            "inpEmail",
            "inpFirma",
            "inpOP"
        ];

        for (const pole of polia) {
            await resetWidget(pole);
        }

    },


    // ======================================
    // ULOŽENIE ZÁKAZNÍKA
    // ======================================

    async ulozitZakaznika() {

        try {

            // Kontrola povinných údajov

            if (
                !inpPriezvisko.text?.trim() &&
                !inpFirma.text?.trim()
            ) {

                showAlert(
                    "Vyplň priezvisko alebo názov firmy",
                    "warning"
                );

                return;
            }

            let ulozeneId;

            // ==================================
            // NOVÝ ZÁKAZNÍK - INSERT
            // ==================================

            if (appsmith.store.novyZakaznik === true) {

                const vysledok = await insertZakaznik.run();

                ulozeneId = vysledok?.[0]?.zakaznik_id;

            }

            // ==================================
            // EXISTUJÚCI ZÁKAZNÍK - UPDATE
            // ==================================

            else {

                const zakaznikId =
                    appsmith.store.oznacenyZakaznikId;

                if (!zakaznikId) {

                    showAlert(
                        "Nie je vybraný zákazník",
                        "warning"
                    );

                    return;
                }

                const vysledok = await updateZakaznik.run();

                ulozeneId = vysledok?.[0]?.zakaznik_id;

            }

            // ==================================
            // KONTROLA ULOŽENIA
            // ==================================

            if (!ulozeneId) {

                throw new Error(
                    "Databáza nepotvrdila uloženie zákazníka"
                );

            }

            // Zapamätáme si uloženého zákazníka

            await storeValue(
                "oznacenyZakaznikId",
                ulozeneId
            );

            // Obnovíme tabuľku

            await getZakaznici.run();

            // Prepneme do režimu editácie

            await storeValue(
                "novyZakaznik",
                false
            );

            // Zatvoríme modal

            await closeModal(modZakaznik.name);

            // Potvrdenie

            showAlert(
                "Zákazník bol úspešne uložený",
                "success"
            );

        } catch (error) {

            showAlert(
                "Chyba pri ukladaní: " + error.message,
                "error"
            );

        }

    }

};