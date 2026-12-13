import * as worker from 'pdfjs-dist/legacy/build/pdf.worker.mjs';
import {getDocument,PDFDataRangeTransport} from 'pdfjs-dist/legacy/build/pdf.mjs';
globalThis.pdfjsWorker=worker;
globalThis.openPDF=data=>getDocument({data,isEvalSupported:false,useWorkerFetch:false,disableFontFace:true}).promise
class LocalRanges extends PDFDataRangeTransport {
 constructor(file){super(file.size,new Uint8Array(0));this.file=file}
 requestDataRange(a,b){
  this.file.slice(a,b).arrayBuffer().then(data=>this.onDataRange(a,new Uint8Array(data))).catch(()=>this.fail())
 }
}
globalThis.loadBook=file=>{
 const range=new LocalRanges(file)
 const job=getDocument({range,length:file.size,disableAutoFetch:true,disableStream:true,rangeChunkSize:262144,isEvalSupported:false,useWorkerFetch:false,disableFontFace:true})
 range.fail=()=>job.destroy()
 return job
}
