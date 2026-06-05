import * as tf from '@tensorflow/tfjs'

export class Training {
    constructor(onEpochEnd = null) {
        this.onEpochEnd = onEpochEnd
        this.model = this.#buildModel()
    }

    async train(xs, ys, epochs = 50) {
        const xTensor = tf.tensor2d(xs)
        const yTensor = tf.tensor2d(ys, [ys.length, 1])

        await this.model.fit(xTensor, yTensor, {
            epochs,
            shuffle: true,
            callbacks: {
                onEpochEnd: async (epoch, logs) => {
                    console.log(`Epoch ${epoch + 1}: loss = ${logs.loss.toFixed(4)}`)
                    if (this.onEpochEnd) this.onEpochEnd(epoch, logs.loss)
                    await tf.nextFrame() // Permet à l'interface de rester réactive pendant l'entraînement
                }
            }
        })
        xTensor.dispose()
        yTensor.dispose()
    }

    predict(normalizedInput) {
        const inputTensor = tf.tensor2d([normalizedInput], [1, 7])
        const outputTensor = this.model.predict(inputTensor)
        const outputValue = outputTensor.dataSync()[0]
        inputTensor.dispose()
        outputTensor.dispose()
        return outputValue
    }

    #buildModel() {
        const model = tf.sequential()
        // Input neurons: 7 (features), Hidden layers: 16 and 32 neurons, Output layer: 1 neuron (target)
        model.add(tf.layers.dense({ inputShape: [7], units: 16, activation: 'relu' }))
        model.add(tf.layers.dense({ units: 32, activation: 'relu' }))
        model.add(tf.layers.dense({ units: 1 }))
        model.compile({ optimizer: tf.train.adam(0.01), loss: 'meanSquaredError' })
        return model
    }
}