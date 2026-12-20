export default {

	async novyZakaznik() {

		await storeValue("novyZakaznik", true);

	},

	async ulozitZakaznika() {

		let ulozeneId;

		if (appsmith.store.novyZakaznik) {

			// INSERT

			const vysledok = await insertZakaznik.run();

			if (vysledok && vysledok.length > 0) {
				ulozeneId = vysledok[0].zakaznik_id;
			}

		} else {

			// UPDATE

			ulozeneId = tblZakaznici.selectedRow?.zakaznik_id;

			await updateZakaznik.run();

		}

		if (ulozeneId) {
			await storeValue(
				"oznacenyZakaznikId",
				ulozeneId
			);
		}

		await storeValue(
			"novyZakaznik",
			false
		);

		await getZakaznici.run();

		showAlert(
			"Zákazník bol uložený",
			"success"
		);

	}
}