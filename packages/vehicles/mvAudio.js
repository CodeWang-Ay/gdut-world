import {BlobSource,BufferTarget,EncodedAudioPacketSource,EncodedPacketSink,Input,
  MATROSKA,MP4,Mp4OutputFormat,Output,QTFF,WEBM,WebMOutputFormat} from 'mediabunny'

// Copy the primary audio stream without decoding video or re-encoding audio.
export async function mvAudio(file){
  const input=new Input({source:new BlobSource(file),formats:[MP4,QTFF,WEBM,MATROSKA]})
  try{
    const track=await input.getPrimaryAudioTrack()
    const codec=await track?.getCodec()
    if(!codec)throw Error('没有可用的音轨')
    const webm=codec==='opus'||codec==='vorbis'
    const format=webm?new WebMOutputFormat():new Mp4OutputFormat()
    const target=new BufferTarget(),output=new Output({target,format})
    const audio=new EncodedAudioPacketSource(codec)
    output.addAudioTrack(audio)
    await output.start()
    const meta={decoderConfig:await track.getDecoderConfig()}
    let start
    for await(const packet of new EncodedPacketSink(track).packets()){
      start??=packet.timestamp
      await audio.add(packet.clone({timestamp:packet.timestamp-start}),meta)
    }
    if(start===undefined)throw Error('音轨为空')
    await output.finalize()
    return new Blob([target.buffer],{type:webm?'audio/webm':'audio/mp4'})
  }finally{input.dispose()}
}
