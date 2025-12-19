'use strict'

//Importing the required modules
import * as tf from "@tensorflow/tfjs-node"
import fs from "fs"
import { UtilityFunctions } from "./utilityFunctions.mjs"
import { MODEL_DIR } from "./constants/FileConstants.js"


const runModel = async () => {
    // Download csv
    await UtilityFunctions.downloadCSV()
    // Load csv
    const { xs, ys, labels } = UtilityFunctions.loadCSV()

    const classes = Object.keys(labels).length
    
    // Convert to tensors
    const x = tf.tensor2d(xs)
    const y = tf.tensor2d(UtilityFunctions.oneHotEncode({ ys, classes }))

    //normalization
    const { mean, variance } = tf.moments(x, 0)
    const std = tf.sqrt(variance)
    const xNorm = x.sub(mean).div(std)

    const model = tf.sequential()
    model.add(tf.layers.dense({ units: 32, activation: 'relu', inputShape: [4] }))
    model.add(tf.layers.dense({ units: 16, activation: 'relu' }))
    model.add(tf.layers.dense({ units: classes, activation: 'softmax' }))

    model.compile({
        optimizer: 'adam',
        loss: 'categoricalCrossentropy',
        metrics: ['accuracy']
    })

    await model.fit(xNorm, y, { epochs: 80, batchSize: 16, validationSplit: 0.15 })

    //save model
   fs.mkdirSync(MODEL_DIR, { recursive: true })
   await model.save(`file://${MODEL_DIR}`)

   // save meta data i.e mean, std, labels
   const meta = { mean: mean.arraySync(), std: std.arraySync(), labels }
   fs.writeFileSync(`${MODEL_DIR}/meta.json`, JSON.stringify(meta, null, 2))
   console.log('Model trained and saved.')
}




export { runModel }