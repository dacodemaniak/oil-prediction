export class LossChart {
    constructor(canvas) {
        this.canvas = canvas
        this.ctx = canvas.getContext('2d')
        this.data = []
    }

    clear() {
        this.data = []
        this.render()
    }

    addPoint(epoch, loss) {
        this.data.push({ epoch, loss })
        this.render()
    }

    render() {
        const {width, height} = this.canvas
        const ctx = this.ctx
        ctx.clearRect(0, 0, width, height)
        ctx.fillStyle = 'lightgray'
        ctx.fillRect(0, 0, width, height)

        if (this.data.length < 2) return

        const maxLoss = Math.max(...this.data.map(d => d.loss))
        const minLoss = Math.min(...this.data.map(d => d.loss))
        const pad = 24

        ctx.strokeStyle = 'blue'
        ctx.lineWidth = 2
        ctx.beginPath()

        this.data.forEach((point, index) => {
            const x = pad + (point.epoch / (this.data.length - 1)) * (width - 2 * pad)
            const y = height - pad - ((point.loss - minLoss) / (maxLoss - minLoss)) * (height - 2 * pad)
            index === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
        })
        ctx.stroke()
    }
}