import { LossChart } from './utils/loss-chart.js'
import { VehicleFormHandler } from './utils/vehicle-form-handler.js'

const apiBase = (import.meta.env.VITE_API_URL || 'http://localhost:3000/').replace(/\/$/, '')
const wsUrl   = apiBase.replace(/^http/, 'ws') + '/ws/training'

;(async () => {
    const status      = document.querySelector('#trainingStatus')
    const trainButton = document.querySelector('#trainButton')
    const lossChart   = new LossChart(document.querySelector('#lossChart'))

    // --- WebSocket : réception des événements d'entraînement ---
    const ws = new WebSocket(wsUrl)

    ws.addEventListener('open', () => {
        console.log('[WS] connecté :', wsUrl)
    })

    ws.addEventListener('message', ({ data }) => {
        const event = JSON.parse(data)

        if (event.type === 'epoch') {
            lossChart.addPoint(event.epoch, event.loss)
            status.textContent = `Epoch ${event.epoch + 1} — loss : ${event.loss.toFixed(4)}`
        } else if (event.type === 'done') {
            status.textContent = 'Entraînement terminé ✓'
            trainButton.disabled = false
        } else if (event.type === 'error') {
            status.textContent = `Erreur : ${event.message}`
            trainButton.disabled = false
        }
    })

    ws.addEventListener('error', () => {
        status.textContent = 'Erreur WebSocket — vérifiez que le backend est démarré.'
        trainButton.disabled = false
    })

    // --- Bouton : déclenche l'entraînement côté backend ---
    trainButton.addEventListener('click', async () => {
        trainButton.disabled = true
        lossChart.clear()
        status.textContent = 'Entraînement en cours…'

        try {
            const res = await fetch(`${apiBase}/tfjs/train`, { method: 'POST' })
            if (!res.ok) throw new Error(`HTTP ${res.status}`)
        } catch (err) {
            status.textContent = `Impossible de joindre le backend : ${err.message}`
            trainButton.disabled = false
        }
    })

    // --- Formulaire de prédiction (backend) ---
    new VehicleFormHandler(apiBase)
})()
