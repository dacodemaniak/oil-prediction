export class CSVParser {
    constructor(url='/data/auto-mpg-mini.csv') {
        this.url = url
        this.features = ['cylinders', 'displacement', 'horsepower', 'weight', 'acceleration', 'year', 'origin']
        this.target = 'mpg' // Ce qu'on cherche à prédire
    }

    async load() {
        const response = await fetch(this.url) // La promesse contient une réponse HTTP
        const payload = await response.text() // La promesse contient le texte du CSV

        const lines = payload.trim().split(/\r?\n/)
        const headers = lines[0].split(',')

        const records = lines.slice(1).map(line => {
            const values = line.split(',')
            return headers.reduce((record, header, index) => {
                record[header] = Number(values[index])
                return record
            }, {})
        })
        const clean = records.filter(record => 
            this.features.every((key) => Number.isFinite(record[key])) &&
            Number.isFinite(record[this.target])
        )
        const stats = this.#computeStats(clean)
        // Préparation du jeu pour entraînement du modèle
        const xs = clean.map(record => this.features.map(key => (record[key] - stats[key].mean) / stats[key].std))
        const ys = clean.map(record => record[this.target])
        
        return { xs, ys, stats, rows: clean }

    }

    #computeStats(records) {
        const stats = {}

        for (const key of this.features) {
            const values = records.map(record => record[key])
            const mean = values.reduce((sum, value) => sum + value, 0) / values.length
            const std = Math.sqrt(values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / values.length)
            
            stats[key] = { mean, std }
        }
        return stats
    }
}