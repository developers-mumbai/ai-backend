'use strict'

import fs from "fs"
import https from "https"
import { DATA_PATH, DATA_URL } from "./constants/FileConstants.js"

const downloadCSV = () => {
  //check if file already exists
    if (fs.existsSync(DATA_PATH)) return

  // create data directory if it doesn't exist
    fs.mkdirSync('./data', { recursive: true })

  // download csv
    return new Promise((resolve, reject )=> {
        https.get(DATA_URL, res => {
            res.pipe(fs.createWriteStream(DATA_PATH)).on('finish', resolve).on('error', reject)
        }).on('error', reject)
    })
}

const loadCSV = () => {
    const rows = fs.readFileSync(DATA_PATH, 'utf8').trim().split('\n')
    rows.shift() //header

    const xs = []
    const ys = []
    const labels = {}

    // convert csv to arrays
    rows.forEach(row => {
        const [a,b,c,d,l] = row.split(',')
        xs.push([a,b,c,d])
        labels[l] ??= Object.keys(labels).length
        ys.push(labels[l])
    })
    return { xs, ys, labels }
}

const oneHotEncode = ({ ys, classes }) => {
    return ys.map(v => {
        const arr = Array(classes).fill(0)
        arr[v] = 1
        return arr
    })
}

export const UtilityFunctions = {
    downloadCSV,
    loadCSV,
    oneHotEncode
}