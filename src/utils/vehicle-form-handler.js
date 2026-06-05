export class VehicleFormHandler {
    constructor(apiBase) {
        this.apiBase = apiBase.replace(/\/$/, '')
        this.form      = document.querySelector('#testForm')
        this.resultDiv = document.querySelector('#result')

        this.form.addEventListener('submit', (event) => {
            event.preventDefault()
            this.handleSubmit()
        })
    }

    async handleSubmit() {
        const data = Object.fromEntries(new FormData(this.form).entries())

        this.resultDiv.textContent = 'Calcul en cours…'

        try {
            const res = await fetch(`${this.apiBase}/predict`, {
                method:  'POST',
                headers: { 'Content-Type': 'application/json' },
                body:    JSON.stringify(data),
            })

            if (res.status === 404) {
                this.resultDiv.textContent = 'Modèle non entraîné — lancez l\'entraînement d\'abord.'
                return
            }
            if (!res.ok) {
                const { message } = await res.json()
                this.resultDiv.textContent = `Erreur : ${message}`
                return
            }

            const { prediction, unit } = await res.json()
            this.resultDiv.textContent = `Consommation prédite : ${prediction} ${unit}`
        } catch {
            this.resultDiv.textContent = 'Impossible de joindre le backend.'
        }
    }
}
