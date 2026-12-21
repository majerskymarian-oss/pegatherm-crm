export default {
	// ==========================================
	// NOVÝ DOPYT
	// ==========================================
	async novyDopyt() {

		try {

			await storeValue("novyDopyt", true);

			await storeValue("oznacenyDopytId", null);

			await resetWidget("selZakaznik");
			await resetWidget("selZdroj");
			await resetWidget("selStav");
			await resetWidget("dpDatumDopytu");
			await resetWidget("msTypZaujmu");

			await showModal(modDopyt.name);

		} catch (error) {

			showAlert(
				"Chyba pri vytváraní dopytu: " + error.message,
				"error"
			);

		}

	},

	// ==========================================
	// ULOŽENIE DOPYTU - INSERT / UPDATE
	// ==========================================
	async ulozitDopyt() {
		try {
			// Kontrola zákazníka
			if (!selZakaznik.selectedOptionValue) {
				showAlert("Vyber zákazníka", "warning");
				return;
			}

			// Kontrola dátumu
			if (!dpDatumDopytu.selectedDate) {
				showAlert("Zadaj dátum dopytu", "warning");
				return;
			}

			// Kontrola stavu
			if (!selStav.selectedOptionValue) {
				showAlert("Vyber stav dopytu", "warning");
				return;
			}

			// Kontrola predmetu záujmu
			if (!msTypZaujmu.selectedOptionValues?.length) {
				showAlert(
					"Vyber aspoň jeden predmet záujmu",
					"warning"
				);
				return;
			}

			let ulozeneId;

			// ==================================
			// NOVÝ DOPYT
			// ==================================
			if (appsmith.store.novyDopyt === true) {
				const vysledok = await insertDopyt.run();
				ulozeneId = vysledok?.[0]?.dopyt_id;
			}
			// ==================================
			// EDITÁCIA DOPYTU
			// ==================================
			else {
				const dopytId = appsmith.store.oznacenyDopytId;
				if (!dopytId) {
					showAlert(
						"Vyber dopyt alebo klikni na Nový dopyt",
						"warning"
					);
					return;
				}

				const vysledok = await updateDopyt.run({
					dopytId: dopytId,
					zakaznikId: selZakaznik.selectedOptionValue,
					datum: moment(
						dpDatumDopytu.selectedDate
					).format("YYYY-MM-DD"),
					zdrojId: selZdroj.selectedOptionValue || null,
					stavId: selStav.selectedOptionValue,
					typyJson: JSON.stringify(
						msTypZaujmu.selectedOptionValues
					)
				});
				ulozeneId = vysledok?.[0]?.dopyt_id;
			}

			// Kontrola výsledku
			if (!ulozeneId) {
				throw new Error(
					"Databáza nepotvrdila uloženie dopytu"
				);
			}

			// Zapamätáme si ID
			await storeValue(
				"oznacenyDopytId",
				ulozeneId
			);

			// Obnovíme tabuľku
			await getDopyty.run();

			// Prepneme do režimu editácie
			await storeValue("novyDopyt", false);
			await closeModal(modDopyt.name);
			showAlert(
				"Dopyt bol úspešne uložený",
				"success"
			);
		} catch (error) {
			showAlert(
				"Chyba pri ukladaní: " + error.message,
				"error"
			);
		}
	},

	// ==========================================
	// VÝBER EXISTUJÚCEHO DOPYTU
	// ==========================================
	async vyberDopyt() {
		try {
			// Prepneme do režimu editácie
			await storeValue("novyDopyt", false);

			// Načítame predmety záujmu
			await getPolozkyDopytu.run();

			// Aktualizujeme formulár
			await resetWidget("selZakaznik");
			await resetWidget("selZdroj");
			await resetWidget("selStav");
			await resetWidget("dpDatumDopytu");
			await resetWidget("msTypZaujmu");
		} catch (error) {
			showAlert(
				"Chyba pri načítaní dopytu: " + error.message,
				"error"
			);
		}
	},

	// ==========================================
	// HISTÓRIA KOMUNIKÁCIE
	// ==========================================
	async otvorDopyt(dopytId) {

    try {

        if (!dopytId) {
            showAlert("Nie je vybraný dopyt", "warning");
            return;
        }

        // Zapamätáme si ID otvoreného dopytu
        await storeValue("oznacenyDopytId", dopytId);

        // Režim editácie
        await storeValue("novyDopyt", false);

        // Načítame predmety záujmu
        await getPolozkyDopytu.run({
            dopytId: dopytId
        });

        // NOVÉ: Načítame históriu komunikácie
        await getKomunikacia.run({
            dopytId: dopytId
        });

        // Obnovíme hodnoty formulára
        await resetWidget("selZakaznik");
        await resetWidget("selZdroj");
        await resetWidget("selStav");
        await resetWidget("dpDatumDopytu");
        await resetWidget("msTypZaujmu");

        // Otvoríme podrobnosti dopytu
        await showModal(modDopyt.name);

    } catch (error) {

        showAlert(
            "Chyba pri otvorení dopytu: " + error.message,
            "error"
        );

    }

},
	async ulozitKomunikaciu() {

		try {

			// ID dopytu, ku ktorému pridávame komunikáciu
			const dopytId = appsmith.store.komunikaciaDopytId;

			if (!dopytId) {
				showAlert("Nie je vybraný dopyt", "warning");
				return;
			}

			// Kontrola typu komunikácie
			if (!selTypKomunikacie.selectedOptionValue) {
				showAlert("Vyber typ komunikácie", "warning");
				return;
			}

			if (!selTypKomunikacie.selectedOptionValue) {
				showAlert("Vyber typ komunikácie", "warning");
				return;
			}

			// Uloženie komunikácie
			await insertKomunikacia.run({

				dopytId: dopytId,

				typ: selTypKomunikacie.selectedOptionValue,

				poznamka: txtPoznamkaKomunikacie.text || ""

			});

			// Obnovenie histórie komunikácie
			await getKomunikacia.run({
				dopytId: dopytId
			});

			// Obnovenie hlavnej tabuľky dopytov
			await getDopyty.run();

			// Vyčistenie vstupných polí
			await resetWidget("selTypKomunikacie");
			await resetWidget("txtPoznamkaKomunikacie");
			// zatvorenie okna
			closeModal(modKomunikacia.name)
			showAlert(
				"Komunikácia bola uložená",
				"success"
			);

		} catch (error) {

			showAlert(
				"Chyba pri ukladaní komunikácie: " + error.message,
				"error"
			);

		}
	}, // koniec ulozit komunikaciu
	async otvorDopyt(dopytId) {

		try {

			if (!dopytId) {
				showAlert("Nie je vybraný dopyt", "warning");
				return;
			}

			// Zapamätáme si otvorený dopyt
			await storeValue("oznacenyDopytId", dopytId);

			// Režim editácie
			await storeValue("novyDopyt", false);

			// Načítame predmety záujmu
			await getPolozkyDopytu.run({
				dopytId: dopytId
			});

			// Obnovíme hodnoty formulára
			await resetWidget("selZakaznik");
			await resetWidget("selZdroj");
			await resetWidget("selStav");
			await resetWidget("dpDatumDopytu");
			await resetWidget("msTypZaujmu");

			// Otvoríme modal
			await showModal(modDopyt.name);

		} catch (error) {

			showAlert(
				"Chyba pri otvorení dopytu: " + error.message,
				"error"
			);

		}

	}
};// koniec celého objektu
