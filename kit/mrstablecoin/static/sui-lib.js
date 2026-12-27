(()=>{var vd=Object.defineProperty;var Va=e=>{throw TypeError(e)};var Ed=(e,t,n)=>t in e?vd(e,t,{enumerable:!0,configurable:!0,writable:!0,value:n}):e[t]=n;var Qe=(e,t,n)=>Ed(e,typeof t!="symbol"?t+"":t,n),ki=(e,t,n)=>t.has(e)||Va("Cannot "+n);var d=(e,t,n)=>(ki(e,t,"read from private field"),n?n.call(e):t.get(e)),C=(e,t,n)=>t.has(e)?Va("Cannot add the same private member more than once"):t instanceof WeakSet?t.add(e):t.set(e,n),w=(e,t,n,r)=>(ki(e,t,"write to private field"),r?r.call(e,n):t.set(e,n),n),k=(e,t,n)=>(ki(e,t,"access private method"),n);var wd=/^(?!.*(^(?!@)|[-.@])($|[-.@]))(?:[a-z0-9-]{0,63}(?:\.[a-z0-9-]{0,63})*)?@[a-z0-9-]{0,63}$/i,Sd=/^(?!.*(^|[-.])($|[-.]))(?:[a-z0-9-]{0,63}\.)+sui$/i;function $a(e){return e.length>235?!1:e.includes("@")?wd.test(e):Sd.test(e)}var kd=/^([a-z0-9]+(?:-[a-z0-9]+)*)$/,Id=/^\d+$/,Od=64,Ii="/",Qt=e=>{let t=e.split(Ii);if(t.length<2||t.length>3)return!1;let[n,r,s]=t;return s!==void 0&&!Id.test(s)||!$a(n)?!1:kd.test(r)&&r.length<Od};var Fa=class{constructor(e){this.bytePosition=0,this.dataView=new DataView(e.buffer,e.byteOffset,e.byteLength),this.bytes=new Uint8Array(e.buffer,e.byteOffset,e.byteLength)}shift(e){return this.bytePosition+=e,this}read8(){let e=this.bytePosition;if(e>=this.bytes.length)throw new RangeError("Offset is outside the bounds of the DataView");return this.bytePosition=e+1,this.bytes[e]}read16(){let e=this.dataView.getUint16(this.bytePosition,!0);return this.shift(2),e}read32(){let e=this.dataView.getUint32(this.bytePosition,!0);return this.shift(4),e}read64(){let e=this.dataView.getBigUint64(this.bytePosition,!0);return this.shift(8),e.toString(10)}read128(){let e=BigInt(this.read64()),t=BigInt(this.read64()).toString(16)+e.toString(16).padStart(16,"0");return BigInt("0x"+t).toString(10)}read256(){let e=BigInt(this.read128()),t=BigInt(this.read128()).toString(16)+e.toString(16).padStart(32,"0");return BigInt("0x"+t).toString(10)}readBytes(e){if(this.bytePosition+e>this.bytes.length)throw new RangeError("Offset is outside the bounds of the DataView");let t=this.bytePosition+this.dataView.byteOffset,n=new Uint8Array(this.dataView.buffer,t,e);return this.shift(e),n}readULEB(){let e=this.bytes,t=this.bytePosition,n=0,r=1;for(;;){if(t>=e.length)throw new Error("ULEB decode error: buffer overflow");let s=e[t++];if(n+=(s&127)*r,(s&128)===0){if(s===0&&t-this.bytePosition>1)throw new Error("ULEB decode error: non-canonical encoding");break}r*=128}if(!(n<=Number.MAX_SAFE_INTEGER))throw new Error("ULEB decode error: value exceeds MAX_SAFE_INTEGER");return this.bytePosition=t,n}readVec(e){let t=this.readULEB(),n=[];for(let r=0;r<t;r++)n.push(e(this,r,t));return n}};var za="123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz",Ga=Array.from(za,e=>e.charCodeAt(0)),Wa=new Int8Array(128).fill(-1);for(let e=0;e<58;e++)Wa[za.charCodeAt(e)]=e;var ts=58**5;function Ad(e){return e instanceof Uint8Array||ArrayBuffer.isView(e)&&e.constructor.name==="Uint8Array"&&e.BYTES_PER_ELEMENT===1}function it(e){if(!Ad(e))throw new TypeError("toBase58 expects a Uint8Array");let t=e.length,n=0;for(;n<t&&e[n]===0;)n++;let r=[],s=n;for((t-n)%2===1&&r.push(e[s++]);s<t;s+=2){let a=e[s]*256+e[s+1];for(let c=0;c<r.length;c++){let l=r[c]*65536+a;a=Math.floor(l/ts),r[c]=l-a*ts}for(;a>0;){let c=Math.floor(a/ts);r.push(a-c*ts),a=c}}let i=[];for(let a=0;a<n;a++)i.push(Ga[0]);for(let a=r.length-1;a>=0;a--){let c=r[a],l=i.length,f=a===r.length-1?0:5;for(let m=0;m<5&&(c>0||m<f);m++){let h=Math.floor(c/58);i.push(Ga[c-h*58]),c=h}for(let m=l,h=i.length-1;m<h;m++,h--){let g=i[m];i[m]=i[h],i[h]=g}}let o="";for(let a=0;a<i.length;a+=8192)o+=String.fromCharCode.apply(null,i.slice(a,a+8192));return o}function St(e){if(typeof e!="string")throw new TypeError("fromBase58 expects a string");let t=e.length,n=0;for(;n<t&&e.charCodeAt(n)===49;)n++;let r=[],s=n,i=(t-n)%5;for(;s<t;){let l=s===n&&i!==0?i:5,f=0,m=1;for(let h=0;h<l;h++){let g=e.charCodeAt(s+h),S=g<128?Wa[g]:-1;if(S<0)throw new Error(`Invalid base58 character "${e[s+h]}"`);f=f*58+S,m*=58}s+=l;for(let h=0;h<r.length;h++){let g=r[h]*m+f;f=Math.floor(g/65536),r[h]=g-f*65536}for(;f>0;)r.push(f%65536),f=Math.floor(f/65536)}let o=r.length*2;o>0&&r[r.length-1]<256&&o--;let a=new Uint8Array(n+o),c=a.length-1;for(let l=0;l<r.length;l++)a[c--]=r[l]&255,c>=n&&(a[c--]=r[l]>>8);return a}function F(e){let t=atob(e),n=new Uint8Array(t.length);for(let r=0;r<t.length;r++)n[r]=t.charCodeAt(r);return n}var Oi=8192;function Q(e){if(e.length<=Oi)return btoa(String.fromCharCode.apply(null,e));let t="";for(let n=0;n<e.length;n+=Oi){let r=e.slice(n,n+Oi);t+=String.fromCharCode.apply(null,r)}return btoa(t)}function mn(e){let t=e.startsWith("0x")?e.slice(2):e,n=t.length%2===0?t:`0${t}`,r=new Uint8Array(n.length/2);for(let s=0;s<r.length;s++){let i=Ja(n.charCodeAt(s*2)),o=Ja(n.charCodeAt(s*2+1));if(i<0||o<0)throw new Error(`Invalid hex string ${e}`);r[s]=i*16+o}return r}function Ja(e){return e>=48&&e<=57?e-48:e>=97&&e<=102?e-87:e>=65&&e<=70?e-55:-1}var Nd=Array.from({length:256},(e,t)=>t.toString(16).padStart(2,"0"));function Ke(e){let t="";for(let n=0;n<e.length;n++)t+=Nd[e[n]];return t}function Kt(e,t){return Array.from({length:Math.ceil(e.length/t)},(n,r)=>e.slice(r*t,(r+1)*t))}var ns=class{constructor(e,t){if(typeof e!="function")throw new TypeError(`DataLoader must be constructed with a function which accepts Array<key> and returns Promise<Array<value>>, but got: ${e}.`);this._batchLoadFn=e,this._maxBatchSize=Dd(t),this._batchScheduleFn=xd(t),this._cacheKeyFn=jd(t),this._cacheMap=Bd(t),this._batch=null,this.name=Md(t)}load(e){if(e==null)throw new TypeError(`The loader.load() function must be called with a value, but got: ${String(e)}.`);let t=_d(this),n=this._cacheMap,r;if(n){r=this._cacheKeyFn(e);let i=n.get(r);if(i){let o=t.cacheHits||(t.cacheHits=[]);return new Promise(a=>{o.push(()=>{a(i)})})}}t.keys.push(e);let s=new Promise((i,o)=>{t.callbacks.push({resolve:i,reject:o})});return n&&n.set(r,s),s}loadMany(e){if(!qa(e))throw new TypeError(`The loader.loadMany() function must be called with Array<key>, but got: ${e}.`);let t=[];for(let n=0;n<e.length;n++)t.push(this.load(e[n]).catch(r=>r));return Promise.all(t)}clear(e){let t=this._cacheMap;if(t){let n=this._cacheKeyFn(e);t.delete(n)}return this}clearAll(){let e=this._cacheMap;return e&&e.clear(),this}prime(e,t){let n=this._cacheMap;if(n){let r=this._cacheKeyFn(e);if(n.get(r)===void 0){let s;t instanceof Error?(s=Promise.reject(t),s.catch(()=>{})):s=Promise.resolve(t),n.set(r,s)}}return this}},Cd=typeof process=="object"&&typeof process.nextTick=="function"?function(e){Ai||(Ai=Promise.resolve()),Ai.then(()=>{process.nextTick(e)})}:typeof setImmediate=="function"?function(e){setImmediate(e)}:function(e){setTimeout(e)},Ai;function _d(e){let t=e._batch;if(t!==null&&!t.hasDispatched&&t.keys.length<e._maxBatchSize)return t;let n={hasDispatched:!1,keys:[],callbacks:[]};return e._batch=n,e._batchScheduleFn(()=>{Rd(e,n)}),n}function Rd(e,t){if(t.hasDispatched=!0,t.keys.length===0){Ci(t);return}let n;try{n=e._batchLoadFn(t.keys)}catch(r){return Ni(e,t,new TypeError(`DataLoader must be constructed with a function which accepts Array<key> and returns Promise<Array<value>>, but the function errored synchronously: ${String(r)}.`))}if(!n||typeof n.then!="function")return Ni(e,t,new TypeError(`DataLoader must be constructed with a function which accepts Array<key> and returns Promise<Array<value>>, but the function did not return a Promise: ${String(n)}.`));Promise.resolve(n).then(r=>{if(!qa(r))throw new TypeError(`DataLoader must be constructed with a function which accepts Array<key> and returns Promise<Array<value>>, but the function did not return a Promise of an Array: ${String(r)}.`);if(r.length!==t.keys.length)throw new TypeError(`DataLoader must be constructed with a function which accepts Array<key> and returns Promise<Array<value>>, but the function did not return a Promise of an Array of the same length as the Array of keys.

Keys:
${String(t.keys)}

Values:
${String(r)}`);Ci(t);for(let s=0;s<t.callbacks.length;s++){let i=r[s];i instanceof Error?t.callbacks[s].reject(i):t.callbacks[s].resolve(i)}}).catch(r=>{Ni(e,t,r)})}function Ni(e,t,n){Ci(t);for(let r=0;r<t.keys.length;r++)e.clear(t.keys[r]),t.callbacks[r].reject(n)}function Ci(e){if(e.cacheHits)for(let t=0;t<e.cacheHits.length;t++)e.cacheHits[t]()}function Dd(e){if(!(!e||e.batch!==!1))return 1;let t=e&&e.maxBatchSize;if(t===void 0)return 1/0;if(typeof t!="number"||t<1)throw new TypeError(`maxBatchSize must be a positive number: ${t}`);return t}function xd(e){let t=e&&e.batchScheduleFn;if(t===void 0)return Cd;if(typeof t!="function")throw new TypeError(`batchScheduleFn must be a function: ${t}`);return t}function jd(e){let t=e&&e.cacheKeyFn;if(t===void 0)return n=>n;if(typeof t!="function")throw new TypeError(`cacheKeyFn must be a function: ${t}`);return t}function Bd(e){if(!(!e||e.cache!==!1))return null;let t=e&&e.cacheMap;if(t===void 0)return new Map;if(t!==null){let n=["get","set","delete","clear"].filter(r=>t&&typeof t[r]!="function");if(n.length!==0)throw new TypeError("Custom cacheMap missing methods: "+n.join(", "))}return t}function Md(e){return e&&e.name?e.name:null}function qa(e){return typeof e=="object"&&e!==null&&"length"in e&&typeof e.length=="number"&&(e.length===0||e.length>0&&Object.prototype.hasOwnProperty.call(e,e.length-1))}function _i(e,t){switch(t){case"base58":return it(e);case"base64":return Q(e);case"hex":return Ke(e);default:throw new Error("Unsupported encoding, supported values are: base64, hex")}}function hr(e,t=["<",">"]){let[n,r]=t,s=[],i="",o=0;for(let a=0;a<e.length;a++){let c=e[a];if(c===n&&o++,c===r&&o--,o===0&&c===","){s.push(i.trim()),i="";continue}i+=c}return s.push(i.trim()),s}function hn(e){let t=BigInt(e),n=[],r=0;if(t<0n)throw new TypeError(`Invalid ULEB128 value: ${e}. Expected a non-negative integer`);if(t===0n)return[0];for(;t>0;)n[r]=Number(t&127n),t>>=7n,t>0n&&(n[r]|=128),r+=1;return n}var Ha=class{constructor({initialSize:e=1024,maxSize:t=1/0,allocateSize:n=1024}={}){this.bytePosition=0,this.size=e,this.maxSize=t,this.allocateSize=n,this.dataView=new DataView(new ArrayBuffer(e)),this.bytes=new Uint8Array(this.dataView.buffer)}ensureSizeOrGrow(e){let t=this.bytePosition+e;if(t>this.size){let n=Math.min(this.maxSize,Math.max(this.size+t,this.size+this.allocateSize));if(t>n)throw new Error(`Attempting to serialize to BCS, but buffer does not have enough size. Allocated size: ${this.size}, Max size: ${this.maxSize}, Required size: ${t}`);this.size=n;let r=new ArrayBuffer(this.size),s=new Uint8Array(r);s.set(this.bytes),this.dataView=new DataView(r),this.bytes=s}}shift(e){return this.bytePosition+=e,this}write8(e){return this.ensureSizeOrGrow(1),this.bytes[this.bytePosition]=Number(e),this.shift(1)}writeBytes(e){return this.ensureSizeOrGrow(e.length),this.bytes.set(e,this.bytePosition),this.shift(e.length)}write16(e){return this.ensureSizeOrGrow(2),this.dataView.setUint16(this.bytePosition,Number(e),!0),this.shift(2)}write32(e){return this.ensureSizeOrGrow(4),this.dataView.setUint32(this.bytePosition,Number(e),!0),this.shift(4)}write64(e){return this.writeBigLittleEndian(BigInt(e),8)}write128(e){return this.writeBigLittleEndian(BigInt(e),16)}write256(e){return this.writeBigLittleEndian(BigInt(e),32)}writeBigLittleEndian(e,t){this.ensureSizeOrGrow(t);let n=e>0n?e:0n;for(let r=0;r<t;r+=8)this.dataView.setBigUint64(this.bytePosition+r,BigInt.asUintN(64,n),!0),n>>=64n;return this.shift(t)}writeULEB(e){if(e>=0&&Number.isSafeInteger(e)){let t=e;for(;t>=128;)this.write8(t%128|128),t=Math.floor(t/128);return this.write8(t)}return hn(e).forEach(t=>this.write8(t)),this}writeVec(e,t){return this.writeULEB(e.length),Array.from(e).forEach((n,r)=>t(this,n,r,e.length)),this}*[Symbol.iterator](){for(let e=0;e<this.bytePosition;e++)yield this.dataView.getUint8(e);return this.toBytes()}toBytes(){return new Uint8Array(this.dataView.buffer.slice(0,this.bytePosition))}toString(e){return _i(this.toBytes(),e)}};var en,yn,Dn,xn,jn,Bn,$e=(Bn=class{constructor(t){C(this,en);C(this,yn);C(this,Dn,null);C(this,xn,null);C(this,jn,null);this.name=t.name,this.read=t.read,this.serializedSize=t.serializedSize??(()=>null),w(this,en,t.write),w(this,yn,t.serialize??((n,r)=>{let s=new Ha({initialSize:this.serializedSize(n)??void 0,...r});return d(this,en).call(this,n,s),s.toBytes()})),this.validate=t.validate??(()=>{})}write(t,n){if(d(this,Dn)&&this.validate===d(this,jn)){d(this,Dn).call(this,t,n);return}this.validate(t),d(this,en).call(this,t,n)}serialize(t,n){return d(this,xn)&&this.validate===d(this,jn)?new Ri(this,d(this,xn).call(this,t,n)):(this.validate(t),new Ri(this,d(this,yn).call(this,t,n)))}parse(t){let n=new Fa(t);return this.read(n)}fromHex(t){return this.parse(mn(t))}fromBase58(t){return this.parse(St(t))}fromBase64(t){return this.parse(F(t))}transform({name:t,input:n,output:r,validate:s}){let i=new Bn({name:t??this.name,read:o=>r?r(this.read(o)):this.read(o),write:(o,a)=>d(this,en).call(this,n?n(o):o,a),serializedSize:o=>this.serializedSize(n?n(o):o),serialize:(o,a)=>d(this,yn).call(this,n?n(o):o,a),validate:o=>{s?.(o),this.validate(n?n(o):o)}});return w(i,jn,i.validate),w(i,Dn,(o,a)=>{s?.(o);let c=n?n(o):o;this.validate(c),d(this,en).call(this,c,a)}),w(i,xn,(o,a)=>{s?.(o);let c=n?n(o):o;return this.validate(c),d(this,yn).call(this,c,a)}),i}},en=new WeakMap,yn=new WeakMap,Dn=new WeakMap,xn=new WeakMap,jn=new WeakMap,Bn),Ya=Symbol.for("@mysten/serialized-bcs");function Mn(e){return!!e&&typeof e=="object"&&e[Ya]===!0}var yr,Rt,Xa,Ri=(Xa=class{constructor(e,t){C(this,yr);C(this,Rt);w(this,yr,e),w(this,Rt,t)}get[Ya](){return!0}toBytes(){return d(this,Rt)}toHex(){return Ke(d(this,Rt))}toBase64(){return Q(d(this,Rt))}toBase58(){return it(d(this,Rt))}parse(){return d(this,yr).parse(d(this,Rt))}},yr=new WeakMap,Rt=new WeakMap,Xa);function gr({size:e,...t}){return new $e({...t,serializedSize:()=>e})}function rs({readMethod:e,writeMethod:t,...n}){return gr({...n,read:r=>r[e](),write:(r,s)=>s[t](r),validate:r=>{if(typeof r=="number"&&!Number.isInteger(r)||r<0||r>n.maxValue)throw new TypeError(`Invalid ${n.name} value: ${r}. Expected value in range 0-${n.maxValue}`);n.validate?.(r)}})}function ss({readMethod:e,writeMethod:t,...n}){return gr({...n,read:r=>r[e](),write:(r,s)=>s[t](BigInt(r)),validate:r=>{let s=BigInt(r);if(s<0||s>n.maxValue)throw new TypeError(`Invalid ${n.name} value: ${s}. Expected value in range 0-${n.maxValue}`);n.validate?.(s)}})}function Za({serialize:e,...t}){let n=new $e({...t,serialize:e,write:(r,s)=>{for(let i of n.serialize(r).toBytes())s.write8(i)}});return n}function Qa({toBytes:e,fromBytes:t,...n}){return new $e({...n,read:r=>{let s=r.readULEB();return t(r.readBytes(s))},write:(r,s)=>{let i=e(r);s.writeULEB(i.length),s.writeBytes(i)},serialize:r=>{let s=e(r),i=hn(s.length),o=new Uint8Array(i.length+s.length);return o.set(i,0),o.set(s,i.length),o},validate:r=>{if(typeof r!="string")throw new TypeError(`Invalid ${n.name} value: ${r}. Expected string`);n.validate?.(r)}})}function Ka(e){let t=null;function n(){return t||(t=e()),t}return new $e({name:"lazy",read:r=>n().read(r),serializedSize:r=>n().serializedSize(r),write:(r,s)=>n().write(r,s),serialize:(r,s)=>n().serialize(r,s).toBytes()})}var is=class extends $e{constructor({name:e,fields:t,...n}){let r=Object.keys(t),s=r.map(o=>t[o]),i=r.length;super({name:e,serializedSize:o=>{let a=0;for(let c=0;c<i;c++){let l=s[c].serializedSize(o[r[c]]);if(l==null)return null;a+=l}return a},read:o=>{let a={};for(let c=0;c<i;c++)a[r[c]]=s[c].read(o);return a},write:(o,a)=>{for(let c=0;c<i;c++)s[c].write(o[r[c]],a)},...n,validate:o=>{if(n?.validate?.(o),typeof o!="object"||o==null)throw new TypeError(`Expected object, found ${typeof o}`)}})}},os=class extends $e{constructor({fields:e,...t}){let n=Object.entries(e),r=new Map(n.map(([s],i)=>[s,i]));super({read:s=>{let i=s.readULEB(),o=n[i];if(!o)throw new TypeError(`Unknown value ${i} for enum ${t.name}`);let[a,c]=o,l=c?.read(s)??!0;if(a==="__proto__")return{[a]:l,$kind:a};let f={};return f[a]=l,f.$kind=a,f},write:(s,i)=>{for(let o of Object.keys(s)){let a=r.get(o);if(a!==void 0){i.writeULEB(a),n[a][1]?.write(s[o],i);return}}},...t,validate:s=>{if(t?.validate?.(s),typeof s!="object"||s==null)throw new TypeError(`Expected object, found ${typeof s}`);let i=0;for(let o of Object.keys(s))s[o]!==void 0&&r.has(o)&&i++;if(i!==1)throw new TypeError(`Expected object with one key, but found ${i} for type ${t.name}}`)}})}},as=class extends $e{constructor({fields:e,name:t,...n}){super({name:t??`(${e.map(r=>r.name).join(", ")})`,serializedSize:r=>{let s=0;for(let i=0;i<e.length;i++){let o=e[i].serializedSize(r[i]);if(o==null)return null;s+=o}return s},read:r=>{let s=[];for(let i of e)s.push(i.read(r));return s},write:(r,s)=>{for(let i=0;i<e.length;i++)e[i].write(r[i],s)},...n,validate:r=>{if(n?.validate?.(r),!Array.isArray(r))throw new TypeError(`Expected array, found ${typeof r}`);if(r.length!==e.length)throw new TypeError(`Expected array of length ${e.length}, found ${r.length}`)}})}};function Pd(e,t,n){return new $e({read:r=>{let s=new Array(e);for(let i=0;i<e;i++)s[i]=t.read(r);return s},write:(r,s)=>{for(let i of r)t.write(i,s)},...n,name:n?.name??`${t.name}[${e}]`,validate:r=>{if(n?.validate?.(r),!r||typeof r!="object"||!("length"in r))throw new TypeError(`Expected array, found ${typeof r}`);if(r.length!==e)throw new TypeError(`Expected array of length ${e}, found ${r.length}`)}})}function Ud(e){let t=`Option<${e.name}>`;return new $e({name:t,read:n=>{let r=n.readULEB();if(r===0)return null;if(r===1)return e.read(n);throw new TypeError(`Unknown value ${r} for enum ${t}`)},write:(n,r)=>{if(n==null){r.write8(0);return}r.write8(1),e.write(n,r)}})}function Ld(e,t){return new $e({read:n=>{let r=n.readULEB(),s=new Array(r);for(let i=0;i<r;i++)s[i]=e.read(n);return s},write:(n,r)=>{r.writeULEB(n.length);for(let s of n)e.write(s,r)},...t,name:t?.name??`vector<${e.name}>`,validate:n=>{if(t?.validate?.(n),!n||typeof n!="object"||!("length"in n))throw new TypeError(`Expected array, found ${typeof n}`)}})}function Di(e,t){for(let n=0;n<Math.min(e.length,t.length);n++)if(e[n]!==t[n])return e[n]-t[n];return e.length-t.length}function Vd(e,t){return new $e({name:`Map<${e.name}, ${t.name}>`,read:n=>{let r=n.readULEB(),s=new Map;for(let i=0;i<r;i++)s.set(e.read(n),t.read(n));return s},write:(n,r)=>{let s=[...n.entries()].map(([i,o])=>[e.serialize(i).toBytes(),o]);s.sort(([i],[o])=>Di(i,o)),r.writeULEB(s.length);for(let[i,o]of s)r.writeBytes(i),t.write(o,r)}})}var ec,tc;function nc(){return tc??(tc=new TextDecoder("utf-8",{fatal:!0,ignoreBOM:!0}))}var $d=64;function Fd(e){if(e.length<=$d){let t="";for(let n=0;n<e.length;n++){let r=e[n];if(r>=128)return nc().decode(e);t+=String.fromCharCode(r)}return t}return nc().decode(e)}var u={u8(e){return rs({readMethod:"read8",writeMethod:"write8",size:1,maxValue:2**8-1,...e,name:e?.name??"u8"})},u16(e){return rs({readMethod:"read16",writeMethod:"write16",size:2,maxValue:2**16-1,...e,name:e?.name??"u16"})},u32(e){return rs({readMethod:"read32",writeMethod:"write32",size:4,maxValue:2**32-1,...e,name:e?.name??"u32"})},u64(e){return ss({readMethod:"read64",writeMethod:"write64",size:8,maxValue:2n**64n-1n,...e,name:e?.name??"u64"})},u128(e){return ss({readMethod:"read128",writeMethod:"write128",size:16,maxValue:2n**128n-1n,...e,name:e?.name??"u128"})},u256(e){return ss({readMethod:"read256",writeMethod:"write256",size:32,maxValue:2n**256n-1n,...e,name:e?.name??"u256"})},bool(e){return gr({size:1,read:t=>{let n=t.read8();if(n>1)throw new TypeError(`Invalid bool value: expected 0 or 1, found ${n}`);return n===1},write:(t,n)=>n.write8(t?1:0),...e,name:e?.name??"bool",validate:t=>{if(e?.validate?.(t),typeof t!="boolean")throw new TypeError(`Expected boolean, found ${typeof t}`)}})},uleb128(e){return Za({read:t=>t.readULEB(),serialize:t=>Uint8Array.from(hn(t)),...e,name:e?.name??"uleb128"})},bytes(e,t){return gr({size:e,read:n=>n.readBytes(e),write:(n,r)=>{r.writeBytes(n instanceof Uint8Array?n:new Uint8Array(n))},...t,name:t?.name??`bytes[${e}]`,validate:n=>{if(t?.validate?.(n),!n||typeof n!="object"||!("length"in n))throw new TypeError(`Expected array, found ${typeof n}`);if(n.length!==e)throw new TypeError(`Expected array of length ${e}, found ${n.length}`)}})},byteVector(e){return new $e({read:t=>{let n=t.readULEB();return t.readBytes(n)},write:(t,n)=>{let r=t instanceof Uint8Array?t:new Uint8Array(t);n.writeULEB(r.length),n.writeBytes(r)},...e,name:e?.name??"vector<u8>",serializedSize:t=>{let n="length"in t?t.length:null;return n==null?null:hn(n).length+n},validate:t=>{if(e?.validate?.(t),!t||typeof t!="object"||!("length"in t))throw new TypeError(`Expected array, found ${typeof t}`)}})},string(e){return Qa({toBytes:t=>(ec??(ec=new TextEncoder)).encode(t),fromBytes:Fd,...e,name:e?.name??"string"})},fixedArray:Pd,option:Ud,vector:Ld,tuple(e,t){return new as({fields:e,...t})},struct(e,t,n){return new is({name:e,fields:t,...n})},enum(e,t,n){return new os({name:e,fields:t,...n})},map:Vd,lazy(e){return Ka(e)}};var Dt=32;function ot(e){return Jd(e)&&qd(e)===Dt}var Gd=/^[a-zA-Z][a-zA-Z0-9_]*$/;function cs(e){return Gd.test(e)}var zd=["bool","u8","u16","u32","u64","u128","u256","address","signer"],Wd=/^vector<(.+)>$/;function rc(e){if(zd.includes(e))return!0;let t=e.match(Wd);return t?rc(t[1]):e.includes("::")?xi(e):!1}function sc(e){return!ot(e.address)&&!Qt(e.address)||!cs(e.module)||!cs(e.name)?!1:e.typeParams.every(t=>typeof t=="string"?rc(t):sc(t))}function xi(e){try{return sc(kt(e))}catch{return!1}}function ic(e){if(e.startsWith("vector<")){if(!e.endsWith(">"))throw new Error(`Invalid type tag: ${e}`);let t=e.slice(7,-1);if(!t)throw new Error(`Invalid type tag: ${e}`);let n=ic(t);return typeof n=="string"?`vector<${n}>`:`vector<${ie(n)}>`}return e.includes("::")?kt(e):e}function kt(e){let t=e.split("::");if(t.length<3)throw new Error(`Invalid struct tag: ${e}`);let[n,r]=t;if(!n||!r)throw new Error(`Invalid struct tag: ${e}`);let s=Qt(n),i=e.slice(n.length+r.length+4),o=i.includes("<")?i.slice(0,i.indexOf("<")):i;if(!o||i.includes("<")&&!i.endsWith(">"))throw new Error(`Invalid struct tag: ${e}`);let a=i.includes("<")?hr(i.slice(i.indexOf("<")+1,i.lastIndexOf(">"))).map(c=>ic(c.trim())):[];return{address:s?n:N(n),module:r,name:o,typeParams:a}}function ie(e){if(typeof e=="string"&&e.startsWith("vector<"))throw new Error("normalizeStructTag does not support vector types. Use normalizeTypeTag instead.");let{address:t,module:n,name:r,typeParams:s}=typeof e=="string"?kt(e):e;return`${t}::${n}::${r}${s?.length>0?`<${s.map(i=>typeof i=="string"?i:ie(i)).join(",")}>`:""}`}function N(e,t=!1){let n=e.toLowerCase();return!t&&n.startsWith("0x")&&(n=n.slice(2)),`0x${n.padStart(Dt*2,"0")}`}function br(e,t=!1){return N(e,t)}function Jd(e){return/^(0x|0X)?[a-fA-F0-9]+$/.test(e)&&e.length%2===0}function qd(e){return/^(0x|0X)/.test(e)?(e.length-2)/2:e.length/2}var ji=Object.freeze(["0x2::address_alias"]);function oc(e){let[t,...n]=e.split("::");if(!t||t.toLowerCase()==="0x"||!ot(N(t))||n.length>2||!n.every(cs))throw new Error(`Invalid restrictedMoveCalls entry "${e}": expected "package", "package::module" or "package::module::function"`);return[N(t),...n].join("::")}function ac(e){e.forEach(oc)}function Hd(e,t=ji){let n=t.map(s=>({entry:s,prefix:oc(s)})),r=[];return e.commands.forEach((s,i)=>{if(!s.MoveCall)return;let{package:o,module:a,function:c}=s.MoveCall,l=`${N(o)}::${a}::${c}`,f=n.find(({prefix:m})=>l===m||l.startsWith(`${m}::`));f&&r.push({index:i,target:l,matchedBy:f.entry})}),r}function Bi(e,t){let n=Hd(e,t);if(n.length===0)return;let r=n.map(s=>`command ${s.index} calls ${s.target} (restricted by "${s.matchedBy}")`).join(", ");throw new Error(`Transaction has restricted Move calls: ${r}. To allow them, set \`restrictedMoveCalls\` on the client or in \`build()\`/\`toJSON()\` options (\`[]\` allows all).`)}var us,Xd={lang:void 0,message:void 0,abortEarly:void 0,abortPipeEarly:void 0};function uc(e){return!e&&!us?Xd:{lang:e?.lang??us?.lang,message:e?.message,abortEarly:e?.abortEarly??us?.abortEarly,abortPipeEarly:e?.abortPipeEarly??us?.abortPipeEarly}}var Yd;function Zd(e){return Yd?.get(e)}var Qd;function Kd(e){return Qd?.get(e)}var ep;function tp(e,t){return ep?.get(e)?.get(t)}function Mi(e){let t=typeof e;return t==="string"?`"${e}"`:t==="number"||t==="bigint"||t==="boolean"?`${e}`:t==="object"||t==="function"?(e&&Object.getPrototypeOf(e)?.constructor?.name)??"null":t}function De(e,t,n,r,s){let i=s&&"input"in s?s.input:n.value,o=s?.expected??e.expects??null,a=s?.received??Mi(i),c={kind:e.kind,type:e.type,input:i,expected:o,received:a,message:`Invalid ${t}: ${o?`Expected ${o} but r`:"R"}eceived ${a}`,requirement:e.requirement,path:s?.path,issues:s?.issues,lang:r.lang,abortEarly:r.abortEarly,abortPipeEarly:r.abortPipeEarly},l=e.kind==="schema",f=s?.message??e.message??tp(e.reference,c.lang)??(l?Kd(c.lang):null)??r.message??Zd(c.lang);f!==void 0&&(c.message=typeof f=="function"?f(c):f),l&&(n.typed=!1),n.issues?n.issues.push(c):n.issues=[c]}function np(e,t){return e===t||Number.isNaN(e)&&Number.isNaN(t)}function rp(e,t){return Object.prototype.hasOwnProperty.call(e,t)&&t!=="__proto__"&&t!=="prototype"&&t!=="constructor"}function Pi(e,t){let n=[...new Set(e)];return n.length>1?`(${n.join(` ${t} `)})`:n[0]??"never"}function _e(e){return e["~standard"]={version:1,vendor:"valibot",validate:t=>e["~run"]({value:t},uc())},e}var sp=class extends Error{constructor(e){super(e[0].message),this.name="ValiError",this.issues=e}};function It(e,t){return{kind:"validation",type:"check",reference:It,async:!1,expects:null,requirement:e,message:t,"~run"(n,r){return n.typed&&!this.requirement(n.value)&&De(this,"input",n,r),n}}}function ne(e){return{kind:"validation",type:"integer",reference:ne,async:!1,expects:null,requirement:Number.isInteger,message:e,"~run"(t,n){return t.typed&&!this.requirement(t.value)&&De(this,"integer",t,n),t}}}function gn(e){return{kind:"transformation",type:"transform",reference:gn,async:!1,operation:e,"~run"(t){return t.value=this.operation(t.value),t}}}var lc={abortEarly:!0};function ip(e,t,n){return typeof e.fallback=="function"?e.fallback(t,n):e.fallback}function ls(e,t,n){return typeof e.default=="function"?e.default(t,n):e.default}function Tr(e,t){return!e["~run"]({value:t},lc).issues}function j(e,t){return _e({kind:"schema",type:"array",reference:j,expects:"Array",async:!1,item:e,message:t,"~run"(n,r){let s=n.value;if(Array.isArray(s)){n.typed=!0,n.value=[];for(let i=0;i<s.length;i++){let o=s[i],a=this.item["~run"]({value:o},r);if(a.issues){let c={type:"array",origin:"value",input:s,key:i,value:o};for(let l of a.issues)l.path?l.path.unshift(c):l.path=[c],n.issues?.push(l);if(n.issues||(n.issues=a.issues),r.abortEarly){n.typed=!1;break}}a.typed||(n.typed=!1),n.value.push(a.value)}}else De(this,"type",n,r);return n}})}function Pn(e){return _e({kind:"schema",type:"bigint",reference:Pn,expects:"bigint",async:!1,message:e,"~run"(t,n){return typeof t.value=="bigint"?t.typed=!0:De(this,"type",t,n),t}})}function xt(e){return _e({kind:"schema",type:"boolean",reference:xt,expects:"boolean",async:!1,message:e,"~run"(t,n){return typeof t.value=="boolean"?t.typed=!0:De(this,"type",t,n),t}})}function bn(e){return _e({kind:"schema",type:"lazy",reference:bn,expects:"unknown",async:!1,getter:e,"~run"(t,n){return this.getter(t.value)["~run"](t,n)}})}function R(e,t){return _e({kind:"schema",type:"literal",reference:R,expects:Mi(e),async:!1,literal:e,message:t,"~run"(n,r){return np(n.value,this.literal)?n.typed=!0:De(this,"type",n,r),n}})}function V(e,t){return _e({kind:"schema",type:"nullable",reference:V,expects:`(${e.expects} | null)`,async:!1,wrapped:e,default:t,"~run"(n,r){return n.value===null&&(this.default!==void 0&&(n.value=ls(this,n,r)),n.value===null)?(n.typed=!0,n):this.wrapped["~run"](n,r)}})}function jt(e,t){return _e({kind:"schema",type:"nullish",reference:jt,expects:`(${e.expects} | null | undefined)`,async:!1,wrapped:e,default:t,"~run"(n,r){return(n.value===null||n.value===void 0)&&(this.default!==void 0&&(n.value=ls(this,n,r)),n.value===null||n.value===void 0)?(n.typed=!0,n):this.wrapped["~run"](n,r)}})}function K(e){return _e({kind:"schema",type:"number",reference:K,expects:"number",async:!1,message:e,"~run"(t,n){return typeof t.value=="number"&&!isNaN(t.value)?t.typed=!0:De(this,"type",t,n),t}})}function v(e,t){return _e({kind:"schema",type:"object",reference:v,expects:"Object",async:!1,entries:e,message:t,"~run"(n,r){let s=n.value;if(s&&typeof s=="object"){n.typed=!0,n.value={};for(let i in this.entries){let o=this.entries[i],a=i in s;if(a||(o.type==="exact_optional"||o.type==="optional"||o.type==="nullish")&&o.default!==void 0){let c=a?s[i]:ls(o),l=o["~run"]({value:c},r);if(l.issues){let f={type:"object",origin:"value",input:s,key:i,value:c};for(let m of l.issues)m.path?m.path.unshift(f):m.path=[f],n.issues?.push(m);if(n.issues||(n.issues=l.issues),r.abortEarly){n.typed=!1;break}}l.typed||(n.typed=!1),n.value[i]=l.value}else if(o.fallback!==void 0)n.value[i]=ip(o);else if(o.type!=="exact_optional"&&o.type!=="optional"&&o.type!=="nullish"&&(De(this,"key",n,r,{input:void 0,expected:`"${i}"`,path:[{type:"object",origin:"key",input:s,key:i,value:s[i]}]}),r.abortEarly))break}}else De(this,"type",n,r);return n}})}function ee(e,t){return _e({kind:"schema",type:"optional",reference:ee,expects:`(${e.expects} | undefined)`,async:!1,wrapped:e,default:t,"~run"(n,r){return n.value===void 0&&(this.default!==void 0&&(n.value=ls(this,n,r)),n.value===void 0)?(n.typed=!0,n):this.wrapped["~run"](n,r)}})}function vr(e,t){return _e({kind:"schema",type:"picklist",reference:vr,expects:Pi(e.map(Mi),"|"),async:!1,options:e,message:t,"~run"(n,r){return this.options.includes(n.value)?n.typed=!0:De(this,"type",n,r),n}})}function Tn(e,t,n){return _e({kind:"schema",type:"record",reference:Tn,expects:"Object",async:!1,key:e,value:t,message:n,"~run"(r,s){let i=r.value;if(i&&typeof i=="object"){r.typed=!0,r.value={};for(let o in i)if(rp(i,o)){let a=i[o],c=this.key["~run"]({value:o},s);if(c.issues){let f={type:"object",origin:"key",input:i,key:o,value:a};for(let m of c.issues)m.path=[f],r.issues?.push(m);if(r.issues||(r.issues=c.issues),s.abortEarly){r.typed=!1;break}}let l=this.value["~run"]({value:a},s);if(l.issues){let f={type:"object",origin:"value",input:i,key:o,value:a};for(let m of l.issues)m.path?m.path.unshift(f):m.path=[f],r.issues?.push(m);if(r.issues||(r.issues=l.issues),s.abortEarly){r.typed=!1;break}}(!c.typed||!l.typed)&&(r.typed=!1),c.typed&&(r.value[c.value]=l.value)}}else De(this,"type",r,s);return r}})}function x(e){return _e({kind:"schema",type:"string",reference:x,expects:"string",async:!1,message:e,"~run"(t,n){return typeof t.value=="string"?t.typed=!0:De(this,"type",t,n),t}})}function Er(e,t){return _e({kind:"schema",type:"tuple",reference:Er,expects:"Array",async:!1,items:e,message:t,"~run"(n,r){let s=n.value;if(Array.isArray(s)){n.typed=!0,n.value=[];for(let i=0;i<this.items.length;i++){let o=s[i],a=this.items[i]["~run"]({value:o},r);if(a.issues){let c={type:"array",origin:"value",input:s,key:i,value:o};for(let l of a.issues)l.path?l.path.unshift(c):l.path=[c],n.issues?.push(l);if(n.issues||(n.issues=a.issues),r.abortEarly){n.typed=!1;break}}a.typed||(n.typed=!1),n.value.push(a.value)}}else De(this,"type",n,r);return n}})}function cc(e){let t;if(e)for(let n of e)if(t)for(let r of n.issues)t.push(r);else t=n.issues;return t}function he(e,t){return _e({kind:"schema",type:"union",reference:he,expects:Pi(e.map(n=>n.expects),"|"),async:!1,options:e,message:t,"~run"(n,r){let s,i,o;for(let a of this.options){let c=a["~run"]({value:n.value},r);if(c.typed)if(c.issues)i?i.push(c):i=[c];else{s=c;break}else o?o.push(c):o=[c]}if(s)return s;if(i){if(i.length===1)return i[0];De(this,"type",n,r,{issues:cc(i)}),n.typed=!0}else{if(o?.length===1)return o[0];De(this,"type",n,r,{issues:cc(o)})}return n}})}function mt(){return _e({kind:"schema",type:"unknown",reference:mt,expects:"unknown",async:!1,"~run"(e){return e.typed=!0,e}})}function Ui(e,t,n){return _e({kind:"schema",type:"variant",reference:Ui,expects:"Object",async:!1,key:e,options:t,message:n,"~run"(r,s){let i=r.value;if(i&&typeof i=="object"){let o,a=0,c=this.key,l=[],f=(m,h)=>{for(let g of m.options){if(g.type==="variant")f(g,new Set(h).add(g.key));else{let S=!0,O=0;for(let I of h){let A=g.entries[I];if(I in i?A["~run"]({typed:!1,value:i[I]},lc).issues:A.type!=="exact_optional"&&A.type!=="optional"&&A.type!=="nullish"){S=!1,c!==I&&(a<O||a===O&&I in i&&!(c in i))&&(a=O,c=I,l=[]),c===I&&l.push(g.entries[I].expects);break}O++}if(S){let I=g["~run"]({value:i},s);(!o||!o.typed&&I.typed)&&(o=I)}}if(o&&!o.issues)break}};if(f(this,new Set([this.key])),o)return o;De(this,"type",r,s,{input:i[c],expected:Pi(l,"|"),path:[{type:"object",origin:"value",input:i,key:c,value:i[c]}]})}else De(this,"type",r,s);return r}})}function z(e,t,n){let r=e["~run"]({value:t},uc(n));if(r.issues)throw new sp(r.issues);return r.value}function W(...e){return _e({...e[0],pipe:e,"~run"(t,n){for(let r of e)if(r.kind!=="metadata"){if(t.issues&&(r.kind==="schema"||r.kind==="transformation")){t.typed=!1;break}(!t.issues||!n.abortEarly&&!n.abortPipeEarly)&&(t=r["~run"](t,n))}return t}})}function yt(e){let t=Object.keys(e).map(n=>v({[n]:e[n],$kind:R(n)}));return W(mt(),It(n=>fc(n,e)===void 0,({input:n,message:r})=>fc(n,e)??r),gn(op),Ui("$kind",t))}function dc(e){return typeof e!="object"||e===null?null:"$kind"in e&&typeof e.$kind=="string"?e.$kind:Object.keys(e).find(t=>t!=="$kind")??null}function op(e){if(typeof e!="object"||e===null||"$kind"in e)return e;let t=dc(e);return t===null?e:{...e,$kind:t}}function fc(e,t){let n=dc(e);if(!(n===null||Object.hasOwn(t,n)))return`Unsupported enum variant "${n}". Expected one of: ${Object.keys(t).map(r=>`"${r}"`).join(", ")}.`}function fs(e,t){return W(v({...t.entries,$kind:ee(R(e))}),gn(n=>({...n,$kind:e})))}var Bt=W(x(),gn(e=>N(e)),It(ot)),xe=Bt,tn=x(),ye=W(he([x(),W(K(),ne())]),It(e=>{try{return BigInt(e),BigInt(e)>=0&&BigInt(e)<=18446744073709551615n}catch{return!1}},"Invalid u64")),pc=W(K(),ne(),It(e=>e>=0&&e<2**32,"Invalid u32")),ht=v({objectId:Bt,version:ye,digest:x()}),te=he([fs("GasCoin",v({GasCoin:R(!0)})),fs("Input",v({Input:W(K(),ne()),type:ee(he([R("pure"),R("object"),R("withdrawal")]))})),fs("Result",v({Result:W(K(),ne())})),fs("NestedResult",v({NestedResult:Er([W(K(),ne()),W(K(),ne())])}))]),ap=v({budget:V(ye),price:V(ye),owner:V(Bt),payment:V(j(ht))}),l0=v({address:x(),module:x(),name:x(),typeParams:j(x())}),Li=he([v({$kind:R("address")}),v({$kind:R("bool")}),v({$kind:R("u8")}),v({$kind:R("u16")}),v({$kind:R("u32")}),v({$kind:R("u64")}),v({$kind:R("u128")}),v({$kind:R("u256")}),v({$kind:R("unknown")}),v({$kind:R("vector"),vector:bn(()=>Li)}),v({$kind:R("datatype"),datatype:v({typeName:x(),typeParameters:j(bn(()=>Li))})}),v({$kind:R("typeParameter"),index:W(K(),ne())})]),cp=v({reference:V(he([R("mutable"),R("immutable"),R("unknown")])),body:Li}),up=v({package:xe,module:x(),function:x(),typeArguments:j(x()),arguments:j(te),_argumentTypes:ee(V(j(cp)))}),lp=v({name:x(),inputs:Tn(x(),he([te,j(te)])),data:Tn(x(),mt())}),fp=yt({MoveCall:up,TransferObjects:v({objects:j(te),address:te}),SplitCoins:v({coin:te,amounts:j(te)}),MergeCoins:v({destination:te,sources:j(te)}),Publish:v({modules:j(tn),dependencies:j(xe)}),MakeMoveVec:v({type:V(x()),elements:j(te)}),Upgrade:v({modules:j(tn),dependencies:j(xe),package:xe,ticket:te}),$Intent:lp}),mc=yt({ImmOrOwnedObject:ht,SharedObject:v({objectId:xe,initialSharedVersion:ye,mutable:xt(),mutability:ee(R("NonExclusiveWrite"))}),Receiving:ht}),dp=yt({MaxAmountU64:ye}),pp=yt({Balance:x()}),mp=yt({Sender:R(!0),Sponsor:R(!0),SenderAllowance:v({funder:Bt,allowance:xe}),FrozenAddress:v({seizedFrom:Bt,seizeAuth:xe})}),Vi=v({reservation:dp,typeArg:pp,withdrawFrom:mp}),hp=yt({Object:mc,Pure:v({bytes:tn}),UnresolvedPure:v({value:mt()}),UnresolvedObject:v({objectId:xe,version:ee(V(ye)),digest:ee(V(x())),initialSharedVersion:ee(V(ye)),mutable:ee(V(xt()))}),FundsWithdrawal:Vi}),$i=yt({Object:mc,Pure:v({bytes:tn})}),Un=v({minEpoch:V(ye),maxEpoch:V(ye),minTimestamp:V(ye),maxTimestamp:V(ye),chain:x(),nonce:pc}),yp=v({epoch:ye,proposers:W(j(pc),It(e=>e.length>0,"Allowed proposers must not be empty"))}),wr=v({...Un.entries,allowedProposers:V(yp)}),Fi=yt({None:R(!0),Epoch:ye,ValidDuring:Un,Validity:wr}),Ln=v({version:R(2),sender:jt(Bt),expiration:jt(Fi),gasData:ap,inputs:j(hp),commands:j(fp)});function Vn(e){if(typeof e=="string")return N(e);if(e.Object)return e.Object.ImmOrOwnedObject?N(e.Object.ImmOrOwnedObject.objectId):e.Object.Receiving?N(e.Object.Receiving.objectId):N(e.Object.SharedObject.objectId);if(e.UnresolvedObject)return N(e.UnresolvedObject.objectId)}function hc(e,t,n){let r=s=>{switch(s.$kind){case"Input":{let i=t.get(s.Input);if(i===void 0)throw new Error(`Input ${s.Input} not found in input mapping`);return{...s,Input:i}}case"Result":{let i=n.get(s.Result);return i!==void 0?{...s,Result:i}:s}case"NestedResult":{let i=n.get(s.NestedResult[0]);return i!==void 0?{...s,NestedResult:[i,s.NestedResult[1]]}:s}default:return s}};switch(e.$kind){case"MoveCall":e.MoveCall.arguments=e.MoveCall.arguments.map(r);break;case"TransferObjects":e.TransferObjects.objects=e.TransferObjects.objects.map(r),e.TransferObjects.address=r(e.TransferObjects.address);break;case"SplitCoins":e.SplitCoins.coin=r(e.SplitCoins.coin),e.SplitCoins.amounts=e.SplitCoins.amounts.map(r);break;case"MergeCoins":e.MergeCoins.destination=r(e.MergeCoins.destination),e.MergeCoins.sources=e.MergeCoins.sources.map(r);break;case"MakeMoveVec":e.MakeMoveVec.elements=e.MakeMoveVec.elements.map(r);break;case"Upgrade":e.Upgrade.ticket=r(e.Upgrade.ticket);break;case"$Intent":{let s=e.$Intent.inputs;e.$Intent.inputs={};for(let[i,o]of Object.entries(s))e.$Intent.inputs[i]=Array.isArray(o)?o.map(r):r(o);break}case"Publish":break}}var gp=/^vector<(.+)>$/,bp=/^([^:]+)::([^:]+)::([^<]+)(<(.+)>)?/,at=class $n{static parseFromStr(t,n=!1){if(t==="address")return{address:null};if(t==="bool")return{bool:null};if(t==="u8")return{u8:null};if(t==="u16")return{u16:null};if(t==="u32")return{u32:null};if(t==="u64")return{u64:null};if(t==="u128")return{u128:null};if(t==="u256")return{u256:null};if(t==="signer")return{signer:null};let r=t.match(gp);if(r)return{vector:$n.parseFromStr(r[1],n)};let s=t.match(bp);if(s)return{struct:{address:n?N(s[1]):s[1],module:s[2],name:s[3],typeParams:s[5]===void 0?[]:$n.parseStructTypeArgs(s[5],n)}};throw new Error(`Encountered unexpected token when parsing type args for ${t}`)}static parseStructTypeArgs(t,n=!1){return hr(t).map(r=>$n.parseFromStr(r,n))}static tagToString(t){if("bool"in t)return"bool";if("u8"in t)return"u8";if("u16"in t)return"u16";if("u32"in t)return"u32";if("u64"in t)return"u64";if("u128"in t)return"u128";if("u256"in t)return"u256";if("address"in t)return"address";if("signer"in t)return"signer";if("vector"in t)return`vector<${$n.tagToString(t.vector)}>`;if("struct"in t){let n=t.struct,r=n.typeParams.map($n.tagToString).join(", ");return`${n.address}::${n.module}::${n.name}${r?`<${r}>`:""}`}throw new Error("Invalid TypeTag")}};function Tp(e){return u.u64({name:"unsafe_u64",...e}).transform({input:t=>t,output:t=>Number(t)})}function vp(e){return u.enum("Option",{None:null,Some:e})}var zi=new Int8Array(128).fill(-1);for(let e=0;e<16;e++)zi["0123456789abcdef".charCodeAt(e)]=e,zi["0123456789ABCDEF".charCodeAt(e)]=e;function Gi(e){return e<128?zi[e]:-1}function Ep(e){if(!e)return null;let t=e.length>=2&&e[0]==="0"&&(e[1]==="x"||e[1]==="X")?2:0;if(e.length-t>Dt*2)return null;let n=new Uint8Array(Dt),r=Dt-1,s=e.length-1;for(;s>=t+1;s-=2){let i=Gi(e.charCodeAt(s)),o=Gi(e.charCodeAt(s-1));if(i<0||o<0)return null;n[r--]=o<<4|i}if(s===t){let i=Gi(e.charCodeAt(s));if(i<0)return null;n[r]=i}return n}var P=u.bytes(Dt).transform({input:e=>{if(typeof e=="string"){let n=Ep(e);if(!n)throw new Error(`Invalid Sui address ${e}`);return n}let t=Ke(e);if(!t||!ot(N(t)))throw new Error(`Invalid Sui address ${t}`);return e},output:e=>`0x${Ke(e)}`}),oe=u.byteVector().transform({name:"ObjectDigest",input:e=>{let t=St(e);if(t.length!==32)throw new Error("ObjectDigest must be 32 bytes");return t},output:e=>it(e)}),bt=u.struct("SuiObjectRef",{objectId:P,version:u.u64(),digest:oe}),Wi=u.enum("SharedObjectMutability",{Immutable:null,Mutable:null,NonExclusiveWrite:null}),wp=u.struct("SharedObjectRef",{objectId:P,initialSharedVersion:u.u64(),mutability:Wi}),Ji=wp.transform({name:"SharedObjectRef",validate:({mutable:e})=>u.bool().validate(e),input:({mutable:e,mutability:t,...n})=>({...n,mutability:{[t??(e?"Mutable":"Immutable")]:!0}}),output:({mutability:e,...t})=>e.$kind==="NonExclusiveWrite"?{...t,mutable:!1,mutability:"NonExclusiveWrite"}:{...t,mutable:e.$kind==="Mutable"}}),qi=u.enum("ObjectArg",{ImmOrOwnedObject:bt,SharedObject:Ji,Receiving:bt}),Mt=u.enum("Owner",{AddressOwner:P,ObjectOwner:P,Shared:u.struct("Shared",{initialSharedVersion:u.u64()}),Immutable:null,ConsensusAddressOwner:u.struct("ConsensusAddressOwner",{startVersion:u.u64(),owner:P}),Party:u.struct("PartyOwner",{startVersion:u.u64(),permissions:u.struct("Party",{defaultPermissions:u.u64(),members:u.vector(u.struct("PartyMember",{address:P,permissions:u.u64()}))})})}),Sp=u.enum("Reservation",{MaxAmountU64:u.u64()}),kp=u.enum("WithdrawalType",{Balance:u.lazy(()=>Tt)}),Ip=u.enum("WithdrawFrom",{Sender:null,Sponsor:null,SenderAllowance:u.struct("SenderAllowance",{funder:P,allowance:P}),FrozenAddress:u.struct("FrozenAddress",{seizedFrom:P,seizeAuth:P})}),Op=u.struct("FundsWithdrawal",{reservation:Sp,typeArg:kp,withdrawFrom:Ip}),Sr=u.byteVector().transform({input:e=>typeof e=="string"?F(e):e,output:e=>Q(e)}),Hi=u.enum("CallArg",{Pure:u.struct("Pure",{bytes:Sr}),Object:qi,FundsWithdrawal:Op}),Xi=u.enum("TypeTag",{bool:null,u8:null,u64:null,u128:null,address:null,signer:null,vector:u.lazy(()=>Xi),struct:u.lazy(()=>ms),u16:null,u32:null,u256:null}),Tt=Xi.transform({input:e=>typeof e=="string"?at.parseFromStr(e,!0):e,output:e=>at.tagToString(e)}),gt=u.enum("Argument",{GasCoin:null,Input:u.u16(),Result:u.u16(),NestedResult:u.tuple([u.u16(),u.u16()])}),Yi=u.struct("ProgrammableMoveCall",{package:P,module:u.string(),function:u.string(),typeArguments:u.vector(Tt),arguments:u.vector(gt)}),Zi=u.enum("Command",{MoveCall:Yi,TransferObjects:u.struct("TransferObjects",{objects:u.vector(gt),address:gt}),SplitCoins:u.struct("SplitCoins",{coin:gt,amounts:u.vector(gt)}),MergeCoins:u.struct("MergeCoins",{destination:gt,sources:u.vector(gt)}),Publish:u.struct("Publish",{modules:u.vector(Sr),dependencies:u.vector(P)}),MakeMoveVec:u.struct("MakeMoveVec",{type:vp(Tt).transform({input:e=>e===null?{None:!0}:{Some:e},output:e=>e.Some??null}),elements:u.vector(gt)}),Upgrade:u.struct("Upgrade",{modules:u.vector(Sr),dependencies:u.vector(P),package:P,ticket:gt})}),kr=u.struct("ProgrammableTransaction",{inputs:u.vector(Hi),commands:u.vector(Zi)}),Ap=u.struct("ValidDuring",{minEpoch:u.option(u.u64()),maxEpoch:u.option(u.u64()),minTimestamp:u.option(u.u64()),maxTimestamp:u.option(u.u64()),chain:oe,nonce:u.u32()});function ds(e){if(e.length===0)throw new Error("Allowed proposers must not be empty");return e}function Qi(e){ds(e);for(let t=1;t<e.length;t++)if(e[t]<=e[t-1])throw new Error("Allowed proposers must be strictly increasing");return e}var Np=u.vector(u.u32()).transform({input:Qi,output:ds}),Cp=u.struct("AllowedProposers",{epoch:u.u64(),proposers:Np}),_p=u.struct("Validity",{minEpoch:u.option(u.u64()),maxEpoch:u.option(u.u64()),minTimestamp:u.option(u.u64()),maxTimestamp:u.option(u.u64()),chain:oe,nonce:u.u32(),allowedProposers:u.option(Cp)}),ps=u.enum("TransactionExpiration",{None:null,Epoch:Tp(),ValidDuring:Ap,Validity:_p}),ms=u.struct("StructTag",{address:P,module:u.string(),name:u.string(),typeParams:u.vector(Xi)}),hs=u.struct("GasData",{payment:u.vector(bt),owner:P,price:u.u64(),budget:u.u64()}),Ki=u.enum("IntentScope",{TransactionData:null,TransactionEffects:null,CheckpointSummary:null,PersonalMessage:null}),eo=u.enum("IntentVersion",{V0:null}),to=u.enum("AppId",{Sui:null}),no=u.struct("Intent",{scope:Ki,version:eo,appId:to});function ys(e){return u.struct(`IntentMessage<${e.name}>`,{intent:no,value:e})}var ro=u.enum("CompressedSignature",{ED25519:u.bytes(64),Secp256k1:u.bytes(64),Secp256r1:u.bytes(64),ZkLogin:u.byteVector(),Passkey:u.byteVector(),MLDSA65:u.bytes(3309),Secp384r1:u.bytes(96)}),so=u.enum("PublicKey",{ED25519:u.bytes(32),Secp256k1:u.bytes(33),Secp256r1:u.bytes(33),ZkLogin:u.byteVector(),Passkey:u.bytes(33),MLDSA65:u.bytes(1952),Secp384r1:u.bytes(49)}),io=u.struct("MultiSigPkMap",{pubKey:so,weight:u.u8()}),oo=u.struct("MultiSigPublicKey",{pkMap:u.vector(io),threshold:u.u16()}),yc=u.struct("MultiSig",{sigs:u.vector(ro),bitmap:u.u16(),multisigPk:oo}),gc=u.struct("PasskeyAuthenticator",{authenticatorData:u.byteVector(),clientDataJson:u.string(),userSignature:u.byteVector()}),ao=u.enum("MoveObjectType",{Other:ms,GasCoin:null,StakedSui:null,Coin:Tt,SuiBalanceAccumulatorField:null,BalanceAccumulatorField:Tt}),co=u.struct("TypeOrigin",{moduleName:u.string(),datatypeName:u.string(),package:P}),uo=u.struct("UpgradeInfo",{upgradedId:P,upgradedVersion:u.u64()}),lo=u.struct("MovePackage",{id:P,version:u.u64(),moduleMap:u.map(u.string(),u.byteVector()),typeOriginTable:u.vector(co),linkageTable:u.map(P,uo)}),fo=u.struct("MoveObject",{type:ao,hasPublicTransfer:u.bool(),version:u.u64(),contents:u.byteVector()}),Ir=u.enum("Data",{Move:fo,Package:lo}),bc=u.struct("ObjectInner",{data:Ir,owner:Mt,previousTransaction:oe,storageRebate:u.u64()});var Tc=u.struct("ChangeEpoch",{epoch:u.u64(),protocolVersion:u.u64(),storageCharge:u.u64(),computationCharge:u.u64(),storageRebate:u.u64(),nonRefundableStorageFee:u.u64(),epochStartTimestampMs:u.u64(),systemPackages:u.vector(u.struct("SystemPackage",{version:u.u64(),modules:u.vector(u.byteVector()),dependencies:u.vector(P)}))}),Rp=u.enum("GenesisObject",{RawObject:u.struct("RawObject",{data:Ir,owner:Mt})}),Dp=u.struct("GenesisTransaction",{objects:u.vector(Rp)}),xp=u.struct("ConsensusCommitPrologue",{epoch:u.u64(),round:u.u64(),commitTimestampMs:u.u64()}),jp=u.struct("ConsensusCommitPrologueV2",{epoch:u.u64(),round:u.u64(),commitTimestampMs:u.u64(),consensusCommitDigest:oe}),vc=u.enum("ConsensusDeterminedVersionAssignments",{CancelledTransactions:u.vector(u.struct("CancelledTransaction",{digest:oe,assignments:u.vector(u.struct("VersionAssignment",{objectId:P,version:u.u64()}))})),CancelledTransactionsV2:u.vector(u.struct("CancelledTransactionV2",{digest:oe,assignments:u.vector(u.struct("VersionAssignmentV2",{objectId:P,startVersion:u.u64(),version:u.u64()}))}))}),Bp=u.struct("ConsensusCommitPrologueV3",{epoch:u.u64(),round:u.u64(),subDagIndex:u.option(u.u64()),commitTimestampMs:u.u64(),consensusCommitDigest:oe,consensusDeterminedVersionAssignments:vc}),Mp=u.struct("ConsensusCommitPrologueV4",{epoch:u.u64(),round:u.u64(),subDagIndex:u.option(u.u64()),commitTimestampMs:u.u64(),consensusCommitDigest:oe,consensusDeterminedVersionAssignments:vc,additionalStateDigest:oe}),Pp=u.struct("ActiveJwk",{jwkId:u.struct("JwkId",{iss:u.string(),kid:u.string()}),jwk:u.struct("JWK",{kty:u.string(),e:u.string(),n:u.string(),alg:u.string()}),epoch:u.u64()}),Up=u.struct("AuthenticatorStateUpdate",{epoch:u.u64(),round:u.u64(),newActiveJwks:u.vector(Pp),authenticatorObjectInitialSharedVersion:u.u64()}),Lp=u.struct("RandomnessStateUpdate",{epoch:u.u64(),randomnessRound:u.u64(),randomBytes:u.byteVector(),randomnessObjectInitialSharedVersion:u.u64()}),Vp=u.struct("AuthenticatorStateExpire",{minEpoch:u.u64(),authenticatorObjectInitialSharedVersion:u.u64()}),$p=u.enum("ExecutionTimeObservationKey",{MoveEntryPoint:u.struct("MoveEntryPoint",{package:P,module:u.string(),function:u.string(),typeArguments:u.vector(Tt)}),TransferObjects:null,SplitCoins:null,MergeCoins:null,Publish:null,MakeMoveVec:null,Upgrade:null}),Fp=u.enum("StoredExecutionTimeObservations",{V1:u.vector(u.struct("ExecutionTimeObservation",{key:$p,observations:u.vector(u.struct("ValidatorExecutionTimeObservation",{validator:u.byteVector(),duration:u.struct("Duration",{secs:u.u64(),nanos:u.u32()})}))}))}),Gp=u.struct("WriteAccumulatorStorageCost",{storageCost:u.u64()}),zp=u.enum("EndOfEpochTransactionKind",{ChangeEpoch:Tc,AuthenticatorStateCreate:null,AuthenticatorStateExpire:Vp,RandomnessStateCreate:null,DenyListStateCreate:null,BridgeStateCreate:oe,BridgeCommitteeInit:u.u64(),StoreExecutionTimeObservations:Fp,AccumulatorRootCreate:null,CoinRegistryCreate:null,DisplayRegistryCreate:null,AddressAliasStateCreate:null,WriteAccumulatorStorageCost:Gp,ForwardingAddressRegistryCreate:null,FreezeListCreate:null}),po=u.enum("TransactionKind",{ProgrammableTransaction:kr,ChangeEpoch:Tc,Genesis:Dp,ConsensusCommitPrologue:xp,AuthenticatorStateUpdate:Up,EndOfEpochTransaction:u.vector(zp),RandomnessStateUpdate:Lp,ConsensusCommitPrologueV2:jp,ConsensusCommitPrologueV3:Bp,ConsensusCommitPrologueV4:Mp,ProgrammableSystemTransaction:kr}),mo=u.struct("TransactionDataV1",{kind:po,sender:P,gasData:hs,expiration:ps}),ho=u.enum("TransactionData",{V1:mo}),yo=u.struct("SenderSignedTransaction",{intentMessage:ys(ho),txSignatures:u.vector(Sr)}),Ec=u.vector(yo,{name:"SenderSignedData"});var Wp=u.enum("PackageUpgradeError",{UnableToFetchPackage:u.struct("UnableToFetchPackage",{packageId:P}),NotAPackage:u.struct("NotAPackage",{objectId:P}),IncompatibleUpgrade:null,DigestDoesNotMatch:u.struct("DigestDoesNotMatch",{digest:u.byteVector()}),UnknownUpgradePolicy:u.struct("UnknownUpgradePolicy",{policy:u.u8()}),PackageIDDoesNotMatch:u.struct("PackageIDDoesNotMatch",{packageId:P,ticketId:P})}),Jp=u.struct("ModuleId",{address:P,name:u.string()}),wc=u.struct("MoveLocation",{module:Jp,function:u.u16(),instruction:u.u16(),functionName:u.option(u.string())}),qp=u.enum("CommandArgumentError",{TypeMismatch:null,InvalidBCSBytes:null,InvalidUsageOfPureArg:null,InvalidArgumentToPrivateEntryFunction:null,IndexOutOfBounds:u.struct("IndexOutOfBounds",{idx:u.u16()}),SecondaryIndexOutOfBounds:u.struct("SecondaryIndexOutOfBounds",{resultIdx:u.u16(),secondaryIdx:u.u16()}),InvalidResultArity:u.struct("InvalidResultArity",{resultIdx:u.u16()}),InvalidGasCoinUsage:null,InvalidValueUsage:null,InvalidObjectByValue:null,InvalidObjectByMutRef:null,SharedObjectOperationNotAllowed:null,InvalidArgumentArity:null,InvalidTransferObject:null,InvalidMakeMoveVecNonObjectArgument:null,ArgumentWithoutValue:null,CannotMoveBorrowedValue:null,CannotWriteToExtendedReference:null,InvalidReferenceArgument:null,InvalidTxContext:null}),Hp=u.enum("TypeArgumentError",{TypeNotFound:null,ConstraintNotSatisfied:null}),Xp=u.enum("ExecutionFailureStatus",{InsufficientGas:null,InvalidGasObject:null,InvariantViolation:null,FeatureNotYetSupported:null,MoveObjectTooBig:u.struct("MoveObjectTooBig",{objectSize:u.u64(),maxObjectSize:u.u64()}),MovePackageTooBig:u.struct("MovePackageTooBig",{objectSize:u.u64(),maxObjectSize:u.u64()}),CircularObjectOwnership:u.struct("CircularObjectOwnership",{object:P}),InsufficientCoinBalance:null,CoinBalanceOverflow:null,PublishErrorNonZeroAddress:null,SuiMoveVerificationError:null,MovePrimitiveRuntimeError:u.option(wc),MoveAbort:u.struct("MoveAbort",{location:wc,abortCode:u.u64()}),VMVerificationOrDeserializationError:null,VMInvariantViolation:null,FunctionNotFound:null,ArityMismatch:null,TypeArityMismatch:null,NonEntryFunctionInvoked:null,CommandArgumentError:u.struct("CommandArgumentError",{argIdx:u.u16(),kind:qp}),TypeArgumentError:u.struct("TypeArgumentError",{argumentIdx:u.u16(),kind:Hp}),UnusedValueWithoutDrop:u.struct("UnusedValueWithoutDrop",{resultIdx:u.u16(),secondaryIdx:u.u16()}),InvalidPublicFunctionReturnType:u.struct("InvalidPublicFunctionReturnType",{idx:u.u16()}),InvalidTransferObject:null,EffectsTooLarge:u.struct("EffectsTooLarge",{currentSize:u.u64(),maxSize:u.u64()}),PublishUpgradeMissingDependency:null,PublishUpgradeDependencyDowngrade:null,PackageUpgradeError:u.struct("PackageUpgradeError",{upgradeError:Wp}),WrittenObjectsTooLarge:u.struct("WrittenObjectsTooLarge",{currentSize:u.u64(),maxSize:u.u64()}),CertificateDenied:null,SuiMoveVerificationTimedout:null,SharedObjectOperationNotAllowed:null,InputObjectDeleted:null,ExecutionCancelledDueToSharedObjectCongestion:u.struct("ExecutionCancelledDueToSharedObjectCongestion",{congestedObjects:u.vector(P)}),AddressDeniedForCoin:u.struct("AddressDeniedForCoin",{address:P,coinType:u.string()}),CoinTypeGlobalPause:u.struct("CoinTypeGlobalPause",{coinType:u.string()}),ExecutionCancelledDueToRandomnessUnavailable:null,MoveVectorElemTooBig:u.struct("MoveVectorElemTooBig",{valueSize:u.u64(),maxScaledSize:u.u64()}),MoveRawValueTooBig:u.struct("MoveRawValueTooBig",{valueSize:u.u64(),maxScaledSize:u.u64()}),InvalidLinkage:null,InsufficientFundsForWithdraw:null,NonExclusiveWriteInputObjectModified:u.struct("NonExclusiveWriteInputObjectModified",{id:P}),TransactionExpired:null}),bs=u.enum("ExecutionStatus",{Success:null,Failure:u.struct("Failure",{error:Xp,command:u.option(u.u64())})}),Sc=u.struct("GasCostSummary",{computationCost:u.u64(),storageCost:u.u64(),storageRebate:u.u64(),nonRefundableStorageFee:u.u64()}),gs=u.struct("ObjectReferenceWithOwner",{reference:bt,owner:Mt}),Yp=u.struct("TransactionEffectsV1",{status:bs,executedEpoch:u.u64(),gasUsed:Sc,modifiedAtVersions:u.vector(u.struct("ModifiedAtVersion",{objectId:P,version:u.u64()})),sharedObjects:u.vector(bt),transactionDigest:oe,created:u.vector(gs),mutated:u.vector(gs),unwrapped:u.vector(gs),deleted:u.vector(bt),unwrappedThenDeleted:u.vector(bt),wrapped:u.vector(bt),gasObject:gs,eventsDigest:u.option(oe),dependencies:u.vector(oe)}),kc=u.struct("VersionDigest",{version:u.u64(),digest:oe}),Zp=u.enum("ObjectIn",{NotExist:null,Exist:u.struct("ObjectInExist",{version:u.u64(),digest:oe,owner:Mt})}),Qp=u.struct("AccumulatorAddress",{address:P,ty:Tt}),Kp=u.enum("AccumulatorOperation",{Merge:null,Split:null}),em=u.enum("AccumulatorValue",{Integer:u.u64(),IntegerTuple:u.struct("IntegerTuple",{first:u.u64(),second:u.u64()}),EventDigest:u.vector(u.struct("EventDigestEntry",{eventIndex:u.u64(),digest:oe}))}),tm=u.struct("AccumulatorWriteV1",{address:Qp,operation:Kp,value:em}),nm=u.enum("ObjectOut",{NotExist:null,ObjectWrite:u.struct("ObjectWrite",{digest:oe,owner:Mt}),PackageWrite:kc,AccumulatorWriteV1:tm}),rm=u.enum("IDOperation",{None:null,Created:null,Deleted:null}),sm=u.enum("UnchangedConsensusKind",{ReadOnlyRoot:kc,MutateConsensusStreamEnded:u.u64(),ReadConsensusStreamEnded:u.u64(),Cancelled:u.u64(),PerEpochConfig:null}),im=u.struct("TransactionEffectsV2",{status:bs,executedEpoch:u.u64(),gasUsed:Sc,transactionDigest:oe,gasObjectIndex:u.option(u.u32()),eventsDigest:u.option(oe),dependencies:u.vector(oe),lamportVersion:u.u64(),changedObjects:u.vector(u.struct("ChangedObject",{objectId:P,inputState:Zp,outputState:nm,idOperation:rm})),unchangedConsensusObjects:u.vector(u.struct("UnchangedConsensusObject",{objectId:P,kind:sm})),auxDataDigest:u.option(oe)}),Ic=u.enum("TransactionEffects",{V1:Yp,V2:im});function Fn(e){switch(e){case"u8":return u.u8();case"u16":return u.u16();case"u32":return u.u32();case"u64":return u.u64();case"u128":return u.u128();case"u256":return u.u256();case"bool":return u.bool();case"string":return u.string();case"id":case"address":return P}let t=e.match(/^(vector|option)<(.+)>$/);if(t){let[n,r]=t.slice(1);return n==="vector"?u.vector(Fn(r)):u.option(Fn(r))}throw new Error(`Invalid Pure type name: ${e}`)}var _={...u,U8:u.u8(),U16:u.u16(),U32:u.u32(),U64:u.u64(),U128:u.u128(),U256:u.u256(),ULEB128:u.uleb128(),Bool:u.bool(),String:u.string(),Address:P,AppId:to,Argument:gt,CallArg:Hi,Command:Zi,CompressedSignature:ro,Data:Ir,GasData:hs,Intent:no,IntentMessage:ys,IntentScope:Ki,IntentVersion:eo,MoveObject:fo,MoveObjectType:ao,MovePackage:lo,MultiSig:yc,MultiSigPkMap:io,MultiSigPublicKey:oo,Object:bc,ObjectArg:qi,ObjectDigest:oe,Owner:Mt,PasskeyAuthenticator:gc,ProgrammableMoveCall:Yi,ProgrammableTransaction:kr,PublicKey:so,SenderSignedData:Ec,SenderSignedTransaction:yo,SharedObjectMutability:Wi,SharedObjectRef:Ji,StructTag:ms,SuiObjectRef:bt,TransactionData:ho,TransactionDataV1:mo,TransactionEffects:Ic,TransactionExpiration:ps,TransactionKind:po,TypeOrigin:co,TypeTag:Tt,UpgradeInfo:uo};var go=v({digest:x(),objectId:x(),version:he([W(K(),ne()),x(),Pn()])}),om=yt({ImmOrOwned:go,Shared:v({objectId:xe,initialSharedVersion:ye,mutable:xt()}),Receiving:go}),Oc=yt({Object:om,Pure:j(W(K(),ne()))}),Nc=he([v({kind:R("Input"),index:W(K(),ne()),value:mt(),type:ee(R("object"))}),v({kind:R("Input"),index:W(K(),ne()),value:mt(),type:R("pure")})]),am=he([v({Epoch:W(K(),ne())}),v({None:V(R(!0))}),v({ValidDuring:Un}),v({Validity:wr})]);function cm(e){if(!e)return null;switch(e.$kind){case"Epoch":return{Epoch:Number(e.Epoch)};case"ValidDuring":return{ValidDuring:e.ValidDuring};case"Validity":return{Validity:e.Validity};case"None":return{None:!0};default:throw new Error(`Unknown transaction expiration: ${JSON.stringify(e)}`)}}function um(e){if(!e)return null;if("Epoch"in e)return{Epoch:e.Epoch};if("ValidDuring"in e)return{ValidDuring:e.ValidDuring};if("Validity"in e)return{Validity:e.Validity};if("None"in e)return{None:!0};throw new Error(`Unknown transaction expiration in v1 transaction data: ${Object.keys(e).join(", ")}`)}var Ac=W(he([K(),x(),Pn()]),It(e=>{if(!["string","number","bigint"].includes(typeof e))return!1;try{return BigInt(e),!0}catch{return!1}})),bo=he([v({bool:V(R(!0))}),v({u8:V(R(!0))}),v({u64:V(R(!0))}),v({u128:V(R(!0))}),v({address:V(R(!0))}),v({signer:V(R(!0))}),v({vector:bn(()=>bo)}),v({struct:bn(()=>lm)}),v({u16:V(R(!0))}),v({u32:V(R(!0))}),v({u256:V(R(!0))})]),lm=v({address:x(),module:x(),name:x(),typeParams:j(bo)}),fm=v({budget:ee(Ac),price:ee(Ac),payment:ee(j(go)),owner:ee(x())}),dm=[Nc,v({kind:R("GasCoin")}),v({kind:R("Result"),index:W(K(),ne())}),v({kind:R("NestedResult"),index:W(K(),ne()),resultIndex:W(K(),ne())})],Lt=he([...dm]),pm=v({kind:R("MoveCall"),target:W(x(),It(e=>e.split("::").length===3)),typeArguments:j(x()),arguments:j(Lt)}),mm=v({kind:R("TransferObjects"),objects:j(Lt),address:Lt}),hm=v({kind:R("SplitCoins"),coin:Lt,amounts:j(Lt)}),ym=v({kind:R("MergeCoins"),destination:Lt,sources:j(Lt)}),gm=v({kind:R("MakeMoveVec"),type:he([v({Some:bo}),v({None:V(R(!0))})]),objects:j(Lt)}),bm=he([pm,mm,hm,ym,v({kind:R("Publish"),modules:j(j(W(K(),ne()))),dependencies:j(x())}),v({kind:R("Upgrade"),modules:j(j(W(K(),ne()))),dependencies:j(x()),packageId:x(),ticket:Lt}),gm]),L0=v({version:R(1),sender:ee(x()),expiration:jt(am),gasConfig:fm,inputs:j(Nc),transactions:j(bm)});function Cc(e){let t=e.inputs.map((n,r)=>{if(n.Object)return{kind:"Input",index:r,value:{Object:n.Object.ImmOrOwnedObject?{ImmOrOwned:n.Object.ImmOrOwnedObject}:n.Object.Receiving?{Receiving:{digest:n.Object.Receiving.digest,version:n.Object.Receiving.version,objectId:n.Object.Receiving.objectId}}:{Shared:{mutable:n.Object.SharedObject.mutable,initialSharedVersion:n.Object.SharedObject.initialSharedVersion,objectId:n.Object.SharedObject.objectId}}},type:"object"};if(n.Pure)return{kind:"Input",index:r,value:{Pure:Array.from(F(n.Pure.bytes))},type:"pure"};if(n.UnresolvedPure)return{kind:"Input",type:"pure",index:r,value:n.UnresolvedPure.value};if(n.UnresolvedObject)return{kind:"Input",type:"object",index:r,value:n.UnresolvedObject.objectId};throw new Error("Invalid input")});return{version:1,sender:e.sender??void 0,expiration:cm(e.expiration),gasConfig:{owner:e.gasData.owner??void 0,budget:e.gasData.budget??void 0,price:e.gasData.price??void 0,payment:e.gasData.payment??void 0},inputs:t,transactions:e.commands.map(n=>{if(n.MakeMoveVec)return{kind:"MakeMoveVec",type:n.MakeMoveVec.type===null?{None:!0}:{Some:at.parseFromStr(n.MakeMoveVec.type)},objects:n.MakeMoveVec.elements.map(r=>Pt(r,t))};if(n.MergeCoins)return{kind:"MergeCoins",destination:Pt(n.MergeCoins.destination,t),sources:n.MergeCoins.sources.map(r=>Pt(r,t))};if(n.MoveCall)return{kind:"MoveCall",target:`${n.MoveCall.package}::${n.MoveCall.module}::${n.MoveCall.function}`,typeArguments:n.MoveCall.typeArguments,arguments:n.MoveCall.arguments.map(r=>Pt(r,t))};if(n.Publish)return{kind:"Publish",modules:n.Publish.modules.map(r=>Array.from(F(r))),dependencies:n.Publish.dependencies};if(n.SplitCoins)return{kind:"SplitCoins",coin:Pt(n.SplitCoins.coin,t),amounts:n.SplitCoins.amounts.map(r=>Pt(r,t))};if(n.TransferObjects)return{kind:"TransferObjects",objects:n.TransferObjects.objects.map(r=>Pt(r,t)),address:Pt(n.TransferObjects.address,t)};if(n.Upgrade)return{kind:"Upgrade",modules:n.Upgrade.modules.map(r=>Array.from(F(r))),dependencies:n.Upgrade.dependencies,packageId:n.Upgrade.package,ticket:Pt(n.Upgrade.ticket,t)};throw new Error(`Unknown transaction ${Object.keys(n)}`)})}}function Pt(e,t){if(e.$kind==="GasCoin")return{kind:"GasCoin"};if(e.$kind==="Result")return{kind:"Result",index:e.Result};if(e.$kind==="NestedResult")return{kind:"NestedResult",index:e.NestedResult[0],resultIndex:e.NestedResult[1]};if(e.$kind==="Input")return t[e.Input];throw new Error(`Invalid argument ${Object.keys(e)}`)}function _c(e){return z(Ln,{version:2,sender:e.sender??null,expiration:um(e.expiration),gasData:{owner:e.gasConfig.owner??null,budget:e.gasConfig.budget?.toString()??null,price:e.gasConfig.price?.toString()??null,payment:e.gasConfig.payment?.map(t=>({digest:t.digest,objectId:t.objectId,version:t.version.toString()}))??null},inputs:e.inputs.map(t=>{if(t.kind==="Input"){if(Tr(Oc,t.value)){let n=z(Oc,t.value);if(n.Object){if(n.Object.ImmOrOwned)return{Object:{ImmOrOwnedObject:{objectId:n.Object.ImmOrOwned.objectId,version:String(n.Object.ImmOrOwned.version),digest:n.Object.ImmOrOwned.digest}}};if(n.Object.Shared)return{Object:{SharedObject:{mutable:n.Object.Shared.mutable??null,initialSharedVersion:n.Object.Shared.initialSharedVersion,objectId:n.Object.Shared.objectId}}};if(n.Object.Receiving)return{Object:{Receiving:{digest:n.Object.Receiving.digest,version:String(n.Object.Receiving.version),objectId:n.Object.Receiving.objectId}}};throw new Error("Invalid object input")}return{Pure:{bytes:Q(new Uint8Array(n.Pure))}}}return t.type==="object"?{UnresolvedObject:{objectId:t.value}}:{UnresolvedPure:{value:t.value}}}throw new Error("Invalid input")}),commands:e.transactions.map(t=>{switch(t.kind){case"MakeMoveVec":return{MakeMoveVec:{type:"Some"in t.type?at.tagToString(t.type.Some):null,elements:t.objects.map(n=>Ut(n))}};case"MergeCoins":return{MergeCoins:{destination:Ut(t.destination),sources:t.sources.map(n=>Ut(n))}};case"MoveCall":{let[n,r,s]=t.target.split("::");return{MoveCall:{package:n,module:r,function:s,typeArguments:t.typeArguments,arguments:t.arguments.map(i=>Ut(i))}}}case"Publish":return{Publish:{modules:t.modules.map(n=>Q(Uint8Array.from(n))),dependencies:t.dependencies}};case"SplitCoins":return{SplitCoins:{coin:Ut(t.coin),amounts:t.amounts.map(n=>Ut(n))}};case"TransferObjects":return{TransferObjects:{objects:t.objects.map(n=>Ut(n)),address:Ut(t.address)}};case"Upgrade":return{Upgrade:{modules:t.modules.map(n=>Q(Uint8Array.from(n))),dependencies:t.dependencies,package:t.packageId,ticket:Ut(t.ticket)}}}throw new Error(`Unknown transaction ${Object.keys(t)}`)})})}function Ut(e){switch(e.kind){case"GasCoin":return{GasCoin:!0};case"Result":return{Result:e.index};case"NestedResult":return{NestedResult:[e.index,e.resultIndex]};case"Input":return{Input:e.index}}}function Rc(e){return e instanceof Uint8Array||ArrayBuffer.isView(e)&&e.constructor.name==="Uint8Array"&&"BYTES_PER_ELEMENT"in e&&e.BYTES_PER_ELEMENT===1}var Ts=e=>e?`"${e}" `:"",To=(e,t)=>Object.prototype.hasOwnProperty.call(e,t);function Or(e,t=""){if(typeof e!="number")throw new TypeError(Ts(t)+"expected number, got "+typeof e);if(!Number.isSafeInteger(e)||e<0)throw new RangeError(Ts(t)+"expected integer >= 0, got "+e);return e}function nn(e,t,n=""){if(Rc(e)&&(t===void 0||e.length===t))return e;t!==void 0&&Or(t,"length");let r=Rc(e),s=t!==void 0?` of length ${t}`:"",i=r?`length=${e.length}`:`type=${typeof e}`,o=Ts(n)+"expected Uint8Array"+s+", got "+i;throw r?new RangeError(o):new TypeError(o)}function vo(e){return Uint8Array.from(nn(e))}var Tm=(e,t)=>{if(e===null||typeof e!="object"||Array.isArray(e)||Object.prototype.toString.call(e)!=="[object Object]")throw new TypeError(Ts(t==="object"?"":t)+"expected object, got type="+typeof e)},Dc=(e,t)=>{if(Tm(e,t),ArrayBuffer.isView(e))throw new TypeError(`"${t}" expected object, got ArrayBuffer view`);if(To(e,"__proto__"))throw new TypeError(`"${t}.__proto__" is not allowed`)};function Eo(e,t=!0){if(t!==!0&&t!==!1)throw new TypeError('"checkFinished" expected boolean, got type='+typeof t);if(e.destroyed)throw new Error("hash was destroyed");if(t&&e.finished)throw new Error("digest() was already called")}function xc(e,t){nn(e,void 0,"output");let n=t.outputLen;if(!(e.length>=n))throw new RangeError('"output" expected length >= '+n)}function vs(e){return new Uint32Array(e.buffer,e.byteOffset,Math.floor(e.byteLength/4))}function wo(...e){for(let t=0;t<e.length;t++)e[t].fill(0)}var Es=new Uint8Array(new Uint32Array([287454020]).buffer)[0]===68;function jc(e){return e<<24&4278190080|e<<8&16711680|e>>>8&65280|e>>>24&255}var ws=Es?e=>e:e=>jc(e)>>>0;function vm(e){for(let t=0;t<e.length;t++)e[t]=jc(e[t]);return e}var Bc=Es?e=>e:vm;function Mc(e,t,n="opts",r=[]){Dc(e,"defaults"),t!==void 0&&Dc(t,n);let s=Object.assign(Object.create(null),e,t);if(t===void 0)return s;let i=Object.getPrototypeOf(t);if((i===Object.prototype||i===null)&&Object.getOwnPropertyNames(t).length===Object.keys(t).length)return s;for(let o of r.concat(Object.keys(e)))if(To(t,o))Object.prototype.propertyIsEnumerable.call(t,o)||(s[o]=t[o]);else if(o in t){for(let a=i;a!==null;a=Object.getPrototypeOf(a))if(To(a,o)){if(a===Object.prototype)break;throw new TypeError(`"${o}" option must be an own property`)}}return s}function Em(e,t,n){let r=t(void 0);return e.outputLen=r.outputLen,e.blockLen=r.blockLen,e.canXOF=r.canXOF,e.create=s=>t(s),n&&Object.assign(e,n),Object.freeze(e)}function Pc(e,t){return Em((r,s)=>{let i=e(s);try{return i.update(r).digest()}catch(o){throw i.destroy(),o}},e,t)}var Uc=(()=>{let e="0123456789abcdefea489fd61c02b753b8c052fdae3671947931dcbe265a40f8905724afe1bc683d2c6a0b834d75fe19c51fed4a0763928bdb7ec13950f4862a6fe9b308c2d714a5a2847615fb9e3cd0",t=new Uint8Array(256);for(let n=0;n<256;n++)t[n]=parseInt(e[n%160],16);return t})();var wm=["dkLen","key","salt","personalization"],ke=Int32Array.from([4089235720,1779033703,2227873595,3144134277,4271175723,1013904242,1595750129,2773480762,2917565137,1359893119,725511199,2600822924,4215389547,528734635,327033209,1541459225]),Sm=(()=>{let e=new Uint8Array(192);for(let t=0;t<192;t++)e[t]=Uc[t]<<1;return e})(),Ss=Bc;function km(e,t={},n,r,s){if(Or(n),e<=0||e>n)throw new Error('"dkLen" must be 1..'+n+", got "+e);let{key:i,salt:o,personalization:a}=t;if(i!==void 0&&(nn(i,void 0,"key"),i.length<1||i.length>n))throw new Error('"key" expected to be undefined or of length=1..'+n);o!==void 0&&nn(o,r,"salt"),a!==void 0&&nn(a,s,"personalization")}var So=class{constructor(t,n,r){Qe(this,"S");Qe(this,"buffer");Qe(this,"buffer32");Qe(this,"words");Qe(this,"finished",!1);Qe(this,"destroyed",!1);Qe(this,"length",0);Qe(this,"pos",0);Qe(this,"blockLen");Qe(this,"outputLen");Qe(this,"canXOF",!1);Or(t),Or(n),this.blockLen=t,this.outputLen=n,this.buffer=new Uint8Array(t),this.words=r||Uint32Array,this.buffer32=new this.words(this.buffer.buffer,0,t>>>2)}update(t){Eo(this),nn(t);let{blockLen:n,buffer:r,buffer32:s}=this,i=t.length,o=t.byteOffset,a=t.buffer;for(let c=0;c<i;){this.pos===n&&(Ss(s),this.compress(s,0,!1),Ss(s),this.pos=0);let l=Math.min(n-this.pos,i-c),f=o+c;if(Es&&l===n&&!(f%4)&&c+l<i){let m=new this.words(a,f,Math.floor((i-c)/4));for(let h=0;c+n<i;h+=s.length,c+=n)this.length+=n,this.compress(m,h,!1);continue}r.set(c===0&&l===i?t:t.subarray(c,c+l),this.pos),this.pos+=l,this.length+=l,c+=l}return this}digestInto(t){if(Eo(this),xc(t,this),t.byteOffset&3)throw new RangeError('"output" expected 4-byte aligned byteOffset, got '+t.byteOffset);let{pos:n,buffer32:r}=this;this.finished=!0,this.buffer.fill(0,n),Ss(r),this.compress(r,0,!0),Ss(r);let s=this.get(),i=t===this.buffer?r:vs(t),o=Math.floor(this.outputLen/4);for(let f=0;f<o;f++)i[f]=ws(s[f]);let a=this.outputLen%4;if(!a)return;let c=o*4,l=s[o];for(let f=0;f<a;f++)t[c+f]=l>>>8*f}digest(){let{buffer:t,outputLen:n}=this;this.digestInto(t);let r=t.slice(0,n);return this.destroy(),r}_cloneInto(t){let{buffer:n,length:r,finished:s,destroyed:i,outputLen:o,pos:a}=this;return t||(t=new this.constructor({dkLen:o})),this.S&&t.S.set(this.S),t.buffer.set(n),t.destroyed=i,t.finished=s,t.length=r,t.pos=a,t.outputLen=o,t}clone(){return this._cloneInto()}},ko=class extends So{constructor(n={}){n=Mc({},n,"opts",wm);let r=n.dkLen===void 0?64:n.dkLen;super(128,r,Int32Array);Qe(this,"S",ke.slice());km(r,n,64,16,16);let{key:s,personalization:i,salt:o}=n,a=0;s!==void 0&&(nn(s,void 0,"key"),a=s.length);let c=this.S;if(c[0]^=this.outputLen|a<<8|65536|1<<24,o!==void 0){let l=vs(vo(o));for(let f=0;f<4;f++)c[8+f]^=ws(l[f])}if(i!==void 0){let l=vs(vo(i));for(let f=0;f<4;f++)c[12+f]^=ws(l[f])}if(s!==void 0){let l=new Uint8Array(this.blockLen);l.set(s),this.update(l),wo(l)}}get(){return this.S}compress(n,r,s){let i=this.length,o=this.S,a=o[0],c=o[1],l=o[2],f=o[3],m=o[4],h=o[5],g=o[6],S=o[7],O=o[8],I=o[9],A=o[10],L=o[11],H=o[12],se=o[13],Oe=o[14],Z=o[15],ge=ke[0],Me=ke[1],pe=ke[2],Ae=ke[3],ue=ke[4],Ne=ke[5],ve=ke[6],Le=ke[7],Re=ke[8]^(i|0),X=ke[9]^(i/4294967296|0),me=ke[10],we=ke[11],Se=s?~ke[12]:ke[12],Ve=s?~ke[13]:ke[13],Ye=ke[14],Ze=ke[15],y=0,p=0,B=0,Pe=Sm;for(let Ce=0;Ce<192;Ce+=16)B=Pe[Ce],p=a+O|0,y=+(p>>>0<a>>>0),a=p+n[r+B]|0,y=y+ +(a>>>0<p>>>0)|0,c=((c+I|0)+n[r+B+1]|0)+y|0,y=X^c,p=Re^a,X=p,Re=y,p=ge+Re|0,Me=(Me+X|0)+ +(p>>>0<ge>>>0)|0,ge=p,y=I^Me,p=O^ge,I=y>>>24|p<<8,O=y<<8|p>>>24,B=Pe[Ce+1],p=a+O|0,y=+(p>>>0<a>>>0),a=p+n[r+B]|0,y=y+ +(a>>>0<p>>>0)|0,c=((c+I|0)+n[r+B+1]|0)+y|0,y=X^c,p=Re^a,X=y>>>16|p<<16,Re=y<<16|p>>>16,p=ge+Re|0,Me=(Me+X|0)+ +(p>>>0<ge>>>0)|0,ge=p,y=I^Me,p=O^ge,I=y<<1|p>>>31,O=y>>>31|p<<1,B=Pe[Ce+2],p=l+A|0,y=+(p>>>0<l>>>0),l=p+n[r+B]|0,y=y+ +(l>>>0<p>>>0)|0,f=((f+L|0)+n[r+B+1]|0)+y|0,y=we^f,p=me^l,we=p,me=y,p=pe+me|0,Ae=(Ae+we|0)+ +(p>>>0<pe>>>0)|0,pe=p,y=L^Ae,p=A^pe,L=y>>>24|p<<8,A=y<<8|p>>>24,B=Pe[Ce+3],p=l+A|0,y=+(p>>>0<l>>>0),l=p+n[r+B]|0,y=y+ +(l>>>0<p>>>0)|0,f=((f+L|0)+n[r+B+1]|0)+y|0,y=we^f,p=me^l,we=y>>>16|p<<16,me=y<<16|p>>>16,p=pe+me|0,Ae=(Ae+we|0)+ +(p>>>0<pe>>>0)|0,pe=p,y=L^Ae,p=A^pe,L=y<<1|p>>>31,A=y>>>31|p<<1,B=Pe[Ce+4],p=m+H|0,y=+(p>>>0<m>>>0),m=p+n[r+B]|0,y=y+ +(m>>>0<p>>>0)|0,h=((h+se|0)+n[r+B+1]|0)+y|0,y=Ve^h,p=Se^m,Ve=p,Se=y,p=ue+Se|0,Ne=(Ne+Ve|0)+ +(p>>>0<ue>>>0)|0,ue=p,y=se^Ne,p=H^ue,se=y>>>24|p<<8,H=y<<8|p>>>24,B=Pe[Ce+5],p=m+H|0,y=+(p>>>0<m>>>0),m=p+n[r+B]|0,y=y+ +(m>>>0<p>>>0)|0,h=((h+se|0)+n[r+B+1]|0)+y|0,y=Ve^h,p=Se^m,Ve=y>>>16|p<<16,Se=y<<16|p>>>16,p=ue+Se|0,Ne=(Ne+Ve|0)+ +(p>>>0<ue>>>0)|0,ue=p,y=se^Ne,p=H^ue,se=y<<1|p>>>31,H=y>>>31|p<<1,B=Pe[Ce+6],p=g+Oe|0,y=+(p>>>0<g>>>0),g=p+n[r+B]|0,y=y+ +(g>>>0<p>>>0)|0,S=((S+Z|0)+n[r+B+1]|0)+y|0,y=Ze^S,p=Ye^g,Ze=p,Ye=y,p=ve+Ye|0,Le=(Le+Ze|0)+ +(p>>>0<ve>>>0)|0,ve=p,y=Z^Le,p=Oe^ve,Z=y>>>24|p<<8,Oe=y<<8|p>>>24,B=Pe[Ce+7],p=g+Oe|0,y=+(p>>>0<g>>>0),g=p+n[r+B]|0,y=y+ +(g>>>0<p>>>0)|0,S=((S+Z|0)+n[r+B+1]|0)+y|0,y=Ze^S,p=Ye^g,Ze=y>>>16|p<<16,Ye=y<<16|p>>>16,p=ve+Ye|0,Le=(Le+Ze|0)+ +(p>>>0<ve>>>0)|0,ve=p,y=Z^Le,p=Oe^ve,Z=y<<1|p>>>31,Oe=y>>>31|p<<1,B=Pe[Ce+8],p=a+A|0,y=+(p>>>0<a>>>0),a=p+n[r+B]|0,y=y+ +(a>>>0<p>>>0)|0,c=((c+L|0)+n[r+B+1]|0)+y|0,y=Ze^c,p=Ye^a,Ze=p,Ye=y,p=ue+Ye|0,Ne=(Ne+Ze|0)+ +(p>>>0<ue>>>0)|0,ue=p,y=L^Ne,p=A^ue,L=y>>>24|p<<8,A=y<<8|p>>>24,B=Pe[Ce+9],p=a+A|0,y=+(p>>>0<a>>>0),a=p+n[r+B]|0,y=y+ +(a>>>0<p>>>0)|0,c=((c+L|0)+n[r+B+1]|0)+y|0,y=Ze^c,p=Ye^a,Ze=y>>>16|p<<16,Ye=y<<16|p>>>16,p=ue+Ye|0,Ne=(Ne+Ze|0)+ +(p>>>0<ue>>>0)|0,ue=p,y=L^Ne,p=A^ue,L=y<<1|p>>>31,A=y>>>31|p<<1,B=Pe[Ce+10],p=l+H|0,y=+(p>>>0<l>>>0),l=p+n[r+B]|0,y=y+ +(l>>>0<p>>>0)|0,f=((f+se|0)+n[r+B+1]|0)+y|0,y=X^f,p=Re^l,X=p,Re=y,p=ve+Re|0,Le=(Le+X|0)+ +(p>>>0<ve>>>0)|0,ve=p,y=se^Le,p=H^ve,se=y>>>24|p<<8,H=y<<8|p>>>24,B=Pe[Ce+11],p=l+H|0,y=+(p>>>0<l>>>0),l=p+n[r+B]|0,y=y+ +(l>>>0<p>>>0)|0,f=((f+se|0)+n[r+B+1]|0)+y|0,y=X^f,p=Re^l,X=y>>>16|p<<16,Re=y<<16|p>>>16,p=ve+Re|0,Le=(Le+X|0)+ +(p>>>0<ve>>>0)|0,ve=p,y=se^Le,p=H^ve,se=y<<1|p>>>31,H=y>>>31|p<<1,B=Pe[Ce+12],p=m+Oe|0,y=+(p>>>0<m>>>0),m=p+n[r+B]|0,y=y+ +(m>>>0<p>>>0)|0,h=((h+Z|0)+n[r+B+1]|0)+y|0,y=we^h,p=me^m,we=p,me=y,p=ge+me|0,Me=(Me+we|0)+ +(p>>>0<ge>>>0)|0,ge=p,y=Z^Me,p=Oe^ge,Z=y>>>24|p<<8,Oe=y<<8|p>>>24,B=Pe[Ce+13],p=m+Oe|0,y=+(p>>>0<m>>>0),m=p+n[r+B]|0,y=y+ +(m>>>0<p>>>0)|0,h=((h+Z|0)+n[r+B+1]|0)+y|0,y=we^h,p=me^m,we=y>>>16|p<<16,me=y<<16|p>>>16,p=ge+me|0,Me=(Me+we|0)+ +(p>>>0<ge>>>0)|0,ge=p,y=Z^Me,p=Oe^ge,Z=y<<1|p>>>31,Oe=y>>>31|p<<1,B=Pe[Ce+14],p=g+O|0,y=+(p>>>0<g>>>0),g=p+n[r+B]|0,y=y+ +(g>>>0<p>>>0)|0,S=((S+I|0)+n[r+B+1]|0)+y|0,y=Ve^S,p=Se^g,Ve=p,Se=y,p=pe+Se|0,Ae=(Ae+Ve|0)+ +(p>>>0<pe>>>0)|0,pe=p,y=I^Ae,p=O^pe,I=y>>>24|p<<8,O=y<<8|p>>>24,B=Pe[Ce+15],p=g+O|0,y=+(p>>>0<g>>>0),g=p+n[r+B]|0,y=y+ +(g>>>0<p>>>0)|0,S=((S+I|0)+n[r+B+1]|0)+y|0,y=Ve^S,p=Se^g,Ve=y>>>16|p<<16,Se=y<<16|p>>>16,p=pe+Se|0,Ae=(Ae+Ve|0)+ +(p>>>0<pe>>>0)|0,pe=p,y=I^Ae,p=O^pe,I=y<<1|p>>>31,O=y>>>31|p<<1;o[0]^=a^ge,o[1]^=c^Me,o[2]^=l^pe,o[3]^=f^Ae,o[4]^=m^ue,o[5]^=h^Ne,o[6]^=g^ve,o[7]^=S^Le,o[8]^=O^Re,o[9]^=I^X,o[10]^=A^me,o[11]^=L^we,o[12]^=H^Se,o[13]^=se^Ve,o[14]^=Oe^Ye,o[15]^=Z^Ze}destroy(){this.destroyed=!0,wo(this.buffer32,this.S)}},Gn=Pc(e=>new ko(e));function Lc(e,t){let n=Array.from(`${e}::`).map(s=>s.charCodeAt(0)),r=new Uint8Array(n.length+t.length);return r.set(n),r.set(t,n.length),Gn(r,{dkLen:32})}function Vc(e){return N(e).replace("0x","")}var Ot=class vn{static fromKindBytes(t){let n=_.TransactionKind.parse(t).ProgrammableTransaction;if(!n)throw new Error("Unable to deserialize from bytes.");return vn.restore({version:2,sender:null,expiration:null,gasData:{budget:null,owner:null,payment:null,price:null},inputs:n.inputs,commands:n.commands})}static fromBytes(t){let n=_.TransactionData.parse(t)?.V1,r=n.kind.ProgrammableTransaction;if(!n||!r)throw new Error("Unable to deserialize from bytes.");return vn.restore({version:2,sender:n.sender,expiration:n.expiration,gasData:n.gasData,inputs:r.inputs,commands:r.commands})}static restore(t){return t.version===2?new vn(z(Ln,t)):new vn(z(Ln,_c(t)))}static getDigestFromBytes(t){return it(Lc("TransactionData",t))}constructor(t){this.version=2,this.sender=t?.sender??null,this.expiration=t?.expiration??null,this.inputs=t?.inputs??[],this.commands=t?.commands??[],this.gasData=t?.gasData??{budget:null,price:null,owner:null,payment:null}}build({maxSizeBytes:t=1/0,overrides:n,onlyTransactionKind:r}={}){let s=this.inputs,i=this.commands,o={ProgrammableTransaction:{inputs:s,commands:i}};if(r)return _.TransactionKind.serialize(o,{maxSize:t}).toBytes();let a=n?.expiration??this.expiration,c=n?.sender??this.sender,l={...this.gasData,...n?.gasData};if(!c)throw new Error("Missing transaction sender");if(!l.budget)throw new Error("Missing gas budget");if(!l.payment)throw new Error("Missing gas payment");if(!l.price)throw new Error("Missing gas price");let f={sender:Vc(c),expiration:a||{None:!0},gasData:{payment:l.payment,owner:Vc(this.gasData.owner??c),price:BigInt(l.price),budget:BigInt(l.budget)},kind:{ProgrammableTransaction:{inputs:s,commands:i}}};return _.TransactionData.serialize({V1:f},{maxSize:t}).toBytes()}addInput(t,n){let r=this.inputs.length;return this.inputs.push(n),{Input:r,type:t,$kind:"Input"}}getInputUses(t,n){this.mapArguments((r,s)=>(r.$kind==="Input"&&r.Input===t&&n(r,s),r))}mapCommandArguments(t,n){let r=this.commands[t];switch(r.$kind){case"MoveCall":r.MoveCall.arguments=r.MoveCall.arguments.map(i=>n(i,r,t));break;case"TransferObjects":r.TransferObjects.objects=r.TransferObjects.objects.map(i=>n(i,r,t)),r.TransferObjects.address=n(r.TransferObjects.address,r,t);break;case"SplitCoins":r.SplitCoins.coin=n(r.SplitCoins.coin,r,t),r.SplitCoins.amounts=r.SplitCoins.amounts.map(i=>n(i,r,t));break;case"MergeCoins":r.MergeCoins.destination=n(r.MergeCoins.destination,r,t),r.MergeCoins.sources=r.MergeCoins.sources.map(i=>n(i,r,t));break;case"MakeMoveVec":r.MakeMoveVec.elements=r.MakeMoveVec.elements.map(i=>n(i,r,t));break;case"Upgrade":r.Upgrade.ticket=n(r.Upgrade.ticket,r,t);break;case"$Intent":let s=r.$Intent.inputs;r.$Intent.inputs={};for(let[i,o]of Object.entries(s))r.$Intent.inputs[i]=Array.isArray(o)?o.map(a=>n(a,r,t)):n(o,r,t);break;case"Publish":break;default:throw new Error(`Unexpected transaction kind: ${r.$kind}`)}}mapArguments(t){for(let n of this.commands.keys())this.mapCommandArguments(n,t)}replaceCommand(t,n,r=t){if(!Array.isArray(n)){this.commands[t]=n;return}let s=n.length-1;this.commands.splice(t,1,...structuredClone(n)),this.mapArguments((i,o,a)=>{if(a<t+n.length)return i;if(typeof r!="number"&&(i.$kind==="Result"&&i.Result===t||i.$kind==="NestedResult"&&i.NestedResult[0]===t)){if(!("NestedResult"in i)||i.NestedResult[1]===0)return z(te,structuredClone(r));throw new Error(`Cannot replace command ${t} with a specific result type: NestedResult[${t}, ${i.NestedResult[1]}] references a nested element that cannot be mapped to the replacement result`)}switch(i.$kind){case"Result":i.Result===t&&typeof r=="number"&&(i.Result=r),i.Result>t&&(i.Result+=s);break;case"NestedResult":if(i.NestedResult[0]===t&&typeof r=="number")return{$kind:"NestedResult",NestedResult:[r,i.NestedResult[1]]};i.NestedResult[0]>t&&(i.NestedResult[0]+=s);break}return i})}replaceCommandWithTransaction(t,n,r){if(r.$kind!=="Result"&&r.$kind!=="NestedResult")throw new Error("Result must be of kind Result or NestedResult");this.insertTransaction(t,n),this.replaceCommand(t+n.commands.length,[],"Result"in r?{NestedResult:[r.Result+t,0]}:{NestedResult:[r.NestedResult[0]+t,r.NestedResult[1]]})}insertTransaction(t,n){let r=new Map,s=new Map;for(let a=0;a<n.inputs.length;a++){let c=n.inputs[a],l=Vn(c),f=-1;if(l!==void 0&&(f=this.inputs.findIndex(m=>Vn(m)===l),f!==-1&&this.inputs[f].Object?.SharedObject&&c.Object?.SharedObject&&(this.inputs[f].Object.SharedObject.mutable=this.inputs[f].Object.SharedObject.mutable||c.Object.SharedObject.mutable)),f!==-1)r.set(a,f);else{let m=this.inputs.length;this.inputs.push(c),r.set(a,m)}}for(let a=0;a<n.commands.length;a++)s.set(a,t+a);let i=[];for(let a=0;a<n.commands.length;a++){let c=structuredClone(n.commands[a]);hc(c,r,s),i.push(c)}this.commands.splice(t,0,...i);let o=i.length;o>0&&this.mapArguments((a,c,l)=>{if(l>=t&&l<t+i.length)return a;switch(a.$kind){case"Result":a.Result>=t&&(a.Result+=o);break;case"NestedResult":a.NestedResult[0]>=t&&(a.NestedResult[0]+=o);break}return a})}getDigest(){let t=this.build({onlyTransactionKind:!1});return vn.getDigestFromBytes(t)}snapshot(){return z(Ln,this)}getData(){return this.snapshot()}shallowClone(){return new vn({version:this.version,sender:this.sender,expiration:this.expiration,gasData:{...this.gasData},inputs:[...this.inputs],commands:[...this.commands]})}applyResolvedData(t){this.sender||(this.sender=t.sender??null),this.expiration||(this.expiration=t.expiration??null),this.gasData.budget||(this.gasData.budget=t.gasData.budget),this.gasData.owner||(this.gasData.owner=t.gasData.owner??null),this.gasData.payment||(this.gasData.payment=t.gasData.payment),this.gasData.price||(this.gasData.price=t.gasData.price);for(let n=0;n<this.inputs.length;n++){let r=this.inputs[n],s=t.inputs[n];switch(r.$kind){case"UnresolvedPure":if(s.$kind!=="Pure")throw new Error(`Expected input at index ${n} to resolve to a Pure argument, but got ${JSON.stringify(s)}`);this.inputs[n]=s;break;case"UnresolvedObject":if(s.$kind!=="Object")throw new Error(`Expected input at index ${n} to resolve to an Object argument, but got ${JSON.stringify(s)}`);if(s.Object.$kind==="ImmOrOwnedObject"||s.Object.$kind==="Receiving"){let i=r.UnresolvedObject,o=s.Object.ImmOrOwnedObject??s.Object.Receiving;if(N(i.objectId)!==N(o.objectId)||i.version!=null&&i.version!==o.version||i.digest!=null&&i.digest!==o.digest||i.mutable!=null||i.initialSharedVersion!=null)throw new Error(`Input at index ${n} did not match unresolved object. ${JSON.stringify(i)} is not compatible with ${JSON.stringify(o)}`)}else if(s.Object.$kind==="SharedObject"){let i=r.UnresolvedObject,o=s.Object.SharedObject;if(N(i.objectId)!==N(o.objectId)||i.initialSharedVersion!=null&&i.initialSharedVersion!==o.initialSharedVersion||i.mutable!=null&&i.mutable!==o.mutable||i.version!=null||i.digest!=null)throw new Error(`Input at index ${n} did not match unresolved object. ${JSON.stringify(i)} is not compatible with ${JSON.stringify(o)}`)}else throw new Error(`Input at index ${n} resolved to an unexpected Object kind: ${JSON.stringify(s.Object)}`);this.inputs[n]=s;break}}}};var av=BigInt(1e9),ks="0x0000000000000000000000000000000000000000000000000000000000000001",Is="0x0000000000000000000000000000000000000000000000000000000000000002";var $c="0x0000000000000000000000000000000000000000000000000000000000000006";var zn=`${Is}::sui::SUI`,Io="0x0000000000000000000000000000000000000000000000000000000000000005",Fc="0x0000000000000000000000000000000000000000000000000000000000000008";var Gc="0x0000000000000000000000000000000000000000000000000000000000000403",zc="0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff";function Wc(e){let t=e.split("::");if(t.length!==3)throw new Error(`Invalid type name format: ${e}`);return{package:t[0],module:t[1],name:t[2]}}function Jc(e){if(e.body.$kind!=="datatype")return!1;let{package:t,module:n,name:r}=Wc(e.body.datatype.typeName);return N(t)===Is&&n==="tx_context"&&r==="TxContext"}function Os(e){switch(e.$kind){case"address":return _.Address;case"bool":return _.Bool;case"u8":return _.U8;case"u16":return _.U16;case"u32":return _.U32;case"u64":return _.U64;case"u128":return _.U128;case"u256":return _.U256;case"vector":{if(e.vector.$kind==="u8")return _.byteVector().transform({input:n=>typeof n=="string"?new TextEncoder().encode(n):n,output:n=>n});let t=Os(e.vector);return t?_.vector(t):null}case"datatype":{let{package:t,module:n,name:r}=Wc(e.datatype.typeName),s=N(t);if(s===ks){if(n==="ascii"&&r==="String")return _.String;if(n==="string"&&r==="String")return _.String;if(n==="option"&&r==="Option"){let i=Os(e.datatype.typeParameters[0]);return i?_.vector(i):null}}return s===Is&&n==="object"&&r==="ID"?_.Address:null}case"typeParameter":case"unknown":return null}}function Im(e){return{$kind:"Pure",Pure:{bytes:e instanceof Uint8Array?Q(e):e.toBase64()}}}var ae={Pure:Im,ObjectRef({objectId:e,digest:t,version:n}){return{$kind:"Object",Object:{$kind:"ImmOrOwnedObject",ImmOrOwnedObject:{digest:t,version:n,objectId:N(e)}}}},SharedObjectRef({objectId:e,mutable:t,initialSharedVersion:n}){return{$kind:"Object",Object:{$kind:"SharedObject",SharedObject:{mutable:t,initialSharedVersion:n,objectId:N(e)}}}},ReceivingRef({objectId:e,digest:t,version:n}){return{$kind:"Object",Object:{$kind:"Receiving",Receiving:{digest:t,version:n,objectId:N(e)}}}},FundsWithdrawal({reservation:e,typeArg:t,withdrawFrom:n}){return{$kind:"FundsWithdrawal",FundsWithdrawal:{reservation:e,typeArg:t,withdrawFrom:n}}}};var le={MoveCall(e){let[t,n="",r=""]="target"in e?e.target.split("::"):[e.package,e.module,e.function];return{$kind:"MoveCall",MoveCall:{package:t,module:n,function:r,typeArguments:e.typeArguments??[],arguments:e.arguments??[]}}},TransferObjects(e,t){return{$kind:"TransferObjects",TransferObjects:{objects:e.map(n=>z(te,n)),address:z(te,t)}}},SplitCoins(e,t){return{$kind:"SplitCoins",SplitCoins:{coin:z(te,e),amounts:t.map(n=>z(te,n))}}},MergeCoins(e,t){return{$kind:"MergeCoins",MergeCoins:{destination:z(te,e),sources:t.map(n=>z(te,n))}}},Publish({modules:e,dependencies:t}){return{$kind:"Publish",Publish:{modules:e.map(n=>typeof n=="string"?n:Q(new Uint8Array(n))),dependencies:t.map(n=>br(n))}}},Upgrade({modules:e,dependencies:t,package:n,ticket:r}){return{$kind:"Upgrade",Upgrade:{modules:e.map(s=>typeof s=="string"?s:Q(new Uint8Array(s))),dependencies:t.map(s=>br(s)),package:n,ticket:z(te,r)}}},MakeMoveVec({type:e,elements:t}){return{$kind:"MakeMoveVec",MakeMoveVec:{type:e??null,elements:t.map(n=>z(te,n))}}},Intent({name:e,inputs:t={},data:n={}}){return{$kind:"$Intent",$Intent:{name:e,inputs:Object.fromEntries(Object.entries(t).map(([r,s])=>[r,Array.isArray(s)?s.map(i=>z(te,i)):z(te,s)])),data:n}}}};var Vt=class extends Error{},As=class extends Vt{constructor(e,t){super(e,{cause:t?.cause}),this.executionError=t?.executionError}},Ar=class extends Vt{constructor(e,t,n){super(t,{cause:n?.cause}),this.code=e,this.reason=n?.reason??"unknown",this.objectId=n?.objectId}},Om={notFound:e=>`Transaction ${e} not found`},qc=class extends Vt{constructor(e,t,n){super(Om[e](t),n),this.reason=e,this.digest=t}};function Wn(e){if(e===429)return"RateLimited";if(e===503)return"Unavailable";if(e!==501&&(e===408||e>=500))return"ServerError"}function Jn(e,t,n){let r=_.Address.serialize(e).toBytes(),s=_.TypeTag.serialize(t).toBytes(),i=_.u64().serialize(n.length).toBytes(),o=Gn.create({dkLen:32});return o.update(new Uint8Array([240])),o.update(r),o.update(i),o.update(n),o.update(s),`0x${Ke(o.digest().slice(0,32))}`}var Am=N("0xacc"),Nm=at.parseFromStr("0x2::accumulator::Key<0x2::balance::Balance<0x2::sui::SUI>>"),Cm=new Uint8Array([172,172,172,172,172,172,172,172,172,172,172,172,172,172,172,172,172,172,172,172]);function _m(e,t){let n=mn(Jn(Am,Nm,_.Address.serialize(e).toBytes()).slice(2)),r=St(t);if(r.length!==32)throw new Error(`Invalid chain identifier length: expected 32 bytes, got ${r.length}`);let s=new Uint8Array(32);for(let i=0;i<32;i++)s[i]=n[i]^r[i];return`0x${Ke(s)}`}function Hc(e,t,n,r){let s=new Uint8Array(32),i=new DataView(s.buffer);i.setBigUint64(0,e,!0);let o=Number(r);if(!Number.isSafeInteger(o)||o<0||o>4294967295)throw new Error(`Epoch ${r} out of u32 range for coin reservation digest`);return i.setUint32(8,o,!0),s.set(Cm,12),z(ht,{objectId:_m(t,n),version:"0",digest:it(s)})}function Ns(e){let t=!1;return e.mapArguments(n=>(n.$kind==="GasCoin"&&(t=!0),n)),t}var Rm=50,Xc=256,Dm=1000n,xm=5e10;function jm(e,t=1n){let n=Dm*BigInt(t),r=BigInt(e.computationCost)+n,s=r+BigInt(e.storageCost)-BigInt(e.storageRebate);return String(s>r?s:r)}function Bm(e){if(!e.client)throw new Error("No sui client passed to Transaction#build, but transaction data was not sufficient to build offline.");return e.client}async function Yc(e,t,n){let r=Bm(t),s=!t.onlyTransactionKind&&!e.gasData.price,i=!t.onlyTransactionKind&&!e.gasData.payment,o=e.gasData.owner??e.sender,a=Ns(e),c=0n,l=o?N(o):null;for(let A of e.inputs){if(A.$kind!=="FundsWithdrawal"||!l||ie(A.FundsWithdrawal.typeArg.Balance)!==zn)continue;let L=A.FundsWithdrawal.withdrawFrom,H=L.SenderAllowance?L.SenderAllowance.funder:L.FrozenAddress?L.FrozenAddress.seizedFrom:L.Sender?e.sender:o;H&&N(H)===l&&A.FundsWithdrawal.reservation.$kind==="MaxAmountU64"&&(c+=BigInt(A.FundsWithdrawal.reservation.MaxAmountU64))}let f=!t.onlyTransactionKind&&!e.expiration&&!e.gasData.budget,m=s||i&&a||f,h=i&&a||f,[,g,S,O,I]=await Promise.all([Vm(e,r),m?r.core.getCurrentSystemState():null,i&&o?r.core.getBalance({owner:o}):null,i&&o?r.core.listCoins({owner:o,coinType:zn}):null,h?r.core.getChainIdentifier():null]);if(await Lm(e,r),!t.onlyTransactionKind){let A=g?.systemState??null,L=I?.chainIdentifier??null;if(A&&!e.gasData.price&&(e.gasData.price=A.referenceGasPrice),await Mm(e,r,f&&A&&L?Zc(A,L):void 0),i){if(!S||!O)throw new Error("Could not resolve gas payment: a gas owner or sender must be set to fetch balance and coins.");Pm({transactionData:e,balance:S,coins:O,usesGasCoin:a,withdrawals:c,gasPayer:o,chainIdentifier:L,epoch:A?.epoch??null})}!e.expiration&&e.gasData.payment?.length===0&&await Um(e,r,A,L)}return await n()}async function Mm(e,t,n){if(e.gasData.budget)return;let r=await t.core.simulateTransaction({transaction:e.build({overrides:{gasData:{budget:String(xm),payment:[]},...n&&{expiration:n}}}),include:{effects:!0},doGasSelection:!1});if(r.$kind==="FailedTransaction"){let s=r.FailedTransaction.status.error??void 0;throw new As(`Transaction resolution failed: ${s?.message??"Unknown error"}`,{cause:r,executionError:s})}e.gasData.budget=jm(r.Transaction.effects.gasUsed,e.gasData.price?String(e.gasData.price):void 0)}function Pm({transactionData:e,balance:t,coins:n,usesGasCoin:r,withdrawals:s,gasPayer:i,chainIdentifier:o,epoch:a}){let c=BigInt(e.gasData.budget),l=BigInt(t.balance.addressBalance);if(c===0n||!r&&l>=c+s){e.gasData.payment=[];return}let f=n.objects.filter(g=>!e.inputs.find(S=>S.Object?.ImmOrOwnedObject?g.objectId===S.Object.ImmOrOwnedObject.objectId:!1)),m=f.map(g=>({objectId:g.objectId,digest:g.digest,version:g.version})),h=l-s;if(r&&h>0n&&o&&a)e.gasData.payment=[Hc(h,i,o,a),...m.slice(0,Xc-1)];else if(f.length)e.gasData.payment=m.slice(0,Xc);else throw new Error("No valid gas coins found for the transaction.")}async function Um(e,t,n,r=null){let[s,i]=await Promise.all([r??t.core.getChainIdentifier().then(o=>o.chainIdentifier),n??t.core.getCurrentSystemState().then(o=>o.systemState)]);e.expiration=Zc(i,s)}function Zc(e,t){let n=BigInt(e.epoch);return{$kind:"ValidDuring",ValidDuring:{minEpoch:String(n),maxEpoch:String(n+1n),minTimestamp:null,maxTimestamp:null,chain:t,nonce:Math.random()*4294967296>>>0}}}async function Lm(e,t){let n=e.inputs.filter(f=>f.UnresolvedObject&&!(f.UnresolvedObject.version||f.UnresolvedObject?.initialSharedVersion)),r=[...new Set(n.map(f=>br(f.UnresolvedObject.objectId)))],s=r.length?Kt(r,Rm):[],i=(await Promise.all(s.map(f=>t.core.getObjects({objectIds:f})))).flatMap(f=>f.objects),o=new Map(r.map((f,m)=>[f,i[m]])),a=Array.from(o).filter(([f,m])=>m instanceof Error).map(([f,m])=>m.message);if(a.length)throw new Error(`The following input objects are invalid: ${a.join(", ")}`);let c=i.map(f=>{if(f instanceof Error)throw new Error(`Failed to fetch object: ${f.message}`);let m=f.owner,h=m&&typeof m=="object"?m.$kind==="Shared"?m.Shared.initialSharedVersion:m.$kind==="ConsensusAddressOwner"?m.ConsensusAddressOwner.startVersion:null:null;return{objectId:f.objectId,digest:f.digest,version:f.version,initialSharedVersion:h}}),l=new Map(r.map((f,m)=>[f,c[m]]));for(let[f,m]of e.inputs.entries()){if(!m.UnresolvedObject)continue;let h,g=N(m.UnresolvedObject.objectId),S=l.get(g);m.UnresolvedObject.initialSharedVersion??S?.initialSharedVersion?h=ae.SharedObjectRef({objectId:g,initialSharedVersion:m.UnresolvedObject.initialSharedVersion||S?.initialSharedVersion,mutable:m.UnresolvedObject.mutable||$m(e,f)}):Fm(e,f)&&(h=ae.ReceivingRef({objectId:g,digest:m.UnresolvedObject.digest??S?.digest,version:m.UnresolvedObject.version??S?.version})),e.inputs[e.inputs.indexOf(m)]=h??ae.ObjectRef({objectId:g,digest:m.UnresolvedObject.digest??S?.digest,version:m.UnresolvedObject.version??S?.version})}}async function Vm(e,t){let{inputs:n,commands:r}=e,s=[],i=new Set;r.forEach(a=>{if(a.MoveCall){if(a.MoveCall._argumentTypes)return;if(a.MoveCall.arguments.map(c=>c.$kind==="Input"?e.inputs[c.Input]:null).some(c=>c?.UnresolvedPure||c?.UnresolvedObject&&typeof c?.UnresolvedObject.mutable!="boolean")){let c=`${a.MoveCall.package}::${a.MoveCall.module}::${a.MoveCall.function}`;i.add(c),s.push(a.MoveCall)}}});let o=new Map;i.size>0&&await Promise.all([...i].map(async a=>{let[c,l,f]=a.split("::"),{function:m}=await t.core.getMoveFunction({packageId:c,moduleName:l,name:f});o.set(a,m.parameters)})),s.length&&await Promise.all(s.map(async a=>{let c=o.get(`${a.package}::${a.module}::${a.function}`);c&&(a._argumentTypes=c.length>0&&Jc(c.at(-1))?c.slice(0,c.length-1):c)})),r.forEach(a=>{if(!a.MoveCall)return;let c=a.MoveCall,l=`${c.package}::${c.module}::${c.function}`,f=c._argumentTypes;if(f){if(f.length!==a.MoveCall.arguments.length)throw new Error(`Incorrect number of arguments for ${l}`);f.forEach((m,h)=>{let g=c.arguments[h];if(g.$kind!=="Input")return;let S=n[g.Input];if(!S.UnresolvedPure&&!S.UnresolvedObject)return;let O=S.UnresolvedPure?.value??S.UnresolvedObject?.objectId,I=Os(m.body);if(I){g.type="pure",n[n.indexOf(S)]=ae.Pure(I.serialize(O));return}if(typeof O!="string")throw new Error(`Expect the argument to be an object id string, got ${JSON.stringify(O,null,2)}`);g.type="object";let A=S.UnresolvedPure?{$kind:"UnresolvedObject",UnresolvedObject:{objectId:O}}:S;n[g.Input]=A})}})}function $m(e,t){let n=!1;return e.getInputUses(t,(r,s)=>{if(s.MoveCall&&s.MoveCall._argumentTypes){let i=s.MoveCall.arguments.indexOf(r);n=s.MoveCall._argumentTypes[i].reference!=="immutable"||n}(s.$kind==="MakeMoveVec"||s.$kind==="MergeCoins"||s.$kind==="SplitCoins"||s.$kind==="TransferObjects")&&(n=!0)}),n}function Fm(e,t){let n=!1;return e.getInputUses(t,(r,s)=>{if(s.MoveCall&&s.MoveCall._argumentTypes){let i=s.MoveCall.arguments.indexOf(r);n=zm(s.MoveCall._argumentTypes[i])||n}}),n}var Gm="0x0000000000000000000000000000000000000000000000000000000000000002::transfer::Receiving";function zm(e){return e.body.$kind!=="datatype"?!1:e.body.datatype.typeName===Gm}var ct="AllowanceBalance",ut="CoinWithBalance";var Qc=e=>{let t=e.split(/::|<|>|,/);for(let n of t)if(n.includes(Ii)&&!Qt(n))return!1;return xi(e)};var Kc="3.2.0";var Wm="/",Jm={"Mvr-Source":`@mysten/sui@${Kc}`},Nr=class extends Vt{constructor(e,t={}){super(e,{cause:t.cause}),this.name="MvrRequestError",this.reason=t.reason}},qn,At,Hn,$t,Fe,Oo,Ao,ru,su,No,tu,nu=(tu=class{constructor({cache:e,url:t,pageSize:n=50,overrides:r}){C(this,Fe);C(this,qn);C(this,At);C(this,Hn);C(this,$t);w(this,qn,e),w(this,At,t),w(this,Hn,n),w(this,$t,{packages:r?.packages,types:r?.types}),qm(d(this,$t))}async resolvePackage({package:e,signal:t}){return t?.throwIfAborted(),We(e)?{package:await Cr(d(this,Fe,Oo).load(e),t)}:{package:e}}async resolveType({type:e,signal:t}){if(t?.throwIfAborted(),!We(e))return{type:e};let n=[...Cs(e)],r=await Cr(d(this,Fe,Ao).loadMany(n),t),s={};for(let i=0;i<n.length;i++){let o=r[i];if(o instanceof Error)throw o;s[n[i]]=o}return{type:_s(e,s)}}async resolve({types:e=[],packages:t=[],signal:n}){n?.throwIfAborted();let r=new Set;for(let f of e??[])Cs(f,r);let s=[...r],[i,o]=await Cr(Promise.all([s.length>0?d(this,Fe,Ao).loadMany(s):[],t.length>0?d(this,Fe,Oo).loadMany(t):[]]),n),a={...d(this,$t)?.types};for(let[f,m]of s.entries()){let h=i[f];if(h instanceof Error)throw h;a[m]=h}let c={};for(let f of e??[])c[f]={type:_s(f,a)};let l={};for(let[f,m]of(t??[]).entries()){let h=d(this,$t)?.packages?.[m]??o[f];if(h instanceof Error)throw h;l[m]={package:h}}return{types:c,packages:l}}},qn=new WeakMap,At=new WeakMap,Hn=new WeakMap,$t=new WeakMap,Fe=new WeakSet,Oo=function(){return d(this,qn).readSync(["#mvrPackageDataLoader",d(this,At)??""],()=>{let e=new ns(async n=>{if(!d(this,At))throw new Error(`MVR Api URL is not set for the current client (resolving ${n.join(", ")})`);let r=await k(this,Fe,ru).call(this,n);return n.map(s=>r[s]??new Error(`Failed to resolve package: ${s}`))}),t=d(this,$t)?.packages;if(t)for(let[n,r]of Object.entries(t))e.prime(n,r);return e})},Ao=function(){return d(this,qn).readSync(["#mvrTypeDataLoader",d(this,At)??""],()=>{let e=new ns(async n=>{if(!d(this,At))throw new Error(`MVR Api URL is not set for the current client (resolving ${n.join(", ")})`);let r=await k(this,Fe,su).call(this,n);return n.map(s=>r[s]??new Error(`Failed to resolve type: ${s}`))}),t=d(this,$t)?.types;if(t)for(let[n,r]of Object.entries(t))e.prime(n,r);return e})},ru=async function(e){if(e.length===0)return{};let t=Kt(e,d(this,Hn)),n={};return await Promise.all(t.map(async r=>{let s=await k(this,Fe,No).call(this,"/v1/resolution/bulk",{names:r});if(s?.resolution)for(let i of Object.keys(s?.resolution)){let o=s.resolution[i]?.package_id;o&&(n[i]=o)}})),n},su=async function(e){if(e.length===0)return{};let t=Kt(e,d(this,Hn)),n={};return await Promise.all(t.map(async r=>{let s=await k(this,Fe,No).call(this,"/v1/struct-definition/bulk",{types:r});if(s?.resolution)for(let i of Object.keys(s?.resolution)){let o=s.resolution[i]?.type_tag;o&&(n[i]=o)}})),n},No=async function(e,t){if(!d(this,At))throw new Error("MVR Api URL is not set for the current client");let n;try{n=await fetch(`${d(this,At)}${e}`,{method:"POST",headers:{"Content-Type":"application/json",...Jm},body:JSON.stringify(t)})}catch(r){throw new Nr("MVR request failed",{cause:r,reason:"Unavailable"})}if(!n.ok)throw new Nr(`Failed to resolve types: ${(await n.json().catch(()=>({})))?.message}`,{reason:Wn(n.status)});try{return await n.json()}catch(r){throw new Nr("MVR response could not be read",{cause:r,reason:"Unavailable"})}},tu);function qm(e){if(e?.packages)for(let[t,n]of Object.entries(e.packages)){if(!Qt(t))throw new Error(`Invalid package name: ${t}`);if(!ot(N(n)))throw new Error(`Invalid package ID: ${n}`)}if(e?.types)for(let[t,n]of Object.entries(e.types)){if(kt(t).typeParams.length>0)throw new Error("Type overrides must be first-level only. If you want to supply generic types, just pass each type individually.");if(!ot(kt(n).address))throw new Error(`Invalid type: ${n}`)}}function Cs(e,t=new Set){if(typeof e=="string"&&!We(e))return t;if(typeof e=="string"&&e.startsWith("vector<")&&e.endsWith(">"))return Cs(e.slice(7,-1),t);let n=iu(e)?e:kt(e);We(n.address)&&t.add(`${n.address}::${n.module}::${n.name}`);for(let r of n.typeParams)Cs(r,t);return t}function _s(e,t){if(typeof e=="string"&&!e.includes("::"))return e;if(typeof e=="string"&&e.startsWith("vector<")&&e.endsWith(">"))return`vector<${_s(e.slice(7,-1),t)}>`;let n=iu(e)?e:kt(e),r=t[`${n.address}::${n.module}::${n.name}`];return ie({...n,address:r?r.split("::")[0]:n.address,typeParams:n.typeParams.map(s=>_s(s,t))})}function We(e){return e.includes(Wm)||e.includes("@")||e.includes(".sui")}function Cr(e,t){return t?t.aborted?Promise.reject(t.reason):new Promise((n,r)=>{let s=()=>r(t.reason);t.addEventListener("abort",s,{once:!0}),e.then(n,r).finally(()=>{t.removeEventListener("abort",s)})}):e}function iu(e){return typeof e=="object"&&"address"in e&&"module"in e&&"name"in e&&"typeParams"in e}function ou(e){let t=new Set,n=new Set;for(let r of e.commands)switch(r.$kind){case"MakeMoveVec":r.MakeMoveVec.type&&eu([r.MakeMoveVec.type]).forEach(o=>{n.add(o)});break;case"MoveCall":let s=r.MoveCall,i=s.package.split("::")[0];if(We(i)){if(!Qt(i))throw new Error(`Invalid package name: ${i}`);t.add(i)}eu(s.typeArguments??[]).forEach(o=>{n.add(o)});break;default:break}return{packages:[...t],types:[...n]}}function au(e,t){for(let n of e.commands){if(n.MakeMoveVec?.type){if(!We(n.MakeMoveVec.type))continue;if(!t.types[n.MakeMoveVec.type])throw new Error(`No resolution found for type: ${n.MakeMoveVec.type}`);n.MakeMoveVec.type=t.types[n.MakeMoveVec.type].type}let r=n.MoveCall;if(!r)continue;let s=r.package.split("::"),i=s[0];if(We(i)&&!t.packages[i])throw new Error(`No address found for package: ${i}`);We(i)&&(s[0]=t.packages[i].package,r.package=s.join("::"));let o=r.typeArguments;if(o){for(let a=0;a<o.length;a++)if(We(o[a])){if(!t.types[o[a]])throw new Error(`No resolution found for type: ${o[a]}`);o[a]=t.types[o[a]].type}r.typeArguments=o}}}function eu(e){let t=new Set;for(let n of e)if(We(n)){if(!Qc(n))throw new Error(`Invalid type with names: ${n}`);t.add(n)}return t}function Co(e,t){if(e.inputs.some(n=>n.UnresolvedObject||n.UnresolvedPure))return!0;if(!t.onlyTransactionKind){if(!e.gasData.price||!e.gasData.budget)return!0;if(e.gasData.payment){if(e.gasData.payment.length===0&&!e.expiration)return!0}else if(!(t.assumeSufficientAddressBalances&&!Ns(e))||e.expiration?.$kind!=="ValidDuring"&&e.expiration?.$kind!=="Validity")return!0}return!1}async function lu(e,t,n){return Hm(e),Co(e,t)?(Rs(t).core?.resolveTransactionPlugin()??Yc)(e,t,async()=>{await cu(e),await n()}):(!t.onlyTransactionKind&&!e.gasData.payment&&(e.gasData.payment=[]),await cu(e),n())}function cu(e){e.inputs.forEach((t,n)=>{if(t.$kind!=="Object"&&t.$kind!=="Pure"&&t.$kind!=="FundsWithdrawal")throw new Error(`Input at index ${n} has not been resolved.  Expected a Pure, Object, or FundsWithdrawal input, but found ${JSON.stringify(t)}`)})}function Rs(e){if(!e.client)throw new Error("No sui client passed to Transaction#build, but transaction data was not sufficient to build offline.");return e.client}function Hm(e){for(let t of e.commands)switch(t.$kind){case"SplitCoins":t.SplitCoins.amounts.forEach(n=>{uu(n,_.U64,e)});break;case"TransferObjects":uu(t.TransferObjects.address,_.Address,e);break}}function uu(e,t,n){if(e.$kind!=="Input")return;let r=n.inputs[e.Input];r.$kind==="UnresolvedPure"&&(n.inputs[e.Input]=ae.Pure(t.serialize(r.UnresolvedPure.value)))}var fu=v({objectId:x(),funder:ee(x()),appType:ee(x()),type:x(),amount:x(),outputKind:vr(["coin","balance"])}),Xm=_.struct("AllowanceMetadata",{id:_.Address,funder:_.Address,spender:_.option(_.Address),app:_.option(_.string())});function _o({allowance:e,amount:t,type:n="0x2::sui::SUI",outputKind:r}){_.U64.validate(t);let s=N(typeof e=="string"?e:e.objectId),i=typeof e=="string"?{objectId:s}:e;return o=>(o.addIntentResolver(ct,rn),o.add(le.Intent({name:ct,inputs:{allowance:o.object(s),clock:o.object.clock(),...i.app?{permit:o.object(i.app.permit)}:{}},data:{objectId:s,funder:i.funder?N(i.funder):void 0,appType:i.app?ie(i.app.type):void 0,type:ie(n),amount:String(t),outputKind:r}})))}var du=async(e,t,n)=>{let r=new Set,s=new Set;for(let c of e.commands){if(c.$kind!=="$Intent"||c.$Intent.name!==ct)continue;let l=z(fu,c.$Intent.data);l.funder||r.add(l.objectId);for(let f of[l.type,l.appType])f&&We(f)&&s.add(f)}let[i,o]=await Promise.all([s.size?Rs(t).core.mvr.resolve({types:[...s]}):void 0,r.size?Rs(t).core.getObjects({objectIds:[...r],include:{content:!0}}).then(c=>c.objects):[]]),a=new Map;for(let c of o){if(c instanceof Error)throw c;a.set(c.objectId,c)}for(let c=0;c<e.commands.length;c++){let l=e.commands[c];if(l.$kind!=="$Intent"||l.$Intent.name!==ct)continue;let f=z(fu,l.$Intent.data);if(We(f.type)){let O=i?.types[f.type];if(!O)throw new Error(`No resolution found for type: ${f.type}`);f.type=ie(O.type)}if(f.appType&&We(f.appType)){let O=i?.types[f.appType];if(!O)throw new Error(`No resolution found for type: ${f.appType}`);f.appType=ie(O.type)}let m=f.funder;if(!m){let O=a.get(f.objectId),I=ie(`0x2::allowance::Allowance<0x2::balance::Balance<${f.type}>>`);if(!O||O.type!==I||O.owner.$kind!=="Shared")throw new Error(`Expected a shared ${I} allowance at ${f.objectId}`);let A=Xm.parse(O.content);if(A.app!==null&&!f.appType)throw new Error(`Allowance ${f.objectId} is app-bound; pass allowance.app with the app type and SpendPermit`);if(f.appType&&(A.app===null||ie(A.app)!==f.appType))throw new Error(`Allowance ${f.objectId} is not bound to app ${f.appType}`);m=A.funder;let L=l.$Intent.inputs.allowance;L.$kind==="Input"&&(e.inputs[L.Input]=ae.SharedObjectRef({objectId:f.objectId,initialSharedVersion:O.owner.Shared.initialSharedVersion,mutable:!0}))}let h=l.$Intent.inputs.allowance;if(h.$kind==="Input"){let O=e.inputs[h.Input];O.Object?.SharedObject&&(O.Object.SharedObject.mutable=!0),O.UnresolvedObject&&(O.UnresolvedObject.mutable=!0)}let g=e.addInput("withdrawal",ae.FundsWithdrawal({reservation:{$kind:"MaxAmountU64",MaxAmountU64:f.amount},typeArg:{$kind:"Balance",Balance:f.type},withdrawFrom:{$kind:"SenderAllowance",SenderAllowance:{funder:m,allowance:f.objectId}}})),S=[le.MoveCall({target:f.appType?"0x2::allowance::app_balance_spend":"0x2::allowance::balance_spend",typeArguments:f.appType?[f.type,f.appType]:[f.type],arguments:[l.$Intent.inputs.allowance,...f.appType?[l.$Intent.inputs.permit]:[],g,l.$Intent.inputs.clock]})];f.outputKind==="coin"&&S.push(le.MoveCall({target:"0x2::coin::from_balance",typeArguments:[f.type],arguments:[{$kind:"Result",Result:c}]})),e.replaceCommand(c,S,{NestedResult:[c+S.length-1,0]}),c+=S.length-1}return n()};async function rn(e,t,n){let r=new Set(t.intentNames??[ct,ut]),s=i=>r.has(i)&&!t.supportedIntents?.includes(i)&&e.commands.some(o=>o.$Intent?.name===i);s(ct)&&await du(e,t,async()=>{}),s(ut)&&await pu(e,t,async()=>{}),await n()}var Ft=ie("0x2::sui::SUI");function hu({type:e=Ft,balance:t,useGasCoin:n=!0}){let r=null;return s=>{if(r)return r;s.addIntentResolver(ut,rn);let i=e==="gas"?e:ie(e);return r=s.add(le.Intent({name:ut,inputs:{},data:{type:i===Ft&&n?"gas":i,balance:BigInt(t),outputKind:"coin"}})),r}}function yu({type:e=Ft,balance:t,useGasCoin:n=!0}){let r=null;return s=>{if(r)return r;s.addIntentResolver(ut,rn);let i=e==="gas"?e:ie(e);return r=s.add(le.Intent({name:ut,inputs:{},data:{type:i===Ft&&n?"gas":i,balance:BigInt(t),outputKind:"balance"}})),r}}var mu=v({type:x(),balance:W(he([Pn(),x(),W(K(),ne())]),gn(e=>BigInt(e))),outputKind:ee(vr(["coin","balance"]))});async function pu(e,t,n){let r=new Set,s=new Map,i=new Map;if(!e.sender)throw new Error("Sender must be set to resolve CoinWithBalance");if(e.commands.some(I=>I.$Intent?.name===ct))throw new Error("Resolve AllowanceBalance together with CoinWithBalance, or preserve both intents");let o=new Map;for(let I of e.inputs){if(!I.FundsWithdrawal)continue;let{withdrawFrom:A,typeArg:L,reservation:H}=I.FundsWithdrawal;if(N(A.SenderAllowance?.funder??A.FrozenAddress?.seizedFrom??(A.Sender?e.sender:e.gasData.owner??e.sender))!==N(e.sender))continue;let se=ie(L.Balance);o.set(se,(o.get(se)??0n)+BigInt(H.MaxAmountU64))}for(let[I,A]of e.commands.entries()){if(A.$kind!=="$Intent"||A.$Intent.name!==ut)continue;let{type:L,balance:H,outputKind:se}=z(mu,A.$Intent.data);if(H===0n){let Oe=L==="gas"?Ft:L;e.replaceCommand(I,le.MoveCall({target:(se??"coin")==="balance"?"0x2::balance::zero":"0x2::coin::zero",typeArguments:[Oe]}));continue}L!=="gas"&&r.add(L),s.set(L,(s.get(L)??0n)+H),i.has(L)||i.set(L,[]),i.get(L).push({balance:H,outputKind:se??"coin"})}if(s.has("gas")&&s.has(Ft))throw new Error("Cannot mix SUI CoinWithBalance intents that use the gas coin with ones that do not (useGasCoin: false). Use one or the other.");let a=new Set;for(let I of e.inputs)I.Object?.ImmOrOwnedObject&&a.add(I.Object.ImmOrOwnedObject.objectId),I.UnresolvedObject?.objectId&&a.add(I.UnresolvedObject.objectId);let c=new Map,l=new Map,f=t.client,m=t.assumeSufficientAddressBalances;if(!f&&!m)throw new Error("Client must be provided to build or serialize transactions with CoinWithBalance intents");if(m)for(let[I,A]of s)l.set(I,A);else await Promise.all([...[...r].map(async I=>{let{coins:A,addressBalance:L}=await Ym({coinType:I,balance:s.get(I),client:f,owner:e.sender,usedIds:a,reserved:o.get(I)??0n});c.set(I,A),l.set(I,L)}),s.has("gas")?await f.core.getBalance({owner:e.sender,coinType:Ft}).then(({balance:I})=>{l.set("gas",gu(I.addressBalance,o.get(Ft)??0n))}):null]);let h=new Map,g=new Set,S=new Map,O=0;for(;O<e.commands.length;){let I=e.commands[O];if(I.$kind!=="$Intent"||I.$Intent.name!==ut){O++;continue}let{type:A,balance:L}=z(mu,I.$Intent.data),H=A==="gas"?Ft:A,se=s.get(A),Oe=l.get(A)??0n,Z=[],ge,Me=i.get(A)??[];if(Me.every(pe=>pe.outputKind==="balance")&&Oe>=se)Z.push(le.MoveCall({target:"0x2::balance::redeem_funds",typeArguments:[H],arguments:[e.addInput("withdrawal",ae.FundsWithdrawal({reservation:{$kind:"MaxAmountU64",MaxAmountU64:String(L)},typeArg:{$kind:"Balance",Balance:H},withdrawFrom:{$kind:"Sender",Sender:!0}}))]})),ge={$kind:"NestedResult",NestedResult:[O+Z.length-1,0]};else{if(!S.has(A)){let Ae=Me,ue=[];if(Oe>=se)g.add(A),Z.push(le.MoveCall({target:"0x2::coin::redeem_funds",typeArguments:[H],arguments:[e.addInput("withdrawal",ae.FundsWithdrawal({reservation:{$kind:"MaxAmountU64",MaxAmountU64:String(se)},typeArg:{$kind:"Balance",Balance:H},withdrawFrom:{$kind:"Sender",Sender:!0}}))]})),ue.push({$kind:"Result",Result:O+Z.length-1});else if(A==="gas")ue.push({$kind:"GasCoin",GasCoin:!0});else{let X=c.get(A),me=X.reduce((Se,Ve)=>Se+BigInt(Ve.balance),0n),we=se>me?se-me:0n;h.set(A,me+we===se);for(let Se of X)ue.push(e.addInput("object",ae.ObjectRef({objectId:Se.objectId,digest:Se.digest,version:Se.version})));we>0n&&(g.add(A),Z.push(le.MoveCall({target:"0x2::coin::redeem_funds",typeArguments:[H],arguments:[e.addInput("withdrawal",ae.FundsWithdrawal({reservation:{$kind:"MaxAmountU64",MaxAmountU64:String(we)},typeArg:{$kind:"Balance",Balance:H},withdrawFrom:{$kind:"Sender",Sender:!0}}))]})),ue.push({$kind:"Result",Result:O+Z.length-1}))}let Ne=ue[0],ve=ue.slice(1);for(let X=0;X<ve.length;X+=500)Z.push(le.MergeCoins(Ne,ve.slice(X,X+500)));let Le=O+Z.length;Z.push(le.SplitCoins(Ne,Ae.map(X=>e.addInput("pure",ae.Pure(_.u64().serialize(X.balance))))));let Re=[];for(let X=0;X<Ae.length;X++){let me={$kind:"NestedResult",NestedResult:[Le,X]};Ae[X].outputKind==="balance"?(Z.push(le.MoveCall({target:"0x2::coin::into_balance",typeArguments:[H],arguments:[me]})),Re.push({$kind:"NestedResult",NestedResult:[O+Z.length-1,0]})):Re.push(me)}if(A!=="gas"||g.has(A)){let X=Ae.some(we=>we.outputKind==="balance"),me=g.has(A);X||me?Z.push(le.MoveCall({target:"0x2::coin::send_funds",typeArguments:[H],arguments:[Ne,e.addInput("pure",ae.Pure(_.Address.serialize(e.sender)))]})):h.get(A)&&Z.push(le.MoveCall({target:"0x2::coin::destroy_zero",typeArguments:[H],arguments:[Ne]}))}S.set(A,{results:Re,nextIntent:0})}let pe=S.get(A);ge=pe.results[pe.nextIntent++]}e.replaceCommand(O,Z,ge),O+=Z.length}return n()}async function Ym({coinType:e,balance:t,client:n,owner:r,usedIds:s,reserved:i}){let o=t,a=[],c=n.core.getBalance({owner:r,coinType:e}).then(({balance:h})=>{let g=gu(h.addressBalance,i);return o-=g,{...h,addressBalance:String(g),balance:String(BigInt(h.balance)-i)}}),[l,f]=await Promise.all([m(),c]);if(BigInt(f.balance)<t)throw new Error(`Insufficient balance of ${e} for owner ${r}. Required: ${t}, Available: ${t-o}`);return{coins:l,balance:BigInt(f.coinBalance),addressBalance:BigInt(f.addressBalance),coinBalance:BigInt(f.coinBalance)};async function m(h=null){let{objects:g,hasNextPage:S,cursor:O}=await n.core.listCoins({owner:r,coinType:e,cursor:h});await c;for(let I of g)s.has(I.objectId)||(a.push(I),o-=BigInt(I.balance));return o>0n&&S?m(O):a}}function gu(e,t){let n=BigInt(e)-t;if(n<0n)throw new Error(`Insufficient address balance for existing withdrawals. Required: ${t}, Available: ${e}`);return n}function _r(e){return he(Object.entries(e).map(([t,n])=>v({[t]:n})))}var vt=_r({GasCoin:R(!0),Input:W(K(),ne()),Result:W(K(),ne()),NestedResult:Er([W(K(),ne()),W(K(),ne())])}),Zm=v({budget:V(ye),price:V(ye),owner:V(Bt),payment:V(j(ht))}),Qm=v({package:xe,module:x(),function:x(),typeArguments:j(x()),arguments:j(vt)}),Km=v({name:x(),inputs:Tn(x(),he([vt,j(vt)])),data:Tn(x(),mt())}),eh=_r({MoveCall:Qm,TransferObjects:v({objects:j(vt),address:vt}),SplitCoins:v({coin:vt,amounts:j(vt)}),MergeCoins:v({destination:vt,sources:j(vt)}),Publish:v({modules:j(tn),dependencies:j(xe)}),MakeMoveVec:v({type:V(x()),elements:j(vt)}),Upgrade:v({modules:j(tn),dependencies:j(xe),package:xe,ticket:vt}),$Intent:Km}),th=_r({Object:_r({ImmOrOwnedObject:ht,SharedObject:v({objectId:xe,initialSharedVersion:ye,mutable:xt()}),Receiving:ht}),Pure:v({bytes:tn}),UnresolvedPure:v({value:mt()}),UnresolvedObject:v({objectId:xe,version:ee(V(ye)),digest:ee(V(x())),initialSharedVersion:ee(V(ye)),mutable:ee(V(xt()))}),FundsWithdrawal:Vi}),nh=_r({None:R(!0),Epoch:ye,ValidDuring:Un,Validity:wr}),bu=v({version:R(2),sender:jt(Bt),expiration:jt(nh),gasData:Zm,inputs:j(th),commands:j(eh),digest:ee(V(x()))});function Tu(e){function t(n){return e(n)}return t.system=n=>{let r=n?.mutable;return t(r!==void 0?ae.SharedObjectRef({objectId:Io,initialSharedVersion:1,mutable:r}):{$kind:"UnresolvedObject",UnresolvedObject:{objectId:Io,initialSharedVersion:1}})},t.clock=()=>t(ae.SharedObjectRef({objectId:$c,initialSharedVersion:1,mutable:!1})),t.random=()=>t({$kind:"UnresolvedObject",UnresolvedObject:{objectId:Fc,mutable:!1}}),t.denyList=n=>t({$kind:"UnresolvedObject",UnresolvedObject:{objectId:Gc,mutable:n?.mutable}}),t.option=({type:n,value:r})=>s=>s.moveCall({typeArguments:[n],target:`${ks}::option::${r===null?"none":"some"}`,arguments:r===null?[]:[s.object(r)]}),t}function vu(e){function t(n,r){if(typeof n=="string")return e(Fn(n).serialize(r));if(n instanceof Uint8Array||Mn(n))return e(n);throw new Error("tx.pure must be called either a bcs type name, or a serialized bcs value")}return t.u8=n=>e(_.U8.serialize(n)),t.u16=n=>e(_.U16.serialize(n)),t.u32=n=>e(_.U32.serialize(n)),t.u64=n=>e(_.U64.serialize(n)),t.u128=n=>e(_.U128.serialize(n)),t.u256=n=>e(_.U256.serialize(n)),t.bool=n=>e(_.Bool.serialize(n)),t.string=n=>e(_.String.serialize(n)),t.address=n=>e(_.Address.serialize(n)),t.id=t.address,t.vector=(n,r)=>e(_.vector(Fn(n)).serialize(r)),t.option=(n,r)=>e(_.option(Fn(n)).serialize(r)),t}function Eu(){return async(e,t,n)=>{let r=ou(e);if(r.types.length===0&&r.packages.length===0)return n();if(!t.client)throw new Error("Transaction contains MVR names but no client was provided to resolve them. Please pass a client to Transaction#build()");au(e,await t.client.core.mvr.resolve({types:r.types,packages:r.packages})),await n()}}function Ro(e){if(e.allowance!==void 0&&e.useGasCoin!==void 0)throw new Error("useGasCoin cannot be combined with allowance");let t=e.balance;if(typeof t=="string"&&!/^[0-9]+$/.test(t))throw new Error("Amount must be a non-empty string of decimal digits");if(typeof t=="number"&&!Number.isSafeInteger(t))throw new Error("Amount must be a safe integer; use bigint or a string for larger amounts");return BigInt(t)}function Do(e,t=1/0){let n={$kind:"Result",get Result(){return typeof e=="function"?e():e}},r=[],s=i=>r[i]??(r[i]={$kind:"NestedResult",get NestedResult(){return[typeof e=="function"?e():e,i]}});return new Proxy(n,{set(){throw new Error("The transaction result is a proxy, and does not support setting properties directly")},get(i,o){if(o in i)return Reflect.get(i,o);if(o===Symbol.iterator)return function*(){let c=0;for(;c<t;)yield s(c),c++};if(typeof o=="symbol")return;let a=parseInt(o,10);if(!(Number.isNaN(a)||a<0))return s(a)}})}var rh=Symbol.for("@mysten/transaction");function xo(e){return(e.restrictedMoveCalls??e.client?.core?.restrictedMoveCalls)?.slice()}var sn,on,Gt,Et,Je,qe,lt,zt,D,G,wu,Ds,Rr,xs,js,jo,Bo,Su,ku,Bs,an,Mo=(an=class{constructor(){C(this,G);C(this,sn);C(this,on);C(this,Gt,new Map);C(this,Et,[]);C(this,Je,[]);C(this,qe,new Set);C(this,lt,new Set);C(this,zt,new Map);C(this,D);this.object=Tu(t=>{if(typeof t=="function")return this.object(this.add(t));if(typeof t=="object"&&Tr(te,t))return t;let n=Vn(t),r=d(this,D).inputs.find(s=>n===Vn(s));return r?.Object?.SharedObject&&typeof t=="object"&&t.Object?.SharedObject&&(r.Object.SharedObject.mutable=r.Object.SharedObject.mutable||t.Object.SharedObject.mutable),r?{$kind:"Input",Input:d(this,D).inputs.indexOf(r),type:"object"}:k(this,G,Rr).call(this,"object",typeof t=="string"?{$kind:"UnresolvedObject",UnresolvedObject:{objectId:N(t)}}:t)}),w(this,D,new Ot),w(this,on,[]),w(this,sn,[])}static fromKind(t){let n=new an;return w(n,D,Ot.fromKindBytes(typeof t=="string"?F(t):t)),w(n,Et,d(n,D).inputs.slice()),w(n,Je,d(n,D).commands.slice()),w(n,qe,new Set(d(n,Je).map((r,s)=>s))),n}static from(t,n={}){let r=new an;typeof t=="object"&&"getData"in t?w(r,D,Ot.restore(t.getData())):typeof t!="string"||!t.startsWith("{")?w(r,D,Ot.fromBytes(typeof t=="string"?F(t):t)):w(r,D,Ot.restore(JSON.parse(t))),w(r,Et,d(r,D).inputs.slice()),w(r,Je,d(r,D).commands.slice()),w(r,qe,new Set(d(r,Je).map((i,o)=>o)));let s=new Map([[ut,rn],[ct,rn],...Object.entries(n.intentResolvers??{})]);if(!r.isPreparedForSerialization({supportedIntents:[...s.keys()]}))throw new Error("Transaction has unresolved intents or async thunks. Provide resolvers for any custom intents via the `intentResolvers` option, or call `prepareForSerialization` before copying.");for(let[i,o]of s)r.addIntentResolver(i,o);return r}addSerializationPlugin(t){d(this,sn).push(t)}addBuildPlugin(t){d(this,on).push(t)}addIntentResolver(t,n){if(d(this,Gt).has(t)&&d(this,Gt).get(t)!==n)throw new Error(`Intent resolver for ${t} already exists`);d(this,Gt).set(t,n)}setSender(t){d(this,D).sender=t}setSenderIfNotSet(t){d(this,D).sender||(d(this,D).sender=t)}setExpiration(t){d(this,D).expiration=t?z(Fi,t):null}setGasPrice(t){d(this,D).gasData.price=String(t)}setGasBudget(t){d(this,D).gasData.budget=String(t)}setGasBudgetIfNotSet(t){d(this,D).gasData.budget==null&&(d(this,D).gasData.budget=String(t))}setGasOwner(t){d(this,D).gasData.owner=t}setGasPayment(t){d(this,D).gasData.payment=t.map(n=>z(ht,n))}getData(){return d(this,D).snapshot()}get[rh](){return!0}get pure(){return Object.defineProperty(this,"pure",{enumerable:!1,value:vu(t=>Mn(t)?k(this,G,Rr).call(this,"pure",{$kind:"Pure",Pure:{bytes:t.toBase64()}}):k(this,G,Rr).call(this,"pure",Tr($i,t)?z($i,t):t instanceof Uint8Array?ae.Pure(t):{$kind:"UnresolvedPure",UnresolvedPure:{value:t}}))}),this.pure}get gas(){return{$kind:"GasCoin",GasCoin:!0}}coin(t){let n=Ro(t);return this.add(t.allowance!==void 0?_o({...t,amount:n,outputKind:"coin"}):hu({...t,balance:n}))}balance(t){let n=Ro(t);return this.add(t.allowance!==void 0?_o({...t,amount:n,outputKind:"balance"}):yu({...t,balance:n}))}objectRef(...t){return this.object(ae.ObjectRef(...t))}receivingRef(...t){return this.object(ae.ReceivingRef(...t))}sharedObjectRef(...t){return this.object(ae.SharedObjectRef(...t))}add(t){if(typeof t=="function"){if(d(this,zt).has(t))return d(this,zt).get(t);let n=k(this,G,wu).call(this),r=t(n);if(!(r&&typeof r=="object"&&"then"in r))return w(this,qe,d(n,qe)),d(this,zt).set(t,r),r;let s=k(this,G,Ds).call(this,{$kind:"$Intent",$Intent:{name:"AsyncTransactionThunk",inputs:{},data:{resultIndex:d(this,D).commands.length,result:null}}});d(this,lt).add(Promise.resolve(r).then(o=>{s.$Intent.data.result=o}));let i=Do(()=>s.$Intent.data.resultIndex);return d(this,zt).set(t,i),i}else k(this,G,Ds).call(this,t);return Do(d(this,D).commands.length-1)}splitCoins(t,n){let r=le.SplitCoins(typeof t=="string"?this.object(t):k(this,G,js).call(this,t),n.map(s=>typeof s=="number"||typeof s=="bigint"||typeof s=="string"?this.pure.u64(s):k(this,G,xs).call(this,s)));return k(this,G,Ds).call(this,r),Do(d(this,D).commands.length-1,n.length)}mergeCoins(t,n){return this.add(le.MergeCoins(this.object(t),n.map(r=>this.object(r))))}publish({modules:t,dependencies:n}){return this.add(le.Publish({modules:t,dependencies:n}))}upgrade({modules:t,dependencies:n,package:r,ticket:s}){return this.add(le.Upgrade({modules:t,dependencies:n,package:r,ticket:this.object(s)}))}moveCall({arguments:t,...n}){return this.add(le.MoveCall({...n,arguments:t?.map(r=>k(this,G,xs).call(this,r))}))}transferObjects(t,n){return this.add(le.TransferObjects(t.map(r=>this.object(r)),typeof n=="string"?this.pure.address(n):k(this,G,xs).call(this,n)))}makeMoveVec({type:t,elements:n}){return this.add(le.MakeMoveVec({type:t,elements:n.map(r=>this.object(r))}))}withdrawal(t){let n={$kind:"FundsWithdrawal",FundsWithdrawal:{reservation:{$kind:"MaxAmountU64",MaxAmountU64:String(t.amount)},typeArg:{$kind:"Balance",Balance:t.type??"0x2::sui::SUI"},withdrawFrom:t.from==="allowance"?{$kind:"SenderAllowance",SenderAllowance:{funder:N(t.funder),allowance:N(t.allowance)}}:t.from==="sponsor"?{$kind:"Sponsor",Sponsor:!0}:{$kind:"Sender",Sender:!0}}};return k(this,G,Rr).call(this,"object",n)}serialize(){return JSON.stringify(Cc(d(this,D).snapshot()))}async toJSON(t={}){await this.prepareForSerialization(t);let n=this.isFullyResolved();return JSON.stringify(z(bu,n?{...d(this,D).snapshot(),digest:d(this,D).getDigest()}:d(this,D).snapshot()),(r,s)=>typeof s=="bigint"?s.toString():s,2)}async sign(t){let{signer:n,...r}=t,s=await this.build(r);return n.signTransaction(s)}isPreparedForSerialization(t={}){return!(d(this,lt).size>0||d(this,D).commands.some(n=>n.$Intent&&!t.supportedIntents?.includes(n.$Intent.name)))}isFullyResolved(){return!(!this.isPreparedForSerialization()||!d(this,D).sender||Co(d(this,D),{}))}async build(t={}){let n=xo(t);return await k(this,G,Bs).call(this,t,n),await k(this,G,jo).call(this,t,n),d(this,D).build({onlyTransactionKind:t.onlyTransactionKind})}async getDigest(t={}){let n=xo(t);return await k(this,G,Bs).call(this,t,n),await k(this,G,jo).call(this,t,n),d(this,D).getDigest()}async prepareForSerialization(t){await k(this,G,Bs).call(this,t,xo(t))}},sn=new WeakMap,on=new WeakMap,Gt=new WeakMap,Et=new WeakMap,Je=new WeakMap,qe=new WeakMap,lt=new WeakMap,zt=new WeakMap,D=new WeakMap,G=new WeakSet,wu=function(){let t=new an;return w(t,D,d(this,D)),w(t,sn,d(this,sn)),w(t,on,d(this,on)),w(t,Gt,d(this,Gt)),w(t,lt,d(this,lt)),w(t,qe,new Set(d(this,qe))),w(t,zt,d(this,zt)),d(this,Et).push(d(t,Et)),d(this,Je).push(d(t,Je)),t},Ds=function(t){let n=d(this,D).commands.length;return d(this,Je).push(t),d(this,qe).add(n),d(this,D).commands.push(t),d(this,D).mapCommandArguments(n,r=>{if(r.$kind==="Result"&&!d(this,qe).has(r.Result))throw new Error(`Result { Result: ${r.Result} } is not available to use in the current transaction`);if(r.$kind==="NestedResult"&&!d(this,qe).has(r.NestedResult[0]))throw new Error(`Result { NestedResult: [${r.NestedResult[0]}, ${r.NestedResult[1]}] } is not available to use in the current transaction`);if(r.$kind==="Input"&&r.Input>=d(this,D).inputs.length)throw new Error(`Input { Input: ${r.Input} } references an input that does not exist in the current transaction`);return r}),t},Rr=function(t,n){return d(this,Et).push(n),d(this,D).addInput(t,n)},xs=function(t){return Mn(t)?this.pure(t):k(this,G,js).call(this,t)},js=function(t){if(typeof t=="function"){let n=this.add(t);return typeof n=="function"?k(this,G,js).call(this,n):z(te,n)}return z(te,t)},jo=async function(t,n){if(!t.onlyTransactionKind&&!d(this,D).sender)throw new Error("Missing transaction sender");await k(this,G,Bo).call(this,[...d(this,on),lu],t),Bi(d(this,D),n)},Bo=async function(t,n){try{let r=s=>{if(s>=t.length)return()=>{};let i=t[s];return async()=>{let o=r(s+1),a=!1,c=!1;if(await i(d(this,D),n,async()=>{if(a)throw new Error(`next() was call multiple times in TransactionPlugin ${s}`);a=!0,await o(),c=!0}),!a)throw new Error(`next() was not called in TransactionPlugin ${s}`);if(!c)throw new Error(`next() was not awaited in TransactionPlugin ${s}`)}};await r(0)()}finally{w(this,Et,d(this,D).inputs.slice()),w(this,Je,d(this,D).commands.slice()),w(this,qe,new Set(d(this,Je).map((r,s)=>s)))}},Su=async function(){for(;d(this,lt).size>0;){let t=Promise.all(d(this,lt));d(this,lt).clear(),d(this,lt).add(t),await t,d(this,lt).delete(t)}},ku=function(){let t=d(this,D).commands,n=d(this,D).inputs,r=d(this,Je).flat(1/0),s=d(this,Et).flat(1/0);if(r.length!==t.length)throw new Error("Unexpected number of commands found in transaction data");if(s.length!==n.length)throw new Error("Unexpected number of inputs found in transaction data");let i=r.filter(a=>a.$Intent?.name!=="AsyncTransactionThunk");d(this,D).commands=i,d(this,D).inputs=s,w(this,Je,i),w(this,Et,s),w(this,qe,new Set(i.map((a,c)=>c)));function o(a){let c=t[a];if(c.$Intent?.name==="AsyncTransactionThunk"){let f=c.$Intent.data.result;if(f==null)throw new Error("AsyncTransactionThunk has not been resolved");return o(f.Result)}let l=i.indexOf(c);if(l===-1)throw new Error("Unable to find original index for command");return l}d(this,D).mapArguments(a=>{if(a.$kind==="Input"){let c=s.indexOf(n[a.Input]);if(c===-1)throw new Error("Input has not been resolved");return{...a,Input:c}}else if(a.$kind==="Result"){let c=o(a.Result);return{...a,Result:c}}else if(a.$kind==="NestedResult"){let c=o(a.NestedResult[0]);return{...a,NestedResult:[c,a.NestedResult[1]]}}return a});for(let[a,c]of t.entries())if(c.$Intent?.name==="AsyncTransactionThunk")try{c.$Intent.data.resultIndex=o(a)}catch{}},Bs=async function(t,n){await k(this,G,Su).call(this),k(this,G,ku).call(this);let r=new Set;for(let o of d(this,D).commands)o.$Intent&&r.add(o.$Intent.name);let s=[...d(this,sn)],i=new Map;for(let o of r){if(t.supportedIntents?.includes(o))continue;let a=d(this,Gt).get(o);if(!a)throw new Error(`Missing intent resolver for ${o}`);let c=i.get(a)??[];c.push(o),i.set(a,c)}for(let[o,a]of i)s.push((c,l,f)=>o(c,{...l,intentNames:a},f));s.push(Eu()),await k(this,G,Bo).call(this,s,t),Bi(d(this,D),n)},an);var Ie=class extends Vt{constructor(e,t={}){super(e,{cause:t.cause}),this.name="SuiGraphQLRequestError",this.reason=t.reason}};var cn,Ue,Xn,Iu=(Xn=class{constructor({prefix:t,cache:n}={}){C(this,cn);C(this,Ue);w(this,cn,t??[]),w(this,Ue,n??new Map)}read(t,n){let r=[d(this,cn),...t].join(":");if(d(this,Ue).has(r))return d(this,Ue).get(r);let s=n();return d(this,Ue).set(r,s),typeof s=="object"&&s!==null&&"then"in s?Promise.resolve(s).then(i=>(d(this,Ue).set(r,i),i)).catch(i=>{throw d(this,Ue).delete(r),i}):s}readSync(t,n){let r=[d(this,cn),...t].join(":");if(d(this,Ue).has(r))return d(this,Ue).get(r);let s=n();return d(this,Ue).set(r,s),s}clear(t){let n=[...d(this,cn),...t??[]].join(":");if(!n){d(this,Ue).clear();return}for(let r of d(this,Ue).keys())r.startsWith(n)&&d(this,Ue).delete(r)}scope(t){return new Xn({prefix:[...d(this,cn),...Array.isArray(t)?t:[t]],cache:d(this,Ue)})}},cn=new WeakMap,Ue=new WeakMap,Xn);var Ms=class{constructor({network:e,base:t,cache:n=t?.cache??new Iu}){this.network=e,this.base=t??this,this.cache=n}$extend(...e){let t=Object.fromEntries(e.map(r=>[r.name,r.register(this)])),n=new Map;return new Proxy(this,{get(r,s,i){if(typeof s=="string"&&s in t)return t[s];let o=Reflect.get(r,s,i);return typeof o=="function"?s==="$extend"?o.bind(i):(n.has(s)||n.set(s,o.bind(r)),n.get(s)):o}})}};function Po(e){let t=new AbortController,n=()=>t.abort(e?.reason);return e?.aborted?n():e?.addEventListener("abort",n,{once:!0}),{controller:t,dispose:()=>e?.removeEventListener("abort",n)}}function sh(e,t){return new Promise((n,r)=>{let s=()=>r(t.reason);e.then(n,r).finally(()=>t.removeEventListener("abort",s)),t.aborted?s():t.addEventListener("abort",s,{once:!0})})}function Ps(e,t){let n,r=new DOMException("The iteration was ended","AbortError");async function*s(){let c=Po(t),l=c.controller.signal;n=c.controller;let f;try{for(l.throwIfAborted(),f=e(l);;){let m;try{m=await sh(f.next(),l)}catch(h){if(h===r)return;throw h}if(m.done)return;yield m.value}}finally{c.controller.abort(),c.dispose(),f?.return(void 0).catch(()=>{})}}let i=s(),o=i.return.bind(i);i.return=c=>(n?.abort(r),o(c));let a=i.throw.bind(i);return i.throw=c=>(n?.abort(r),a(c)),i}function En(e,t){return new Promise((n,r)=>{if(t.aborted)return r(t.reason);let s=()=>{clearTimeout(i),r(t.reason)},i=setTimeout(()=>{t.removeEventListener("abort",s),n()},e);t.addEventListener("abort",s,{once:!0})})}var ih=new Intl.PluralRules("en-US",{type:"ordinal"}),oh=new Map([["one","st"],["two","nd"],["few","rd"],["other","th"]]);function ah(e){return`${e}${oh.get(ih.select(e))}`}function Yn(e,t){e?.cancel(t).catch(()=>{})}function Lo(e){let{command:t,location:n,abortCode:r,cleverError:s}=e,i=[];if(t!=null?i.push(`MoveAbort in ${ah(t+1)} command`):i.push("MoveAbort"),s?.constantName){let o=s.value?`'${s.constantName}': ${s.value}`:`'${s.constantName}'`;i.push(o)}else i.push(`abort code: ${r}`);if(n?.package&&n?.module){let o=[`in '${[n.package.startsWith("0x")?n.package:`0x${n.package}`,n.module,n.functionName].filter(Boolean).join("::")}'`];s?.lineNumber!=null?o.push(`(line ${s.lineNumber})`):n.instruction!=null&&o.push(`(instruction ${n.instruction})`),i.push(o.join(" "))}return i.join(", ")}var Ou=_.struct("MinimalEffectsWithError",{status:bs}),jw=_.enum("MinimalTransactionEffectsWithError",{V1:Ou,V2:Ou}),ch=_.enum("MinimalExecutionStatusNoError",{Success:null,Failed:null}),Au=_.struct("MinimalEffectsNoError",{status:ch}),Bw=_.enum("MinimalTransactionEffectsNoError",{V1:Au,V2:Au});function He(e,t){return t!=null&&typeof t!="boolean"?`${e}(${JSON.stringify(t,(n,r)=>typeof r=="bigint"?r.toString():r)})`:e}var uh={InvalidBCSBytes:"InvalidBcsBytes",InvalidUsageOfPureArg:"InvalidUsageOfPureArgument",SharedObjectOperationNotAllowed:"ConsensusObjectOperationNotAllowed",PackageIDDoesNotMatch:"PackageIdDoesNotMatch"};function Nu(e){return uh[e]??e}function Cu(e){let t=e.error,n=e.command!=null?Number(e.command):void 0;switch(t.$kind){case"MoveAbort":{let{location:r,abortCode:s}=t.MoveAbort,i={package:r.module.address,module:r.module.name,functionName:r.functionName??void 0,instruction:r.instruction};return{$kind:"MoveAbort",message:Lo({command:n,location:i,abortCode:String(s)}),command:n,MoveAbort:{abortCode:String(s),location:i}}}case"MoveObjectTooBig":return{$kind:"SizeError",message:He("MoveObjectTooBig",t.MoveObjectTooBig),command:n,SizeError:{name:"ObjectTooBig",size:Number(t.MoveObjectTooBig.objectSize),maxSize:Number(t.MoveObjectTooBig.maxObjectSize)}};case"MovePackageTooBig":return{$kind:"SizeError",message:He("MovePackageTooBig",t.MovePackageTooBig),command:n,SizeError:{name:"PackageTooBig",size:Number(t.MovePackageTooBig.objectSize),maxSize:Number(t.MovePackageTooBig.maxObjectSize)}};case"EffectsTooLarge":return{$kind:"SizeError",message:He("EffectsTooLarge",t.EffectsTooLarge),command:n,SizeError:{name:"EffectsTooLarge",size:Number(t.EffectsTooLarge.currentSize),maxSize:Number(t.EffectsTooLarge.maxSize)}};case"WrittenObjectsTooLarge":return{$kind:"SizeError",message:He("WrittenObjectsTooLarge",t.WrittenObjectsTooLarge),command:n,SizeError:{name:"WrittenObjectsTooLarge",size:Number(t.WrittenObjectsTooLarge.currentSize),maxSize:Number(t.WrittenObjectsTooLarge.maxSize)}};case"MoveVectorElemTooBig":return{$kind:"SizeError",message:He("MoveVectorElemTooBig",t.MoveVectorElemTooBig),command:n,SizeError:{name:"MoveVectorElemTooBig",size:Number(t.MoveVectorElemTooBig.valueSize),maxSize:Number(t.MoveVectorElemTooBig.maxScaledSize)}};case"MoveRawValueTooBig":return{$kind:"SizeError",message:He("MoveRawValueTooBig",t.MoveRawValueTooBig),command:n,SizeError:{name:"MoveRawValueTooBig",size:Number(t.MoveRawValueTooBig.valueSize),maxSize:Number(t.MoveRawValueTooBig.maxScaledSize)}};case"CommandArgumentError":return{$kind:"CommandArgumentError",message:He("CommandArgumentError",t.CommandArgumentError),command:n,CommandArgumentError:{argument:t.CommandArgumentError.argIdx,name:Nu(t.CommandArgumentError.kind.$kind)}};case"TypeArgumentError":return{$kind:"TypeArgumentError",message:He("TypeArgumentError",t.TypeArgumentError),command:n,TypeArgumentError:{typeArgument:t.TypeArgumentError.argumentIdx,name:t.TypeArgumentError.kind.$kind}};case"PackageUpgradeError":{let r=t.PackageUpgradeError.upgradeError;return{$kind:"PackageUpgradeError",message:He("PackageUpgradeError",t.PackageUpgradeError),command:n,PackageUpgradeError:{name:Nu(r.$kind),packageId:r.$kind==="UnableToFetchPackage"?r.UnableToFetchPackage.packageId:void 0,digest:r.$kind==="DigestDoesNotMatch"?Q(r.DigestDoesNotMatch.digest):void 0}}}case"ExecutionCancelledDueToSharedObjectCongestion":return{$kind:"CongestedObjects",message:He("ExecutionCancelledDueToSharedObjectCongestion",t.ExecutionCancelledDueToSharedObjectCongestion),command:n,CongestedObjects:{name:"ExecutionCanceledDueToConsensusObjectCongestion",objects:t.ExecutionCancelledDueToSharedObjectCongestion.congestedObjects}};case"AddressDeniedForCoin":return{$kind:"CoinDenyListError",message:He("AddressDeniedForCoin",t.AddressDeniedForCoin),command:n,CoinDenyListError:{name:"AddressDeniedForCoin",address:t.AddressDeniedForCoin.address,coinType:t.AddressDeniedForCoin.coinType}};case"CoinTypeGlobalPause":return{$kind:"CoinDenyListError",message:He("CoinTypeGlobalPause",t.CoinTypeGlobalPause),command:n,CoinDenyListError:{name:"CoinTypeGlobalPause",coinType:t.CoinTypeGlobalPause.coinType}};case"CircularObjectOwnership":return{$kind:"ObjectIdError",message:He("CircularObjectOwnership",t.CircularObjectOwnership),command:n,ObjectIdError:{name:"CircularObjectOwnership",objectId:t.CircularObjectOwnership.object}};case"InvalidGasObject":return{$kind:"ObjectIdError",message:"InvalidGasObject",command:n,ObjectIdError:{name:"InvalidGasObject",objectId:""}};case"InputObjectDeleted":return{$kind:"ObjectIdError",message:"InputObjectDeleted",command:n,ObjectIdError:{name:"InputObjectDeleted",objectId:""}};case"InvalidTransferObject":return{$kind:"ObjectIdError",message:"InvalidTransferObject",command:n,ObjectIdError:{name:"InvalidTransferObject",objectId:""}};case"NonExclusiveWriteInputObjectModified":return{$kind:"Unknown",message:He("NonExclusiveWriteInputObjectModified",t.NonExclusiveWriteInputObjectModified),command:n,Unknown:null};case"InsufficientGas":case"InvariantViolation":case"FeatureNotYetSupported":case"InsufficientCoinBalance":case"CoinBalanceOverflow":case"PublishErrorNonZeroAddress":case"SuiMoveVerificationError":case"MovePrimitiveRuntimeError":case"VMVerificationOrDeserializationError":case"VMInvariantViolation":case"FunctionNotFound":case"ArityMismatch":case"TypeArityMismatch":case"NonEntryFunctionInvoked":case"UnusedValueWithoutDrop":case"InvalidPublicFunctionReturnType":case"PublishUpgradeMissingDependency":case"PublishUpgradeDependencyDowngrade":case"CertificateDenied":case"SuiMoveVerificationTimedout":case"SharedObjectOperationNotAllowed":case"ExecutionCancelledDueToRandomnessUnavailable":case"InvalidLinkage":case"InsufficientFundsForWithdraw":case"TransactionExpired":return{$kind:"Unknown",message:t.$kind,command:n,Unknown:null};default:return{$kind:"Unknown",message:"Unknown error",command:n,Unknown:null}}}function _u(e){try{return _.TransactionData.parse(e).V1?.gasData.payment?.length===0}catch{return!1}}function Ru(e){return e!=null&&N(e)===zc}function Uo(e){return e?.$kind==="Party"?{$kind:"Unknown"}:e}function Du(e){let t=_.TransactionEffects.parse(e);switch(t.$kind){case"V1":return lh({bytes:e,effects:t.V1});case"V2":return fh({bytes:e,effects:t.V2});default:throw new Error(`Unknown transaction effects version: ${t.$kind}`)}}function lh({bytes:e,effects:t}){let n=new Map(t.modifiedAtVersions.map(({objectId:h,version:g})=>[h,g])),r=new Map(t.sharedObjects.map(h=>[h.objectId,h])),s=(h,g)=>{let S=r.get(h.objectId);return{objectId:h.objectId,inputState:g.inputState,inputVersion:g.inputState==="Exists"?S?.version??n.get(h.objectId)??null:null,inputDigest:g.inputState==="Exists"?S?.digest??null:null,inputOwner:null,outputState:g.outputState,outputVersion:g.outputState==="DoesNotExist"?null:h.version,outputDigest:g.outputState==="DoesNotExist"?null:h.digest,outputOwner:g.outputOwner,idOperation:g.idOperation}},i=(h,g,S)=>h.map(({reference:O,owner:I})=>s(O,{inputState:g,outputState:"ObjectWrite",outputOwner:Uo(I),idOperation:S})),o=(h,g,S)=>h.map(O=>s(O,{inputState:g,outputState:"DoesNotExist",outputOwner:null,idOperation:S})),a=[...i(t.created,"DoesNotExist","Created"),...i(t.mutated,"Exists","None"),...i(t.unwrapped,"DoesNotExist","None"),...o(t.deleted,"Exists","Deleted"),...o(t.unwrappedThenDeleted,"DoesNotExist","Deleted"),...o(t.wrapped,"Exists","None")],c=t.gasObject.reference.objectId,l=a.find(h=>h.objectId===c)??null,f=new Set(a.map(h=>h.objectId)),m=t.modifiedAtVersions.reduce((h,{version:g})=>BigInt(g)>h?BigInt(g):h,0n);return{bcs:e,version:1,status:t.status.$kind==="Success"?{success:!0,error:null}:{success:!1,error:Cu(t.status.Failure)},gasUsed:t.gasUsed,transactionDigest:t.transactionDigest,gasObject:l,eventsDigest:t.eventsDigest,dependencies:t.dependencies,lamportVersion:(m+1n).toString(),changedObjects:a,unchangedConsensusObjects:t.sharedObjects.filter(h=>!f.has(h.objectId)).map(h=>({kind:"ReadOnlyRoot",objectId:h.objectId,version:h.version,digest:h.digest})),auxiliaryDataDigest:null}}function fh({bytes:e,effects:t}){let n=t.changedObjects.map(r=>({objectId:r.objectId,inputState:r.inputState.$kind==="Exist"?"Exists":"DoesNotExist",inputVersion:r.inputState.Exist?.version??null,inputDigest:r.inputState.Exist?.digest??null,inputOwner:Uo(r.inputState.Exist?.owner??null),outputState:r.outputState.$kind==="NotExist"?"DoesNotExist":r.outputState.$kind,outputVersion:r.outputState.$kind==="PackageWrite"?r.outputState.PackageWrite.version:r.outputState.$kind==="ObjectWrite"?t.lamportVersion:null,outputDigest:r.outputState.$kind==="PackageWrite"?r.outputState.PackageWrite.digest:r.outputState.$kind==="ObjectWrite"?r.outputState.ObjectWrite.digest:null,outputOwner:r.outputState.$kind==="ObjectWrite"?Uo(r.outputState.ObjectWrite.owner):null,idOperation:r.idOperation.$kind}));return{bcs:e,version:2,status:t.status.$kind==="Success"?{success:!0,error:null}:{success:!1,error:Cu(t.status.Failure)},gasUsed:t.gasUsed,transactionDigest:t.transactionDigest,gasObject:t.gasObjectIndex===null?null:n[t.gasObjectIndex]??null,eventsDigest:t.eventsDigest,dependencies:t.dependencies,lamportVersion:t.lamportVersion,changedObjects:n,unchangedConsensusObjects:t.unchangedConsensusObjects.map(({objectId:r,kind:s})=>{let i=s.$kind==="ReadOnlyRoot"?s.ReadOnlyRoot.version:s[s.$kind];return{kind:s.$kind,objectId:r,version:typeof i=="string"?i:null,digest:s.$kind==="ReadOnlyRoot"?s.ReadOnlyRoot.digest:null}}),auxiliaryDataDigest:t.auxDataDigest}}function dh(e){try{return new URL(e),!0}catch{return!1}}function Vo(e,t){if(!e.startsWith("/")&&!(/^https?:\/\//i.test(e)&&dh(e)))throw new Error(`${t} must be an absolute http(s) URL or a path starting with "/"`)}function xu(e){try{return F(e)}catch{return null}}function ju(e){let t=N(e.address);if(!ot(t))throw new Error(`Invalid Sui address: ${e.address}`);let n=e.checkAddressAliases??!0;if(e.transaction)return{intentScope:"TransactionData",message:e.transaction,address:t,checkAddressAliases:n};if(e.personalMessage===void 0)throw new Error("Pass the signed `personalMessage` or `transaction` to verify a signature");return{intentScope:"PersonalMessage",message:typeof e.personalMessage=="string"?new TextEncoder().encode(e.personalMessage):e.personalMessage,address:t,checkAddressAliases:n}}var $o="x-sui-client-protocol-version";var ph=50;function Ls(e){return{descending:e.order?e.order==="descending":e.before!=null&&e.after==null,after:e.after??void 0,before:e.before??void 0,limit:e.limit??ph}}function Vs(e){let t=e.startCheckpoint==null?void 0:Us(e.startCheckpoint,"startCheckpoint"),n=e.endCheckpoint==null?void 0:Us(e.endCheckpoint,"endCheckpoint");if(t!=null&&n!=null&&n<t)throw new Error("`endCheckpoint` must be greater than or equal to `startCheckpoint`");return{start:t,end:n}}function Us(e,t){if(!(typeof e=="bigint"?e>=0n&&e<=BigInt(Number.MAX_SAFE_INTEGER):typeof e=="number"?Number.isSafeInteger(e)&&e>=0:/^\d+$/.test(e)&&BigInt(e)<=BigInt(Number.MAX_SAFE_INTEGER)))throw new Error(`Invalid ${t} "${e}": expected a non-negative integer`);return BigInt(e)}async function $s(e,t,n){Go(t);let r={};return t.sender!=null&&(r.sender=N(t.sender)),t.affectedAddress!=null&&(r.affectedAddress=N(t.affectedAddress)),t.affectedObject!=null&&(r.affectedObject=N(t.affectedObject)),t.function!=null&&(r.function=await Fo(e,t.function,n)),r}async function Fs(e,t,n){zo(t);let r={};if(t.sender!=null&&(r.sender=N(t.sender)),t.emitModule!=null&&(r.emitModule=await Fo(e,t.emitModule,n)),t.eventType!=null){let s=t.eventType;s.split("::").length<=2?r.eventType=await Fo(e,s,n):r.eventType=(await e.resolveType({type:s,signal:n})).type}return r}function Go(e){if(Bu(e,["affectedAddress","affectedObject","function"],"A transaction"),e.function!=null){let[t,n,r,...s]=e.function.split("::");if(!t||s.length>0||n===""||r==="")throw new Error(`Invalid function filter "${e.function}": expected "package", "package::module", or "package::module::function"`)}}function zo(e){if(Bu(e,["emitModule","eventType"],"An event"),e.emitModule!=null){let t=e.emitModule.split("::");if(t.length>2||t.some(n=>n===""))throw new Error(`Invalid emitModule filter "${e.emitModule}": expected "package" or "package::module"`)}if(e.eventType!=null&&e.eventType.split("::").some(t=>t===""))throw new Error(`Invalid eventType filter "${e.eventType}": expected "package", "package::module", or a fully qualified type name`)}async function Fo(e,t,n){let[r,...s]=t.split("::");return[N((await e.resolvePackage({package:r,signal:n})).package),...s].join("::")}function Bu(e,t,n){let r=t.filter(s=>e[s]!=null);if(r.length>1)throw new Error(`${n} filter may specify at most one of ${t.join(", ")} (got ${r.join(", ")})`)}function Mu(e,t,n){return Jn(e,`0x2::derived_object::DerivedObjectKey<${typeof t=="string"?t:at.tagToString(t)}>`,n)}var $=class extends Vt{constructor(e,t,n){super(t,n),this.name="SuiStreamError",this.code=e}},Zn=class extends Error{constructor(e="Live feed ended"){super(e),this.name="StreamDisconnected"}};function Pu(e){if(!(e.family==="checkpoints"||!e.options.filter))try{e.family==="transactions"?Go(e.options.filter):zo(e.options.filter)}catch(t){throw new $("InvalidOptions",t.message,{cause:t})}}var mh=u.struct("StreamPosition",{kind:u.enum("StreamPositionKind",{Item:null,Boundary:null,Progress:null}),cursor:u.option(u.byteVector()),checkpoint:u.option(u.u64()),transactionIndex:u.option(u.u64()),eventIndex:u.option(u.u32()),itemId:u.option(u.string()),nextUncovered:u.option(u.u64())}),Wo=e=>e===null?null:BigInt(e),Lu=mh.transform({input:e=>({...e,kind:{[e.kind]:!0}}),output:e=>({kind:e.kind.$kind,cursor:e.cursor===null?null:Uint8Array.from(e.cursor),checkpoint:Wo(e.checkpoint),transactionIndex:Wo(e.transactionIndex),eventIndex:e.eventIndex,itemId:e.itemId,nextUncovered:Wo(e.nextUncovered)})}),Ho={cursor:null,checkpoint:null,transactionIndex:null,eventIndex:null,itemId:null,nextUncovered:null};function Gs(e,t={}){return{...Ho,...t,kind:"Item",checkpoint:e}}function Dr(e,t={}){let n={...Ho,...t,kind:"Boundary",checkpoint:e};return t.transactionIndex||t.eventIndex?n:{...n,cursor:null,transactionIndex:null,eventIndex:null}}function zs(e){return{...Ho,kind:"Progress",cursor:e}}function Ws(e){return e.kind==="Item"||e.transactionIndex!==null}function Vu(e,t){if(!(e.checkpoint===null||t.checkpoint===null)){if(e.checkpoint!==t.checkpoint)return Jo(e.checkpoint,t.checkpoint);if(e.kind==="Boundary"&&t.kind==="Boundary")return qo(e,t);if(e.kind==="Boundary")return Uu(e,t);if(t.kind==="Boundary"){let n=Uu(t,e);return n&&-n}return e.itemId!==null||t.itemId!==null?e.itemId===t.itemId?0:void 0:qo(e,t)}}function Jo(e,t){return e===t?0:e<t?-1:1}function qo(e,t){return Jo(e.transactionIndex??0n,t.transactionIndex??0n)||Jo(BigInt(e.eventIndex??0),BigInt(t.eventIndex??0))}function Uu(e,t){if(e.transactionIndex===null)return-1;if(t.transactionIndex!==null)return qo(e,t)<=0?-1:1}function Xo(e,t){if(e.nextUncovered!==null)return e.nextUncovered;let{kind:n,checkpoint:r}=e;return r===null?null:n==="Item"&&t==="checkpoints"?r+1n:r}async function*$u(e,t){let n=e.start,r=t.live==="fromTip";n&&(r||t.canResume?.(n)===!1)&&(yield*e.replay(void 0)),!e.committed&&n&&"checkpoint"in n&&(yield*e.baseline(Dr(n.checkpoint)));let s=Po(e.signal),i;try{e.subscribing();let o=t.subscribe(e.start,s.controller.signal,()=>e.connected());if(i=e.openFeed(o),r&&n){let{position:a}=await i.first(),{checkpoint:c}=a;if(c===null)throw new $("Protocol","Live frame is missing its checkpoint");let l=t.family!=="checkpoints"&&Ws(a)?c+1n:c,f=e.nextUncovered;if(f===null||f<l){o.readAhead?.(!0);try{yield*e.replay(l)}finally{o.readAhead?.(!1)}}}return yield*e.deliver(i)}finally{s.controller.abort(),s.dispose(),await i?.close()}}var Fu="sui-stream:",Gu=u.enum("StreamToken",{V1:u.struct("StreamTokenV1",{transport:u.enum("StreamTransport",{grpc:null,graphql:null}),family:u.enum("StreamFamily",{checkpoints:null,transactions:null,events:null}),chain:u.string(),filter:u.bytes(32),order:u.enum("StreamOrder",{ascending:null,descending:null}),position:Lu})});function Qo(e){let t={...e,transport:{[e.transport]:!0},family:{[e.family]:!0},order:{[e.order]:!0}};return Fu+Gu.serialize({V1:t}).toBase64()}function zu(e){let t;try{if(!e.startsWith(Fu))throw new Error("missing prefix");let{V1:i}=Gu.parse(F(e.slice(11)));t={transport:i.transport.$kind,family:i.family.$kind,chain:i.chain,filter:Uint8Array.from(i.filter),order:i.order.$kind,position:i.position}}catch(i){throw Yo(i)}if(Qo(t)!==e)throw Yo();let{kind:n,checkpoint:r,cursor:s}=t.position;if(n==="Progress"?r!==null||!s:r===null)throw Yo();return t}function Qn(e,t){return e.length===t.length&&e.every((n,r)=>n===t[r])}function Js(e){return Gn(new TextEncoder().encode(Zo(e)),{dkLen:32})}function Zo(e){return e===void 0?"null":typeof e=="bigint"?JSON.stringify(e.toString()):Array.isArray(e)?`[${e.map(Zo).join(",")}]`:e&&typeof e=="object"?`{${Object.entries(e).filter(([,t])=>t!==void 0).sort(([t],[n])=>t<n?-1:t>n?1:0).map(([t,n])=>`${JSON.stringify(t)}:${Zo(n)}`).join(",")}}`:JSON.stringify(e)}function Yo(e){return new $("InvalidToken","Invalid or unsupported stream resume token",{cause:e})}function Ko(e,t,n,r){let s=n==="ascending",i={range:{},order:n};if(e&&"checkpoint"in e)s?i.range.start=e.checkpoint:i.range.end=e.checkpoint+1n;else if(e){let{checkpoint:o,cursor:a}=e.position,c=r==="checkpoints"&&e.position.kind==="Item",l=!c&&Ws(e.position);a&&(o===null||l)&&(s?i.after=a:i.before=a),o!==null&&(s?i.range.start=c?o+1n:o:i.range.end=l?o+1n:o)}return t!==void 0&&(s?i.range.end=t:i.range.start=t+1n),i}async function*Ju(e,t){let{order:n,end:r,signal:s}=t,i=n==="ascending",o={...Ko(t.start,r,n,e.family),signal:s},a=!t.start||"checkpoint"in t.start||t.start.position.checkpoint!==null;for(;;){let c=e.fetchPage({...o,range:{...o.range}}),l=!0,f;try{let O=await c.next();for(;!O.done;O=await c.next()){let{position:I,item:A}=O.value;if(a=I.checkpoint!==null,A===void 0){yield{$kind:"Progress",position:I};continue}l=!1,yield{$kind:"Item",position:I,item:A}}f=O.value}finally{await c.return?.()}if(f.notIndexed)return{complete:!1,retentionLimit:!1};let{more:m,cursor:h}=f.next;if(m){if(!h)throw Wu("Page has more items but no cursor");let O=i?o.after:o.before;if(O&&Qn(O,h))throw Wu("Pagination did not advance");let I=f.next.position??(l?zs(h):void 0);I&&(a=I.checkpoint!==null,yield{$kind:"Progress",position:I}),i?o.after=h:o.before=h;continue}if(!i)return r!==void 0&&(yield{$kind:"Progress",position:Dr(r+1n)}),{complete:!0,retentionLimit:r===void 0&&(f.retainedFrom??0n)>0n};let{covered:g}=f,S=hh(g,o.range);return S!==void 0&&a&&(yield{$kind:"Progress",position:Dr(S)}),{complete:r===void 0||g===void 0||g>=r-1n,retentionLimit:!1}}}function hh(e,{start:t,end:n}){let r=e===void 0?n:e+1n;if(r!==void 0)return n!==void 0&&r>n&&(r=n),t!==void 0&&r<t&&(r=t),r}function Wu(e){return new $("Protocol",e)}var ea=1e3;function Hu(e,t){let n=e.start?.resumeToken!==void 0?zu(e.start.resumeToken):void 0;if(n&&(n.transport!==t.transport||n.family!==t.family))throw Zu();let r=e.order??n?.order??"ascending";if(n&&n.order!==r)throw new $("IncompatibleToken","A resume token cannot change traversal order");if(e.end&&e.end.checkpoint===void 0)throw new $("InvalidOptions","end must be a checkpoint");let s=e.follow??(r==="ascending"&&!e.end);if(s&&(r==="descending"||e.end))throw new $("InvalidOptions","Following requires ascending order without an end bound");if(!s&&r==="ascending"&&!e.start)throw new $("InvalidOptions","Ascending finite streams require a start");let i=e.pollInterval??ea;if(!(i>0))throw new $("InvalidOptions","pollInterval must be a positive number");let o=qu(e.start?.checkpoint,"start"),a=qu(e.end?.checkpoint,"end");if(o!==void 0&&a!==void 0&&(r==="ascending"?o>a:o<a))throw new $("InvalidOptions","Stream start and end bounds are reversed");let c="checkpointBound";return a===void 0&&(c=r==="ascending"?"indexedTip":"genesis"),{mode:s?e.delivery==="poll"?"poll":"follow":"finite",order:r,pollInterval:i,token:n,start:n?{position:n.position}:o!==void 0?{checkpoint:o}:void 0,end:a,completion:c}}async function Xu(e,t,n,r){let{token:s,order:i,mode:o}=e;if(s&&(s.chain!==t.chain||!Qn(s.filter,Js(t.filter))))throw Zu();let a=o==="follow"&&n.live==="fromTip",c=!e.start&&!a,l=o==="finite"&&i==="ascending"&&e.end===void 0;if(!c&&!l)return e;let f=await r();return{...e,start:c?{checkpoint:i==="ascending"?f+1n:f}:e.start,end:l?f+1n:e.end}}function Yu(e,t){if(e.mode!=="finite"||!e.start)return!1;let{range:n}=Ko(e.start,e.end,e.order,t);return n.start!==void 0&&n.end!==void 0&&n.start>=n.end}function Zu(){return new $("IncompatibleToken","Resume token belongs to a different transport, chain, stream family or filter")}function qu(e,t){if(e!==void 0)try{return Us(e,t)}catch(n){throw new $("InvalidOptions",n.message,{cause:n})}}var un,wn,Kn,er,xr,ln,Ge,Wt,Sn,jr,be,tl,ta,qs,na,ra,Hs,Qu,el=(Qu=class{constructor(e){C(this,be);C(this,un);C(this,wn);C(this,Kn);C(this,er);C(this,xr);C(this,ln);C(this,Ge);C(this,Wt,null);C(this,Sn);C(this,jr,!1);let{plan:t,adapter:n}=e;this.signal=e.signal,w(this,un,t),w(this,wn,n),w(this,Kn,e.frames??{}),w(this,er,e.status),w(this,ln,t.order==="ascending"),w(this,xr,{transport:n.transport,family:n.family,chain:e.identity.chain,filter:Js(e.identity.filter),order:t.order});let r=t.start;r&&"position"in r&&w(this,Ge,r.position),r&&d(this,ln)&&w(this,Wt,"checkpoint"in r?r.checkpoint:Xo(r.position,n.family))}get start(){return d(this,Ge)?{position:d(this,Ge)}:d(this,un).start}get committed(){return d(this,Ge)}get nextUncovered(){return d(this,Wt)}beginAttempt(){w(this,Sn,d(this,Ge))}advancedThisAttempt(){return d(this,Ge)!==d(this,Sn)}subscribing(){w(this,Sn,d(this,Ge))}async*replay(e){for(;!(yield*k(this,be,tl).call(this,e));)await En(d(this,un).pollInterval,this.signal)}async*baseline(e){yield*k(this,be,qs).call(this,{$kind:"Progress",position:e})}connected(){d(this,er).connected()}openFeed(e){return new yh(e,()=>this.connected())}async*deliver(e){w(this,Sn,d(this,Ge));for await(let t of e)k(this,be,ta).call(this,t)||(yield*k(this,be,qs).call(this,t));throw new Zn}async*complete(){this.signal.throwIfAborted(),d(this,Kn).completion&&(yield{$kind:"Complete",reason:d(this,jr)?"retentionLimit":d(this,un).completion,...d(this,Ge)&&{resumeToken:k(this,be,Hs).call(this,d(this,Ge))}})}},un=new WeakMap,wn=new WeakMap,Kn=new WeakMap,er=new WeakMap,xr=new WeakMap,ln=new WeakMap,Ge=new WeakMap,Wt=new WeakMap,Sn=new WeakMap,jr=new WeakMap,be=new WeakSet,tl=async function*(e){let t=Ju(d(this,wn),{start:this.start,end:e,order:d(this,un).order,signal:this.signal});try{for(;;){let n=await t.next();if(d(this,er).connected(),n.done)return d(this,jr)||w(this,jr,n.value.retentionLimit),n.value.complete;k(this,be,ta).call(this,n.value)||(yield*k(this,be,qs).call(this,n.value))}}finally{await t.return({complete:!1,retentionLimit:!1})}},ta=function({$kind:e,position:t}){let n=d(this,Ge);if(t.checkpoint===null&&n?.checkpoint===null&&Qn(t.cursor,n.cursor))return!0;let r=d(this,ln)?d(this,Wt):null;if(e==="Progress"){let s=k(this,be,ra).call(this,t);return r!==null&&s!==null&&s<r||k(this,be,na).call(this,t,n,!0)}return r!==null&&t.checkpoint!==null&&t.checkpoint<r||k(this,be,na).call(this,t,n,!0)},qs=async function*(e){this.signal.throwIfAborted();let{position:t}=e,n=d(this,ln)?k(this,be,ra).call(this,t):null;n!==null&&(d(this,Wt)===null||n>d(this,Wt))&&w(this,Wt,n),w(this,Ge,t),e.$kind==="Item"?yield{...d(this,wn).mapItem(e.item),resumeToken:k(this,be,Hs).call(this,t)}:d(this,Kn).progress&&(yield{$kind:"Progress",resumeToken:k(this,be,Hs).call(this,t)})},na=function(e,t,n){let r=t&&Vu(e,t);if(r===void 0)return!1;let s=d(this,ln)?r:-r;return s<0||n&&s===0},ra=function(e){return Xo(e,d(this,wn).family)},Hs=function(e){return Qo({...d(this,xr),position:e})},Qu),tr,Br,fn,nr,Xs,Ku,yh=(Ku=class{constructor(e,t){C(this,nr);C(this,tr);C(this,Br);C(this,fn);w(this,tr,e[Symbol.asyncIterator]()),w(this,Br,t)}async first(){if(d(this,fn)??w(this,fn,await k(this,nr,Xs).call(this)),!d(this,fn))throw new Zn("Live feed ended before its first event");return d(this,fn)}async*[Symbol.asyncIterator](){let e=d(this,fn);w(this,fn,void 0),e&&(yield e);for(let t=await k(this,nr,Xs).call(this);t;t=await k(this,nr,Xs).call(this))yield t}async close(){await d(this,tr).return?.()}},tr=new WeakMap,Br=new WeakMap,fn=new WeakMap,nr=new WeakSet,Xs=async function(){let e=await d(this,tr).next();if(!e.done)return d(this,Br).call(this),e.value},Ku);var Mr,rr,Pr,sr,Ys,nl,rl=(nl=class{constructor(e){C(this,sr);C(this,Mr);C(this,rr,!1);C(this,Pr,!1);w(this,Mr,e)}get callbackFailed(){return d(this,Pr)}connecting(e){w(this,rr,!1),k(this,sr,Ys).call(this,{$kind:"Connecting",attempt:e})}connected(){d(this,rr)||(w(this,rr,!0),k(this,sr,Ys).call(this,{$kind:"Connected"}))}retrying(e,t,n,r){k(this,sr,Ys).call(this,{$kind:"Retrying",attempt:e,delay:t,reason:n,error:r})}},Mr=new WeakMap,rr=new WeakMap,Pr=new WeakMap,sr=new WeakSet,Ys=function(e){var t;try{(t=d(this,Mr))==null||t.call(this,e)}catch(n){throw w(this,Pr,!0),n}},nl);var gh=10;function sl(e,t){return Ps(n=>bh(e,t(),n),e.signal)}async function*bh(e,t,n){let r=new rl(e.onStatus),s=vh(e.retry),i=Hu(e,t),o=0;async function a(h,g){let S=n.aborted||r.callbackFailed||h instanceof $?void 0:h instanceof Zn?"Unavailable":h instanceof Nr?h.reason:t.retryReason(h);if(!S)throw h;if(o=g?1:o+1,o>s.maxAttempts)throw h instanceof Zn?new $("Disconnected","Live feed kept disconnecting without progress",{cause:h}):h;let O=s.delay(o);r.retrying(o,O,S,h),await En(O,n),r.connecting(o)}async function c(h){for(;;)try{return await h()}catch(g){await a(g,!1)}}r.connecting(0);let l=await c(()=>t.initialize(n));if(!l.chain)throw new $("Protocol","Stream chain identity is missing");let f=await Xu(i,l,t,async()=>l.indexedTip??await c(()=>t.indexedTip(n))),m=new el({plan:f,identity:l,adapter:t,frames:e.frames,status:r,signal:n});if(o=0,Yu(f,t.family)){yield*m.complete();return}for(;;){m.beginAttempt();try{yield*Th(f,m,t);return}catch(h){await a(h,m.advancedThisAttempt())}}}async function*Th(e,t,n){switch(e.mode){case"finite":yield*t.replay(e.end),yield*t.complete();return;case"poll":for(;;)yield*t.replay(void 0),await En(e.pollInterval,t.signal);case"follow":return yield*$u(t,n)}}function vh(e={}){let t=sa(e.initialDelay??250,"retry.initialDelay"),n=sa(e.maxDelay??3e4,"retry.maxDelay");return{maxAttempts:sa(e.maxAttempts??gh,"retry.maxAttempts"),delay:r=>Math.min(n,t*2**Math.min(r-1,52))*(1-Math.random()/5)}}function sa(e,t){if(!(e>=0))throw new $("InvalidOptions",`${t} must not be negative`);return e}var Eh="0xa",wh="0x2::address_alias::AliasKey",Sh=_.struct("AddressAliases",{id:_.Address,aliases:_.struct("VecSet<address>",{contents:_.vector(_.Address)})}),kh={mainnet:"https://mainnet.mvr.mystenlabs.com",testnet:"https://testnet.mvr.mystenlabs.com"},ir,Zs,il,ol=(il=class extends Ms{constructor(t){super(t);C(this,ir);this.core=this,this.restrictedMoveCalls=Object.freeze([...t.restrictedMoveCalls??ji]),ac(this.restrictedMoveCalls),this.mvr=new nu({cache:this.cache.scope("core.mvr"),url:t.mvr?.url??kh[this.network],pageSize:t.mvr?.pageSize,overrides:t.mvr?.overrides})}async getObject(t){let{objectId:n}=t,{objects:[r]}=await this.getObjects({objectIds:[n],signal:t.signal,include:t.include});if(r instanceof Error)throw r;return{object:r}}async verifyZkLoginSignature({bytes:t,intentScope:n,...r}){let s=F(t),{valid:i,reason:o}=await this.verifySignature({...r,...n==="TransactionData"?{transaction:s}:{personalMessage:s}});return{success:i,errors:o?[o]:[]}}streamCheckpoints(t={}){return k(this,ir,Zs).call(this,{family:"checkpoints",options:t})}streamTransactions(t={}){return k(this,ir,Zs).call(this,{family:"transactions",options:t})}streamEvents(t={}){return k(this,ir,Zs).call(this,{family:"events",options:t})}createLedgerStreamAdapter(t){throw new $("InvalidOptions",`${this.constructor.name} does not support ledger streams`)}async getAddressAliases(t){let n=N(t.address),r=Mu(Eh,wh,_.Address.serialize(n).toBytes()),{objects:[s]}=await this.getObjects({objectIds:[r],signal:t.signal,include:{content:!0}});if(s instanceof Ar&&s.reason==="notFound")return{addressAliases:{address:n,enabled:!1,aliases:[n],objectId:r}};if(s instanceof Error)throw s;return{addressAliases:{address:n,enabled:!0,aliases:Sh.parse(s.content).aliases.contents,objectId:r}}}async getDynamicField(t){let n=at.parseFromStr((await this.core.mvr.resolveType({type:t.name.type,signal:t.signal})).type),r=Jn(t.parentId,n,t.name.bcs),{objects:[s]}=await this.getObjects({objectIds:[r],signal:t.signal,include:{previousTransaction:!0,content:!0}});if(s instanceof Error)throw s;let i=kt(s.type),o=await s.content,a=i.typeParams[0],c=typeof a!="string"&&a.module==="dynamic_object_field"&&a.name==="Wrapper",l=o.slice(Dt+t.name.bcs.length),f=typeof i.typeParams[1]=="string"?i.typeParams[1]:ie(i.typeParams[1]);return{dynamicField:{$kind:c?"DynamicObject":"DynamicField",fieldId:s.objectId,digest:s.digest,version:s.version,type:s.type,previousTransaction:s.previousTransaction,name:{type:typeof a=="string"?a:ie(a),bcs:t.name.bcs},valueType:f,value:{type:f,bcs:l},childId:c?_.Address.parse(l):void 0}}}async getDynamicObjectField(t){let n=`0x2::dynamic_object_field::Wrapper<${(await this.core.mvr.resolveType({type:t.name.type,signal:t.signal})).type}>`,{dynamicField:r}=await this.getDynamicField({parentId:t.parentId,name:{type:n,bcs:t.name.bcs},signal:t.signal}),{object:s}=await this.getObject({objectId:r.childId,signal:t.signal,include:t.include});return{object:s}}async waitForTransaction(t){let{signal:n,timeout:r=60*1e3,pollSchedule:s,include:i}=t,o="result"in t&&t.result?(t.result.Transaction??t.result.FailedTransaction).digest:t.digest,a=n?AbortSignal.any([AbortSignal.timeout(r),n]):AbortSignal.timeout(r),c=new Promise((g,S)=>{a.addEventListener("abort",()=>S(a.reason))});c.catch(()=>{});let l=s??[0,300,600,1500,3500],f=Date.now(),m=0,h=l.length>0?l[l.length-1]-(l[l.length-2]??0):2e3;for(;;){if(m<l.length){let g=f+l[m]-Date.now();m++,g>0&&await Promise.race([new Promise(S=>setTimeout(S,g)),c])}else await Promise.race([new Promise(g=>setTimeout(g,h)),c]);a.throwIfAborted();try{return await this.getTransaction({digest:o,include:i,signal:a})}catch{}}}async signAndExecuteTransaction({transaction:t,signer:n,additionalSignatures:r=[],...s}){let i;t instanceof Uint8Array?i=t:(t.setSenderIfNotSet(n.toSuiAddress()),i=await t.build({client:this}));let{signature:o}=await n.signTransaction(i);return this.executeTransaction({transaction:i,signatures:[o,...r],...s})}},ir=new WeakSet,Zs=function(t){return sl(t.options,()=>(Pu(t),this.createLedgerStreamAdapter(t)))},il);function et(e){let t=typeof e;if(t=="object"){if(Array.isArray(e))return"array";if(e===null)return"null"}return t}function kn(e){return e!==null&&typeof e=="object"&&!Array.isArray(e)}var Jt="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/".split(""),Qs=[];for(let e=0;e<Jt.length;e++)Qs[Jt[e].charCodeAt(0)]=e;Qs[45]=Jt.indexOf("+");Qs[95]=Jt.indexOf("/");function al(e){let t=e.length*3/4;e[e.length-2]=="="?t-=2:e[e.length-1]=="="&&(t-=1);let n=new Uint8Array(t),r=0,s=0,i,o=0;for(let a=0;a<e.length;a++){if(i=Qs[e.charCodeAt(a)],i===void 0)switch(e[a]){case"=":s=0;case`
`:case"\r":case"	":case" ":continue;default:throw Error("invalid base64 string.")}switch(s){case 0:o=i,s=1;break;case 1:n[r++]=o<<2|(i&48)>>4,o=i,s=2;break;case 2:n[r++]=(o&15)<<4|(i&60)>>2,o=i,s=3;break;case 3:n[r++]=(o&3)<<6|i,s=0;break}}if(s==1)throw Error("invalid base64 string.");return n.subarray(0,r)}function cl(e){let t="",n=0,r,s=0;for(let i=0;i<e.length;i++)switch(r=e[i],n){case 0:t+=Jt[r>>2],s=(r&3)<<4,n=1;break;case 1:t+=Jt[s|r>>4],s=(r&15)<<2,n=2;break;case 2:t+=Jt[s|r>>6],t+=Jt[r&63],n=0;break}return n&&(t+=Jt[s],t+="=",n==1&&(t+="=")),t}var or;(function(e){e.symbol=Symbol.for("protobuf-ts/unknown"),e.onRead=(n,r,s,i,o)=>{(t(r)?r[e.symbol]:r[e.symbol]=[]).push({no:s,wireType:i,data:o})},e.onWrite=(n,r,s)=>{for(let{no:i,wireType:o,data:a}of e.list(r))s.tag(i,o).raw(a)},e.list=(n,r)=>{if(t(n)){let s=n[e.symbol];return r?s.filter(i=>i.no==r):s}return[]},e.last=(n,r)=>e.list(n,r).slice(-1)[0];let t=n=>n&&Array.isArray(n[e.symbol])})(or||(or={}));var fe;(function(e){e[e.Varint=0]="Varint",e[e.Bit64=1]="Bit64",e[e.LengthDelimited=2]="LengthDelimited",e[e.StartGroup=3]="StartGroup",e[e.EndGroup=4]="EndGroup",e[e.Bit32=5]="Bit32"})(fe||(fe={}));function ul(){let e=0,t=0;for(let r=0;r<28;r+=7){let s=this.buf[this.pos++];if(e|=(s&127)<<r,(s&128)==0)return this.assertBounds(),[e,t]}let n=this.buf[this.pos++];if(e|=(n&15)<<28,t=(n&112)>>4,(n&128)==0)return this.assertBounds(),[e,t];for(let r=3;r<=31;r+=7){let s=this.buf[this.pos++];if(t|=(s&127)<<r,(s&128)==0)return this.assertBounds(),[e,t]}throw new Error("invalid varint")}function ei(e,t,n){for(let i=0;i<28;i=i+7){let o=e>>>i,a=!(!(o>>>7)&&t==0),c=(a?o|128:o)&255;if(n.push(c),!a)return}let r=e>>>28&15|(t&7)<<4,s=t>>3!=0;if(n.push((s?r|128:r)&255),!!s){for(let i=3;i<31;i=i+7){let o=t>>>i,a=!!(o>>>7),c=(a?o|128:o)&255;if(n.push(c),!a)return}n.push(t>>>31&1)}}var Ks=65536*65536;function ia(e){let t=e[0]=="-";t&&(e=e.slice(1));let n=1e6,r=0,s=0;function i(o,a){let c=Number(e.slice(o,a));s*=n,r=r*n+c,r>=Ks&&(s=s+(r/Ks|0),r=r%Ks)}return i(-24,-18),i(-18,-12),i(-12,-6),i(-6),[t,r,s]}function ti(e,t){if(t>>>0<=2097151)return""+(Ks*t+(e>>>0));let n=e&16777215,r=(e>>>24|t<<8)>>>0&16777215,s=t>>16&65535,i=n+r*6777216+s*6710656,o=r+s*8147497,a=s*2,c=1e7;i>=c&&(o+=Math.floor(i/c),i%=c),o>=c&&(a+=Math.floor(o/c),o%=c);function l(f,m){let h=f?String(f):"";return m?"0000000".slice(h.length)+h:h}return l(a,0)+l(o,a)+l(i,1)}function oa(e,t){if(e>=0){for(;e>127;)t.push(e&127|128),e=e>>>7;t.push(e)}else{for(let n=0;n<9;n++)t.push(e&127|128),e=e>>7;t.push(1)}}function ll(){let e=this.buf[this.pos++],t=e&127;if((e&128)==0)return this.assertBounds(),t;if(e=this.buf[this.pos++],t|=(e&127)<<7,(e&128)==0)return this.assertBounds(),t;if(e=this.buf[this.pos++],t|=(e&127)<<14,(e&128)==0)return this.assertBounds(),t;if(e=this.buf[this.pos++],t|=(e&127)<<21,(e&128)==0)return this.assertBounds(),t;e=this.buf[this.pos++],t|=(e&15)<<28;for(let n=5;(e&128)!==0&&n<10;n++)e=this.buf[this.pos++];if((e&128)!=0)throw new Error("invalid varint");return this.assertBounds(),t>>>0}var re;function Ih(){let e=new DataView(new ArrayBuffer(8));re=globalThis.BigInt!==void 0&&typeof e.getBigInt64=="function"&&typeof e.getBigUint64=="function"&&typeof e.setBigInt64=="function"&&typeof e.setBigUint64=="function"?{MIN:BigInt("-9223372036854775808"),MAX:BigInt("9223372036854775807"),UMIN:BigInt("0"),UMAX:BigInt("18446744073709551615"),C:BigInt,V:e}:void 0}Ih();function fl(e){if(!e)throw new Error("BigInt unavailable, see https://github.com/timostamm/protobuf-ts/blob/v1.0.8/MANUAL.md#bigint-support")}var dl=/^-?[0-9]+$/,ri=4294967296,ni=2147483648,si=class{constructor(t,n){this.lo=t|0,this.hi=n|0}isZero(){return this.lo==0&&this.hi==0}toNumber(){let t=this.hi*ri+(this.lo>>>0);if(!Number.isSafeInteger(t))throw new Error("cannot convert to safe number");return t}},Te=class e extends si{static from(t){if(re)switch(typeof t){case"string":if(t=="0")return this.ZERO;if(t=="")throw new Error("string is no integer");t=re.C(t);case"number":if(t===0)return this.ZERO;t=re.C(t);case"bigint":if(!t)return this.ZERO;if(t<re.UMIN)throw new Error("signed value for ulong");if(t>re.UMAX)throw new Error("ulong too large");return re.V.setBigUint64(0,t,!0),new e(re.V.getInt32(0,!0),re.V.getInt32(4,!0))}else switch(typeof t){case"string":if(t=="0")return this.ZERO;if(t=t.trim(),!dl.test(t))throw new Error("string is no integer");let[n,r,s]=ia(t);if(n)throw new Error("signed value for ulong");return new e(r,s);case"number":if(t==0)return this.ZERO;if(!Number.isSafeInteger(t))throw new Error("number is no integer");if(t<0)throw new Error("signed value for ulong");return new e(t,t/ri)}throw new Error("unknown value "+typeof t)}toString(){return re?this.toBigInt().toString():ti(this.lo,this.hi)}toBigInt(){return fl(re),re.V.setInt32(0,this.lo,!0),re.V.setInt32(4,this.hi,!0),re.V.getBigUint64(0,!0)}};Te.ZERO=new Te(0,0);var q=class e extends si{static from(t){if(re)switch(typeof t){case"string":if(t=="0")return this.ZERO;if(t=="")throw new Error("string is no integer");t=re.C(t);case"number":if(t===0)return this.ZERO;t=re.C(t);case"bigint":if(!t)return this.ZERO;if(t<re.MIN)throw new Error("signed long too small");if(t>re.MAX)throw new Error("signed long too large");return re.V.setBigInt64(0,t,!0),new e(re.V.getInt32(0,!0),re.V.getInt32(4,!0))}else switch(typeof t){case"string":if(t=="0")return this.ZERO;if(t=t.trim(),!dl.test(t))throw new Error("string is no integer");let[n,r,s]=ia(t);if(n){if(s>ni||s==ni&&r!=0)throw new Error("signed long too small")}else if(s>=ni)throw new Error("signed long too large");let i=new e(r,s);return n?i.negate():i;case"number":if(t==0)return this.ZERO;if(!Number.isSafeInteger(t))throw new Error("number is no integer");return t>0?new e(t,t/ri):new e(-t,-t/ri).negate()}throw new Error("unknown value "+typeof t)}isNegative(){return(this.hi&ni)!==0}negate(){let t=~this.hi,n=this.lo;return n?n=~n+1:t+=1,new e(n,t)}toString(){if(re)return this.toBigInt().toString();if(this.isNegative()){let t=this.negate();return"-"+ti(t.lo,t.hi)}return ti(this.lo,this.hi)}toBigInt(){return fl(re),re.V.setInt32(0,this.lo,!0),re.V.setInt32(4,this.hi,!0),re.V.getBigInt64(0,!0)}};q.ZERO=new q(0,0);var pl={readUnknownField:!0,readerFactory:e=>new aa(e)};function ml(e){return e?Object.assign(Object.assign({},pl),e):pl}var aa=class{constructor(t,n){this.varint64=ul,this.uint32=ll,this.buf=t,this.len=t.length,this.pos=0,this.view=new DataView(t.buffer,t.byteOffset,t.byteLength),this.textDecoder=n??new TextDecoder("utf-8",{fatal:!0,ignoreBOM:!0})}tag(){let t=this.uint32(),n=t>>>3,r=t&7;if(n<=0||r<0||r>5)throw new Error("illegal tag: field no "+n+" wire type "+r);return[n,r]}skip(t){let n=this.pos;switch(t){case fe.Varint:for(;this.buf[this.pos++]&128;);break;case fe.Bit64:this.pos+=4;case fe.Bit32:this.pos+=4;break;case fe.LengthDelimited:let r=this.uint32();this.pos+=r;break;case fe.StartGroup:let s;for(;(s=this.tag()[1])!==fe.EndGroup;)this.skip(s);break;default:throw new Error("cant skip wire type "+t)}return this.assertBounds(),this.buf.subarray(n,this.pos)}assertBounds(){if(this.pos>this.len)throw new RangeError("premature EOF")}int32(){return this.uint32()|0}sint32(){let t=this.uint32();return t>>>1^-(t&1)}int64(){return new q(...this.varint64())}uint64(){return new Te(...this.varint64())}sint64(){let[t,n]=this.varint64(),r=-(t&1);return t=(t>>>1|(n&1)<<31)^r,n=n>>>1^r,new q(t,n)}bool(){let[t,n]=this.varint64();return t!==0||n!==0}fixed32(){return this.view.getUint32((this.pos+=4)-4,!0)}sfixed32(){return this.view.getInt32((this.pos+=4)-4,!0)}fixed64(){return new Te(this.sfixed32(),this.sfixed32())}sfixed64(){return new q(this.sfixed32(),this.sfixed32())}float(){return this.view.getFloat32((this.pos+=4)-4,!0)}double(){return this.view.getFloat64((this.pos+=8)-8,!0)}bytes(){let t=this.uint32(),n=this.pos;return this.pos+=t,this.assertBounds(),this.buf.subarray(n,n+t)}string(){return this.textDecoder.decode(this.bytes())}};function J(e,t){if(!e)throw new Error(t)}var Oh=34028234663852886e22,Ah=-34028234663852886e22,Nh=4294967295,Ch=2147483647,_h=-2147483648;function dn(e){if(typeof e!="number")throw new Error("invalid int 32: "+typeof e);if(!Number.isInteger(e)||e>Ch||e<_h)throw new Error("invalid int 32: "+e)}function In(e){if(typeof e!="number")throw new Error("invalid uint 32: "+typeof e);if(!Number.isInteger(e)||e>Nh||e<0)throw new Error("invalid uint 32: "+e)}function ar(e){if(typeof e!="number")throw new Error("invalid float 32: "+typeof e);if(Number.isFinite(e)&&(e>Oh||e<Ah))throw new Error("invalid float 32: "+e)}var hl={writeUnknownFields:!0,writerFactory:()=>new ca};function yl(e){return e?Object.assign(Object.assign({},hl),e):hl}var ca=class{constructor(t){this.stack=[],this.textEncoder=t??new TextEncoder,this.chunks=[],this.buf=[]}finish(){this.chunks.push(new Uint8Array(this.buf));let t=0;for(let s=0;s<this.chunks.length;s++)t+=this.chunks[s].length;let n=new Uint8Array(t),r=0;for(let s=0;s<this.chunks.length;s++)n.set(this.chunks[s],r),r+=this.chunks[s].length;return this.chunks=[],n}fork(){return this.stack.push({chunks:this.chunks,buf:this.buf}),this.chunks=[],this.buf=[],this}join(){let t=this.finish(),n=this.stack.pop();if(!n)throw new Error("invalid state, fork stack empty");return this.chunks=n.chunks,this.buf=n.buf,this.uint32(t.byteLength),this.raw(t)}tag(t,n){return this.uint32((t<<3|n)>>>0)}raw(t){return this.buf.length&&(this.chunks.push(new Uint8Array(this.buf)),this.buf=[]),this.chunks.push(t),this}uint32(t){for(In(t);t>127;)this.buf.push(t&127|128),t=t>>>7;return this.buf.push(t),this}int32(t){return dn(t),oa(t,this.buf),this}bool(t){return this.buf.push(t?1:0),this}bytes(t){return this.uint32(t.byteLength),this.raw(t)}string(t){let n=this.textEncoder.encode(t);return this.uint32(n.byteLength),this.raw(n)}float(t){ar(t);let n=new Uint8Array(4);return new DataView(n.buffer).setFloat32(0,t,!0),this.raw(n)}double(t){let n=new Uint8Array(8);return new DataView(n.buffer).setFloat64(0,t,!0),this.raw(n)}fixed32(t){In(t);let n=new Uint8Array(4);return new DataView(n.buffer).setUint32(0,t,!0),this.raw(n)}sfixed32(t){dn(t);let n=new Uint8Array(4);return new DataView(n.buffer).setInt32(0,t,!0),this.raw(n)}sint32(t){return dn(t),t=(t<<1^t>>31)>>>0,oa(t,this.buf),this}sfixed64(t){let n=new Uint8Array(8),r=new DataView(n.buffer),s=q.from(t);return r.setInt32(0,s.lo,!0),r.setInt32(4,s.hi,!0),this.raw(n)}fixed64(t){let n=new Uint8Array(8),r=new DataView(n.buffer),s=Te.from(t);return r.setInt32(0,s.lo,!0),r.setInt32(4,s.hi,!0),this.raw(n)}int64(t){let n=q.from(t);return ei(n.lo,n.hi,this.buf),this}sint64(t){let n=q.from(t),r=n.hi>>31,s=n.lo<<1^r,i=(n.hi<<1|n.lo>>>31)^r;return ei(s,i,this.buf),this}uint64(t){let n=Te.from(t);return ei(n.lo,n.hi,this.buf),this}};var gl={emitDefaultValues:!1,enumAsInteger:!1,useProtoFieldName:!1,prettySpaces:0},bl={ignoreUnknownFields:!1};function Tl(e){return e?Object.assign(Object.assign({},bl),e):bl}function vl(e){return e?Object.assign(Object.assign({},gl),e):gl}var ii=Symbol.for("protobuf-ts/message-type");function ua(e){let t=!1,n=[];for(let r=0;r<e.length;r++){let s=e.charAt(r);s=="_"?t=!0:/\d/.test(s)?(n.push(s),t=!0):t?(n.push(s.toUpperCase()),t=!1):r==0?n.push(s.toLowerCase()):n.push(s)}return n.join("")}var b;(function(e){e[e.DOUBLE=1]="DOUBLE",e[e.FLOAT=2]="FLOAT",e[e.INT64=3]="INT64",e[e.UINT64=4]="UINT64",e[e.INT32=5]="INT32",e[e.FIXED64=6]="FIXED64",e[e.FIXED32=7]="FIXED32",e[e.BOOL=8]="BOOL",e[e.STRING=9]="STRING",e[e.BYTES=12]="BYTES",e[e.UINT32=13]="UINT32",e[e.SFIXED32=15]="SFIXED32",e[e.SFIXED64=16]="SFIXED64",e[e.SINT32=17]="SINT32",e[e.SINT64=18]="SINT64"})(b||(b={}));var ze;(function(e){e[e.BIGINT=0]="BIGINT",e[e.STRING=1]="STRING",e[e.NUMBER=2]="NUMBER"})(ze||(ze={}));var Ur;(function(e){e[e.NO=0]="NO",e[e.PACKED=1]="PACKED",e[e.UNPACKED=2]="UNPACKED"})(Ur||(Ur={}));function El(e){var t,n,r,s;return e.localName=(t=e.localName)!==null&&t!==void 0?t:ua(e.name),e.jsonName=(n=e.jsonName)!==null&&n!==void 0?n:ua(e.name),e.repeat=(r=e.repeat)!==null&&r!==void 0?r:Ur.NO,e.opt=(s=e.opt)!==null&&s!==void 0?s:e.repeat||e.oneof?!1:e.kind=="message",e}function wl(e){if(typeof e!="object"||e===null||!e.hasOwnProperty("oneofKind"))return!1;switch(typeof e.oneofKind){case"string":return e[e.oneofKind]===void 0?!1:Object.keys(e).length==2;case"undefined":return Object.keys(e).length==1;default:return!1}}var oi=class{constructor(t){var n;this.fields=(n=t.fields)!==null&&n!==void 0?n:[]}prepare(){if(this.data)return;let t=[],n=[],r=[];for(let s of this.fields)if(s.oneof)r.includes(s.oneof)||(r.push(s.oneof),t.push(s.oneof),n.push(s.oneof));else switch(n.push(s.localName),s.kind){case"scalar":case"enum":(!s.opt||s.repeat)&&t.push(s.localName);break;case"message":s.repeat&&t.push(s.localName);break;case"map":t.push(s.localName);break}this.data={req:t,known:n,oneofs:Object.values(r)}}is(t,n,r=!1){if(n<0)return!0;if(t==null||typeof t!="object")return!1;this.prepare();let s=Object.keys(t),i=this.data;if(s.length<i.req.length||i.req.some(o=>!s.includes(o))||!r&&s.some(o=>!i.known.includes(o)))return!1;if(n<1)return!0;for(let o of i.oneofs){let a=t[o];if(!wl(a))return!1;if(a.oneofKind===void 0)continue;let c=this.fields.find(l=>l.localName===a.oneofKind);if(!c||!this.field(a[a.oneofKind],c,r,n))return!1}for(let o of this.fields)if(o.oneof===void 0&&!this.field(t[o.localName],o,r,n))return!1;return!0}field(t,n,r,s){let i=n.repeat;switch(n.kind){case"scalar":return t===void 0?n.opt:i?this.scalars(t,n.T,s,n.L):this.scalar(t,n.T,n.L);case"enum":return t===void 0?n.opt:i?this.scalars(t,b.INT32,s):this.scalar(t,b.INT32);case"message":return t===void 0?!0:i?this.messages(t,n.T(),r,s):this.message(t,n.T(),r,s);case"map":if(typeof t!="object"||t===null)return!1;if(s<2)return!0;if(!this.mapKeys(t,n.K,s))return!1;switch(n.V.kind){case"scalar":return this.scalars(Object.values(t),n.V.T,s,n.V.L);case"enum":return this.scalars(Object.values(t),b.INT32,s);case"message":return this.messages(Object.values(t),n.V.T(),r,s)}break}return!0}message(t,n,r,s){return r?n.isAssignable(t,s):n.is(t,s)}messages(t,n,r,s){if(!Array.isArray(t))return!1;if(s<2)return!0;if(r){for(let i=0;i<t.length&&i<s;i++)if(!n.isAssignable(t[i],s-1))return!1}else for(let i=0;i<t.length&&i<s;i++)if(!n.is(t[i],s-1))return!1;return!0}scalar(t,n,r){let s=typeof t;switch(n){case b.UINT64:case b.FIXED64:case b.INT64:case b.SFIXED64:case b.SINT64:switch(r){case ze.BIGINT:return s=="bigint";case ze.NUMBER:return s=="number"&&!isNaN(t);default:return s=="string"}case b.BOOL:return s=="boolean";case b.STRING:return s=="string";case b.BYTES:return t instanceof Uint8Array;case b.DOUBLE:case b.FLOAT:return s=="number"&&!isNaN(t);default:return s=="number"&&Number.isInteger(t)}}scalars(t,n,r,s){if(!Array.isArray(t))return!1;if(r<2)return!0;if(Array.isArray(t)){for(let i=0;i<t.length&&i<r;i++)if(!this.scalar(t[i],n,s))return!1}return!0}mapKeys(t,n,r){let s=Object.keys(t);switch(n){case b.INT32:case b.FIXED32:case b.SFIXED32:case b.SINT32:case b.UINT32:return this.scalars(s.slice(0,r).map(i=>parseInt(i)),n,r);case b.BOOL:return this.scalars(s.slice(0,r).map(i=>i=="true"?!0:i=="false"?!1:i),n,r);default:return this.scalars(s,n,r,ze.STRING)}}};function Xe(e,t){switch(t){case ze.BIGINT:return e.toBigInt();case ze.NUMBER:return e.toNumber();default:return e.toString()}}var ai=class{constructor(t){this.info=t}prepare(){var t;if(this.fMap===void 0){this.fMap={};let n=(t=this.info.fields)!==null&&t!==void 0?t:[];for(let r of n)this.fMap[r.name]=r,this.fMap[r.jsonName]=r,this.fMap[r.localName]=r}}assert(t,n,r){if(!t){let s=et(r);throw(s=="number"||s=="boolean")&&(s=r.toString()),new Error(`Cannot parse JSON ${s} for ${this.info.typeName}#${n}`)}}read(t,n,r){this.prepare();let s=[];for(let[i,o]of Object.entries(t)){let a=this.fMap[i];if(!a){if(!r.ignoreUnknownFields)throw new Error(`Found unknown field while reading ${this.info.typeName} from JSON format. JSON key: ${i}`);continue}let c=a.localName,l;if(a.oneof){if(o===null&&(a.kind!=="enum"||a.T()[0]!=="google.protobuf.NullValue"))continue;if(s.includes(a.oneof))throw new Error(`Multiple members of the oneof group "${a.oneof}" of ${this.info.typeName} are present in JSON.`);s.push(a.oneof),l=n[a.oneof]={oneofKind:c}}else l=n;if(a.kind=="map"){if(o===null)continue;this.assert(kn(o),a.name,o);let f=l[c];for(let[m,h]of Object.entries(o)){this.assert(h!==null,a.name+" map value",null);let g;switch(a.V.kind){case"message":g=a.V.T().internalJsonRead(h,r);break;case"enum":if(g=this.enum(a.V.T(),h,a.name,r.ignoreUnknownFields),g===!1)continue;break;case"scalar":g=this.scalar(h,a.V.T,a.V.L,a.name);break}this.assert(g!==void 0,a.name+" map value",h);let S=m;a.K==b.BOOL&&(S=S=="true"?!0:S=="false"?!1:S),S=this.scalar(S,a.K,ze.STRING,a.name).toString(),f[S]=g}}else if(a.repeat){if(o===null)continue;this.assert(Array.isArray(o),a.name,o);let f=l[c];for(let m of o){this.assert(m!==null,a.name,null);let h;switch(a.kind){case"message":h=a.T().internalJsonRead(m,r);break;case"enum":if(h=this.enum(a.T(),m,a.name,r.ignoreUnknownFields),h===!1)continue;break;case"scalar":h=this.scalar(m,a.T,a.L,a.name);break}this.assert(h!==void 0,a.name,o),f.push(h)}}else switch(a.kind){case"message":if(o===null&&a.T().typeName!="google.protobuf.Value"){this.assert(a.oneof===void 0,a.name+" (oneof member)",null);continue}l[c]=a.T().internalJsonRead(o,r,l[c]);break;case"enum":if(o===null)continue;let f=this.enum(a.T(),o,a.name,r.ignoreUnknownFields);if(f===!1)continue;l[c]=f;break;case"scalar":if(o===null)continue;l[c]=this.scalar(o,a.T,a.L,a.name);break}}}enum(t,n,r,s){if(t[0]=="google.protobuf.NullValue"&&J(n===null||n==="NULL_VALUE",`Unable to parse field ${this.info.typeName}#${r}, enum ${t[0]} only accepts null.`),n===null)return 0;switch(typeof n){case"number":return J(Number.isInteger(n),`Unable to parse field ${this.info.typeName}#${r}, enum can only be integral number, got ${n}.`),n;case"string":let i=n;t[2]&&n.substring(0,t[2].length)===t[2]&&(i=n.substring(t[2].length));let o=t[1][i];return typeof o>"u"&&s?!1:(J(typeof o=="number",`Unable to parse field ${this.info.typeName}#${r}, enum ${t[0]} has no value for "${n}".`),o)}J(!1,`Unable to parse field ${this.info.typeName}#${r}, cannot parse enum value from ${typeof n}".`)}scalar(t,n,r,s){let i;try{switch(n){case b.DOUBLE:case b.FLOAT:if(t===null)return 0;if(t==="NaN")return Number.NaN;if(t==="Infinity")return Number.POSITIVE_INFINITY;if(t==="-Infinity")return Number.NEGATIVE_INFINITY;if(t===""){i="empty string";break}if(typeof t=="string"&&t.trim().length!==t.length){i="extra whitespace";break}if(typeof t!="string"&&typeof t!="number")break;let o=Number(t);if(Number.isNaN(o)){i="not a number";break}if(!Number.isFinite(o)){i="too large or small";break}return n==b.FLOAT&&ar(o),o;case b.INT32:case b.FIXED32:case b.SFIXED32:case b.SINT32:case b.UINT32:if(t===null)return 0;let a;if(typeof t=="number"?a=t:t===""?i="empty string":typeof t=="string"&&(t.trim().length!==t.length?i="extra whitespace":a=Number(t)),a===void 0)break;return n==b.UINT32?In(a):dn(a),a;case b.INT64:case b.SFIXED64:case b.SINT64:if(t===null)return Xe(q.ZERO,r);if(typeof t!="number"&&typeof t!="string")break;return Xe(q.from(t),r);case b.FIXED64:case b.UINT64:if(t===null)return Xe(Te.ZERO,r);if(typeof t!="number"&&typeof t!="string")break;return Xe(Te.from(t),r);case b.BOOL:if(t===null)return!1;if(typeof t!="boolean")break;return t;case b.STRING:if(t===null)return"";if(typeof t!="string"){i="extra whitespace";break}try{encodeURIComponent(t)}catch(c){c="invalid UTF8";break}return t;case b.BYTES:if(t===null||t==="")return new Uint8Array(0);if(typeof t!="string")break;return al(t)}}catch(o){i=o.message}this.assert(!1,s+(i?" - "+i:""),t)}};var ci=class{constructor(t){var n;this.fields=(n=t.fields)!==null&&n!==void 0?n:[]}write(t,n){let r={},s=t;for(let i of this.fields){if(!i.oneof){let l=this.field(i,s[i.localName],n);l!==void 0&&(r[n.useProtoFieldName?i.name:i.jsonName]=l);continue}let o=s[i.oneof];if(o.oneofKind!==i.localName)continue;let a=i.kind=="scalar"||i.kind=="enum"?Object.assign(Object.assign({},n),{emitDefaultValues:!0}):n,c=this.field(i,o[i.localName],a);J(c!==void 0),r[n.useProtoFieldName?i.name:i.jsonName]=c}return r}field(t,n,r){let s;if(t.kind=="map"){J(typeof n=="object"&&n!==null);let i={};switch(t.V.kind){case"scalar":for(let[c,l]of Object.entries(n)){let f=this.scalar(t.V.T,l,t.name,!1,!0);J(f!==void 0),i[c.toString()]=f}break;case"message":let o=t.V.T();for(let[c,l]of Object.entries(n)){let f=this.message(o,l,t.name,r);J(f!==void 0),i[c.toString()]=f}break;case"enum":let a=t.V.T();for(let[c,l]of Object.entries(n)){J(l===void 0||typeof l=="number");let f=this.enum(a,l,t.name,!1,!0,r.enumAsInteger);J(f!==void 0),i[c.toString()]=f}break}(r.emitDefaultValues||Object.keys(i).length>0)&&(s=i)}else if(t.repeat){J(Array.isArray(n));let i=[];switch(t.kind){case"scalar":for(let c=0;c<n.length;c++){let l=this.scalar(t.T,n[c],t.name,t.opt,!0);J(l!==void 0),i.push(l)}break;case"enum":let o=t.T();for(let c=0;c<n.length;c++){J(n[c]===void 0||typeof n[c]=="number");let l=this.enum(o,n[c],t.name,t.opt,!0,r.enumAsInteger);J(l!==void 0),i.push(l)}break;case"message":let a=t.T();for(let c=0;c<n.length;c++){let l=this.message(a,n[c],t.name,r);J(l!==void 0),i.push(l)}break}(r.emitDefaultValues||i.length>0||r.emitDefaultValues)&&(s=i)}else switch(t.kind){case"scalar":s=this.scalar(t.T,n,t.name,t.opt,r.emitDefaultValues);break;case"enum":s=this.enum(t.T(),n,t.name,t.opt,r.emitDefaultValues,r.enumAsInteger);break;case"message":s=this.message(t.T(),n,t.name,r);break}return s}enum(t,n,r,s,i,o){if(t[0]=="google.protobuf.NullValue")return!i&&!s?void 0:null;if(n===void 0){J(s);return}if(!(n===0&&!i&&!s))return J(typeof n=="number"),J(Number.isInteger(n)),o||!t[1].hasOwnProperty(n)?n:t[2]?t[2]+t[1][n]:t[1][n]}message(t,n,r,s){return n===void 0?s.emitDefaultValues?null:void 0:t.internalJsonWrite(n,s)}scalar(t,n,r,s,i){if(n===void 0){J(s);return}let o=i||s;switch(t){case b.INT32:case b.SFIXED32:case b.SINT32:return n===0?o?0:void 0:(dn(n),n);case b.FIXED32:case b.UINT32:return n===0?o?0:void 0:(In(n),n);case b.FLOAT:ar(n);case b.DOUBLE:return n===0?o?0:void 0:(J(typeof n=="number"),Number.isNaN(n)?"NaN":n===Number.POSITIVE_INFINITY?"Infinity":n===Number.NEGATIVE_INFINITY?"-Infinity":n);case b.STRING:return n===""?o?"":void 0:(J(typeof n=="string"),n);case b.BOOL:return n===!1?o?!1:void 0:(J(typeof n=="boolean"),n);case b.UINT64:case b.FIXED64:J(typeof n=="number"||typeof n=="string"||typeof n=="bigint");let a=Te.from(n);return a.isZero()&&!o?void 0:a.toString();case b.INT64:case b.SFIXED64:case b.SINT64:J(typeof n=="number"||typeof n=="string"||typeof n=="bigint");let c=q.from(n);return c.isZero()&&!o?void 0:c.toString();case b.BYTES:return J(n instanceof Uint8Array),n.byteLength?cl(n):o?"":void 0}}};function Lr(e,t=ze.STRING){switch(e){case b.BOOL:return!1;case b.UINT64:case b.FIXED64:return Xe(Te.ZERO,t);case b.INT64:case b.SFIXED64:case b.SINT64:return Xe(q.ZERO,t);case b.DOUBLE:case b.FLOAT:return 0;case b.BYTES:return new Uint8Array(0);case b.STRING:return"";default:return 0}}var ui=class{constructor(t){this.info=t}prepare(){var t;if(!this.fieldNoToField){let n=(t=this.info.fields)!==null&&t!==void 0?t:[];this.fieldNoToField=new Map(n.map(r=>[r.no,r]))}}read(t,n,r,s){this.prepare();let i=s===void 0?t.len:t.pos+s;for(;t.pos<i;){let[o,a]=t.tag(),c=this.fieldNoToField.get(o);if(!c){let h=r.readUnknownField;if(h=="throw")throw new Error(`Unknown field ${o} (wire type ${a}) for ${this.info.typeName}`);let g=t.skip(a);h!==!1&&(h===!0?or.onRead:h)(this.info.typeName,n,o,a,g);continue}let l=n,f=c.repeat,m=c.localName;switch(c.oneof&&(l=l[c.oneof],l.oneofKind!==m&&(l=n[c.oneof]={oneofKind:m})),c.kind){case"scalar":case"enum":let h=c.kind=="enum"?b.INT32:c.T,g=c.kind=="scalar"?c.L:void 0;if(f){let I=l[m];if(a==fe.LengthDelimited&&h!=b.STRING&&h!=b.BYTES){let A=t.uint32()+t.pos;for(;t.pos<A;)I.push(this.scalar(t,h,g))}else I.push(this.scalar(t,h,g))}else l[m]=this.scalar(t,h,g);break;case"message":if(f){let I=l[m],A=c.T().internalBinaryRead(t,t.uint32(),r);I.push(A)}else l[m]=c.T().internalBinaryRead(t,t.uint32(),r,l[m]);break;case"map":let[S,O]=this.mapEntry(c,t,r);l[m][S]=O;break}}}mapEntry(t,n,r){let s=n.uint32(),i=n.pos+s,o,a;for(;n.pos<i;){let[c,l]=n.tag();switch(c){case 1:t.K==b.BOOL?o=n.bool().toString():o=this.scalar(n,t.K,ze.STRING);break;case 2:switch(t.V.kind){case"scalar":a=this.scalar(n,t.V.T,t.V.L);break;case"enum":a=n.int32();break;case"message":a=t.V.T().internalBinaryRead(n,n.uint32(),r);break}break;default:throw new Error(`Unknown field ${c} (wire type ${l}) in map entry for ${this.info.typeName}#${t.name}`)}}if(o===void 0){let c=Lr(t.K);o=t.K==b.BOOL?c.toString():c}if(a===void 0)switch(t.V.kind){case"scalar":a=Lr(t.V.T,t.V.L);break;case"enum":a=0;break;case"message":a=t.V.T().create();break}return[o,a]}scalar(t,n,r){switch(n){case b.INT32:return t.int32();case b.STRING:return t.string();case b.BOOL:return t.bool();case b.DOUBLE:return t.double();case b.FLOAT:return t.float();case b.INT64:return Xe(t.int64(),r);case b.UINT64:return Xe(t.uint64(),r);case b.FIXED64:return Xe(t.fixed64(),r);case b.FIXED32:return t.fixed32();case b.BYTES:return t.bytes();case b.UINT32:return t.uint32();case b.SFIXED32:return t.sfixed32();case b.SFIXED64:return Xe(t.sfixed64(),r);case b.SINT32:return t.sint32();case b.SINT64:return Xe(t.sint64(),r)}}};var li=class{constructor(t){this.info=t}prepare(){if(!this.fields){let t=this.info.fields?this.info.fields.concat():[];this.fields=t.sort((n,r)=>n.no-r.no)}}write(t,n,r){this.prepare();for(let i of this.fields){let o,a,c=i.repeat,l=i.localName;if(i.oneof){let f=t[i.oneof];if(f.oneofKind!==l)continue;o=f[l],a=!0}else o=t[l],a=!1;switch(i.kind){case"scalar":case"enum":let f=i.kind=="enum"?b.INT32:i.T;if(c)if(J(Array.isArray(o)),c==Ur.PACKED)this.packed(n,f,i.no,o);else for(let m of o)this.scalar(n,f,i.no,m,!0);else o===void 0?J(i.opt):this.scalar(n,f,i.no,o,a||i.opt);break;case"message":if(c){J(Array.isArray(o));for(let m of o)this.message(n,r,i.T(),i.no,m)}else this.message(n,r,i.T(),i.no,o);break;case"map":J(typeof o=="object"&&o!==null);for(let[m,h]of Object.entries(o))this.mapEntry(n,r,i,m,h);break}}let s=r.writeUnknownFields;s!==!1&&(s===!0?or.onWrite:s)(this.info.typeName,t,n)}mapEntry(t,n,r,s,i){t.tag(r.no,fe.LengthDelimited),t.fork();let o=s;switch(r.K){case b.INT32:case b.FIXED32:case b.UINT32:case b.SFIXED32:case b.SINT32:o=Number.parseInt(s);break;case b.BOOL:J(s=="true"||s=="false"),o=s=="true";break}switch(this.scalar(t,r.K,1,o,!0),r.V.kind){case"scalar":this.scalar(t,r.V.T,2,i,!0);break;case"enum":this.scalar(t,b.INT32,2,i,!0);break;case"message":this.message(t,n,r.V.T(),2,i);break}t.join()}message(t,n,r,s,i){i!==void 0&&(r.internalBinaryWrite(i,t.tag(s,fe.LengthDelimited).fork(),n),t.join())}scalar(t,n,r,s,i){let[o,a,c]=this.scalarInfo(n,s);(!c||i)&&(t.tag(r,o),t[a](s))}packed(t,n,r,s){if(!s.length)return;J(n!==b.BYTES&&n!==b.STRING),t.tag(r,fe.LengthDelimited),t.fork();let[,i]=this.scalarInfo(n);for(let o=0;o<s.length;o++)t[i](s[o]);t.join()}scalarInfo(t,n){let r=fe.Varint,s,i=n===void 0,o=n===0;switch(t){case b.INT32:s="int32";break;case b.STRING:o=i||!n.length,r=fe.LengthDelimited,s="string";break;case b.BOOL:o=n===!1,s="bool";break;case b.UINT32:s="uint32";break;case b.DOUBLE:r=fe.Bit64,s="double";break;case b.FLOAT:r=fe.Bit32,s="float";break;case b.INT64:o=i||q.from(n).isZero(),s="int64";break;case b.UINT64:o=i||Te.from(n).isZero(),s="uint64";break;case b.FIXED64:o=i||Te.from(n).isZero(),r=fe.Bit64,s="fixed64";break;case b.BYTES:o=i||!n.byteLength,r=fe.LengthDelimited,s="bytes";break;case b.FIXED32:r=fe.Bit32,s="fixed32";break;case b.SFIXED32:r=fe.Bit32,s="sfixed32";break;case b.SFIXED64:o=i||q.from(n).isZero(),r=fe.Bit64,s="sfixed64";break;case b.SINT32:s="sint32";break;case b.SINT64:o=i||q.from(n).isZero(),s="sint64";break}return[r,s,i||o]}};function Sl(e){let t=e.messagePrototype?Object.create(e.messagePrototype):Object.defineProperty({},ii,{value:e});for(let n of e.fields){let r=n.localName;if(!n.opt)if(n.oneof)t[n.oneof]={oneofKind:void 0};else if(n.repeat)t[r]=[];else switch(n.kind){case"scalar":t[r]=Lr(n.T,n.L);break;case"enum":t[r]=0;break;case"map":t[r]={};break}}return t}function fi(e,t,n){let r,s=n,i;for(let o of e.fields){let a=o.localName;if(o.oneof){let c=s[o.oneof];if(c?.oneofKind==null)continue;if(r=c[a],i=t[o.oneof],i.oneofKind=c.oneofKind,r==null){delete i[a];continue}}else if(r=s[a],i=t,r==null)continue;switch(o.repeat&&(i[a].length=r.length),o.kind){case"scalar":case"enum":if(o.repeat)for(let l=0;l<r.length;l++)i[a][l]=r[l];else i[a]=r;break;case"message":let c=o.T();if(o.repeat)for(let l=0;l<r.length;l++)i[a][l]=c.create(r[l]);else i[a]===void 0?i[a]=c.create(r):c.mergePartial(i[a],r);break;case"map":switch(o.V.kind){case"scalar":case"enum":Object.assign(i[a],r);break;case"message":let l=o.V.T();for(let f of Object.keys(r))i[a][f]=l.create(r[f]);break}break}}}function Ol(e,t,n){if(t===n)return!0;if(!t||!n)return!1;for(let r of e.fields){let s=r.localName,i=r.oneof?t[r.oneof][s]:t[s],o=r.oneof?n[r.oneof][s]:n[s];switch(r.kind){case"enum":case"scalar":let a=r.kind=="enum"?b.INT32:r.T;if(!(r.repeat?kl(a,i,o):Al(a,i,o)))return!1;break;case"map":if(!(r.V.kind=="message"?Il(r.V.T(),di(i),di(o)):kl(r.V.kind=="enum"?b.INT32:r.V.T,di(i),di(o))))return!1;break;case"message":let c=r.T();if(!(r.repeat?Il(c,i,o):c.equals(i,o)))return!1;break}}return!0}var di=Object.values;function Al(e,t,n){if(t===n)return!0;if(e!==b.BYTES)return!1;let r=t,s=n;if(r.length!==s.length)return!1;for(let i=0;i<r.length;i++)if(r[i]!=s[i])return!1;return!0}function kl(e,t,n){if(t.length!==n.length)return!1;for(let r=0;r<t.length;r++)if(!Al(e,t[r],n[r]))return!1;return!0}function Il(e,t,n){if(t.length!==n.length)return!1;for(let r=0;r<t.length;r++)if(!e.equals(t[r],n[r]))return!1;return!0}var Nl=Object.getOwnPropertyDescriptors(Object.getPrototypeOf({})),Rh=Nl[ii]={},E=class{constructor(t,n,r){this.defaultCheckDepth=16,this.typeName=t,this.fields=n.map(El),this.options=r??{},Rh.value=this,this.messagePrototype=Object.create(null,Nl),this.refTypeCheck=new oi(this),this.refJsonReader=new ai(this),this.refJsonWriter=new ci(this),this.refBinReader=new ui(this),this.refBinWriter=new li(this)}create(t){let n=Sl(this);return t!==void 0&&fi(this,n,t),n}clone(t){let n=this.create();return fi(this,n,t),n}equals(t,n){return Ol(this,t,n)}is(t,n=this.defaultCheckDepth){return this.refTypeCheck.is(t,n,!1)}isAssignable(t,n=this.defaultCheckDepth){return this.refTypeCheck.is(t,n,!0)}mergePartial(t,n){fi(this,t,n)}fromBinary(t,n){let r=ml(n);return this.internalBinaryRead(r.readerFactory(t),t.byteLength,r)}fromJson(t,n){return this.internalJsonRead(t,Tl(n))}fromJsonString(t,n){let r=JSON.parse(t);return this.fromJson(r,n)}toJson(t,n){return this.internalJsonWrite(t,vl(n))}toJsonString(t,n){var r;let s=this.toJson(t,n);return JSON.stringify(s,null,(r=n?.prettySpaces)!==null&&r!==void 0?r:0)}toBinary(t,n){let r=yl(n);return this.internalBinaryWrite(t,r.writerFactory(),r).finish()}internalJsonRead(t,n,r){if(t!==null&&typeof t=="object"&&!Array.isArray(t)){let s=r??this.create();return this.refJsonReader.read(t,s,n),s}throw new Error(`Unable to parse message ${this.typeName} from JSON ${et(t)}.`)}internalJsonWrite(t,n){return this.refJsonWriter.write(t,n)}internalBinaryWrite(t,n,r){return this.refBinWriter.write(t,n,r),n}internalBinaryRead(t,n,r,s){let i=s??this.create();return this.refBinReader.read(t,i,r,n),i}};var Dh=class extends E{constructor(){super("google.protobuf.Duration",[{no:1,name:"seconds",kind:"scalar",T:3,L:0},{no:2,name:"nanos",kind:"scalar",T:5}])}internalJsonWrite(e,t){let n=q.from(e.seconds).toNumber();if(n>315576e6||n<-315576e6)throw new Error("Duration value out of range.");let r=e.seconds.toString();if(n===0&&e.nanos<0&&(r="-"+r),e.nanos!==0){let s=Math.abs(e.nanos).toString();s="0".repeat(9-s.length)+s,s.substring(3)==="000000"?s=s.substring(0,3):s.substring(6)==="000"&&(s=s.substring(0,6)),r+="."+s}return r+"s"}internalJsonRead(e,t,n){if(typeof e!="string")throw new Error("Unable to parse Duration from JSON "+et(e)+". Expected string.");let r=e.match(/^(-?)([0-9]+)(?:\.([0-9]+))?s/);if(r===null)throw new Error("Unable to parse Duration from JSON string. Invalid format.");n||(n=this.create());let[,s,i,o]=r,a=q.from(s+i);if(a.toNumber()>315576e6||a.toNumber()<-315576e6)throw new Error("Unable to parse Duration from JSON string. Value out of range.");if(n.seconds=a.toBigInt(),typeof o=="string"){let c=s+o+"0".repeat(9-o.length);n.nanos=parseInt(c)}return n}},Cl=new Dh;var xh=class extends E{constructor(){super("sui.rpc.v2.JwkId",[{no:1,name:"iss",kind:"scalar",opt:!0,T:9},{no:2,name:"kid",kind:"scalar",opt:!0,T:9}])}},_l=new xh,jh=class extends E{constructor(){super("sui.rpc.v2.Jwk",[{no:1,name:"kty",kind:"scalar",opt:!0,T:9},{no:2,name:"e",kind:"scalar",opt:!0,T:9},{no:3,name:"n",kind:"scalar",opt:!0,T:9},{no:4,name:"alg",kind:"scalar",opt:!0,T:9}])}},Rl=new jh;var Bh=class extends E{constructor(){super("sui.rpc.v2.Bcs",[{no:1,name:"name",kind:"scalar",opt:!0,T:9},{no:2,name:"value",kind:"scalar",opt:!0,T:12}])}},On=new Bh;var tt=(function(e){return e[e.OWNER_KIND_UNKNOWN=0]="OWNER_KIND_UNKNOWN",e[e.ADDRESS=1]="ADDRESS",e[e.OBJECT=2]="OBJECT",e[e.SHARED=3]="SHARED",e[e.IMMUTABLE=4]="IMMUTABLE",e[e.CONSENSUS_ADDRESS=5]="CONSENSUS_ADDRESS",e})({}),Mh=class extends E{constructor(){super("sui.rpc.v2.Owner",[{no:1,name:"kind",kind:"enum",opt:!0,T:()=>["sui.rpc.v2.Owner.OwnerKind",tt]},{no:2,name:"address",kind:"scalar",opt:!0,T:9},{no:3,name:"version",kind:"scalar",opt:!0,T:4,L:0}])}},Vr=new Mh;var Dl=(function(e){return e[e.NULL_VALUE=0]="NULL_VALUE",e})({}),Ph=class extends E{constructor(){super("google.protobuf.Struct",[{no:1,name:"fields",kind:"map",K:9,V:{kind:"message",T:()=>ft}}])}internalJsonWrite(e,t){let n={};for(let[r,s]of Object.entries(e.fields))n[r]=ft.toJson(s);return n}internalJsonRead(e,t,n){if(!kn(e))throw new globalThis.Error("Unable to parse message "+this.typeName+" from JSON "+et(e)+".");n||(n=this.create());for(let[r,s]of globalThis.Object.entries(e))n.fields[r]=ft.fromJson(s);return n}},xl=new Ph,Uh=class extends E{constructor(){super("google.protobuf.Value",[{no:1,name:"null_value",kind:"enum",oneof:"kind",T:()=>["google.protobuf.NullValue",Dl]},{no:2,name:"number_value",kind:"scalar",oneof:"kind",T:1},{no:3,name:"string_value",kind:"scalar",oneof:"kind",T:9},{no:4,name:"bool_value",kind:"scalar",oneof:"kind",T:8},{no:5,name:"struct_value",kind:"message",oneof:"kind",T:()=>xl},{no:6,name:"list_value",kind:"message",oneof:"kind",T:()=>jl}])}internalJsonWrite(e,t){if(e.kind.oneofKind===void 0)throw new globalThis.Error;switch(e.kind.oneofKind){case void 0:throw new globalThis.Error;case"boolValue":return e.kind.boolValue;case"nullValue":return null;case"numberValue":let n=e.kind.numberValue;if(typeof n=="number"&&!Number.isFinite(n))throw new globalThis.Error;return n;case"stringValue":return e.kind.stringValue;case"listValue":let r=this.fields.find(i=>i.no===6);if(r?.kind!=="message")throw new globalThis.Error;return r.T().toJson(e.kind.listValue);case"structValue":let s=this.fields.find(i=>i.no===5);if(s?.kind!=="message")throw new globalThis.Error;return s.T().toJson(e.kind.structValue)}}internalJsonRead(e,t,n){switch(n||(n=this.create()),typeof e){case"number":n.kind={oneofKind:"numberValue",numberValue:e};break;case"string":n.kind={oneofKind:"stringValue",stringValue:e};break;case"boolean":n.kind={oneofKind:"boolValue",boolValue:e};break;case"object":e===null?n.kind={oneofKind:"nullValue",nullValue:Dl.NULL_VALUE}:globalThis.Array.isArray(e)?n.kind={oneofKind:"listValue",listValue:jl.fromJson(e)}:n.kind={oneofKind:"structValue",structValue:xl.fromJson(e)};break;default:throw new globalThis.Error("Unable to parse "+this.typeName+" from JSON "+et(e))}return n}},ft=new Uh,Lh=class extends E{constructor(){super("google.protobuf.ListValue",[{no:1,name:"values",kind:"message",repeat:2,T:()=>ft}])}internalJsonWrite(e,t){return e.values.map(n=>ft.toJson(n))}internalJsonRead(e,t,n){if(!globalThis.Array.isArray(e))throw new globalThis.Error("Unable to parse "+this.typeName+" from JSON "+et(e));n||(n=this.create());let r=e.map(s=>ft.fromJson(s));return n.values.push(...r),n}},jl=new Lh;var Vh=(function(e){return e[e.DATATYPE_KIND_UNKNOWN=0]="DATATYPE_KIND_UNKNOWN",e[e.STRUCT=1]="STRUCT",e[e.ENUM=2]="ENUM",e})({}),$h=(function(e){return e[e.TYPE_UNKNOWN=0]="TYPE_UNKNOWN",e[e.ADDRESS=1]="ADDRESS",e[e.BOOL=2]="BOOL",e[e.U8=3]="U8",e[e.U16=4]="U16",e[e.U32=5]="U32",e[e.U64=6]="U64",e[e.U128=7]="U128",e[e.U256=8]="U256",e[e.VECTOR=9]="VECTOR",e[e.DATATYPE=10]="DATATYPE",e[e.TYPE_PARAMETER=11]="TYPE_PARAMETER",e})({}),Fh=(function(e){return e[e.VISIBILITY_UNKNOWN=0]="VISIBILITY_UNKNOWN",e[e.PRIVATE=1]="PRIVATE",e[e.PUBLIC=2]="PUBLIC",e[e.FRIEND=3]="FRIEND",e})({}),Gh=(function(e){return e[e.REFERENCE_UNKNOWN=0]="REFERENCE_UNKNOWN",e[e.IMMUTABLE=1]="IMMUTABLE",e[e.MUTABLE=2]="MUTABLE",e})({}),Ml=(function(e){return e[e.ABILITY_UNKNOWN=0]="ABILITY_UNKNOWN",e[e.COPY=1]="COPY",e[e.DROP=2]="DROP",e[e.STORE=3]="STORE",e[e.KEY=4]="KEY",e})({}),zh=class extends E{constructor(){super("sui.rpc.v2.Package",[{no:1,name:"storage_id",kind:"scalar",opt:!0,T:9},{no:2,name:"original_id",kind:"scalar",opt:!0,T:9},{no:3,name:"version",kind:"scalar",opt:!0,T:4,L:0},{no:4,name:"modules",kind:"message",repeat:2,T:()=>Jh},{no:5,name:"type_origins",kind:"message",repeat:2,T:()=>sy},{no:6,name:"linkage",kind:"message",repeat:2,T:()=>oy}])}},Pl=new zh,Wh=class extends E{constructor(){super("sui.rpc.v2.Module",[{no:1,name:"name",kind:"scalar",opt:!0,T:9},{no:2,name:"contents",kind:"scalar",opt:!0,T:12},{no:3,name:"datatypes",kind:"message",repeat:2,T:()=>Hh},{no:4,name:"functions",kind:"message",repeat:2,T:()=>ty}])}},Jh=new Wh,qh=class extends E{constructor(){super("sui.rpc.v2.DatatypeDescriptor",[{no:1,name:"type_name",kind:"scalar",opt:!0,T:9},{no:2,name:"defining_id",kind:"scalar",opt:!0,T:9},{no:3,name:"module",kind:"scalar",opt:!0,T:9},{no:4,name:"name",kind:"scalar",opt:!0,T:9},{no:5,name:"abilities",kind:"enum",repeat:1,T:()=>["sui.rpc.v2.Ability",Ml]},{no:6,name:"type_parameters",kind:"message",repeat:2,T:()=>Ul},{no:7,name:"kind",kind:"enum",opt:!0,T:()=>["sui.rpc.v2.DatatypeDescriptor.DatatypeKind",Vh]},{no:8,name:"fields",kind:"message",repeat:2,T:()=>Ll},{no:9,name:"variants",kind:"message",repeat:2,T:()=>Qh}])}},Hh=new qh,Xh=class extends E{constructor(){super("sui.rpc.v2.TypeParameter",[{no:1,name:"constraints",kind:"enum",repeat:1,T:()=>["sui.rpc.v2.Ability",Ml]},{no:2,name:"is_phantom",kind:"scalar",opt:!0,T:8}])}},Ul=new Xh,Yh=class extends E{constructor(){super("sui.rpc.v2.FieldDescriptor",[{no:1,name:"name",kind:"scalar",opt:!0,T:9},{no:2,name:"position",kind:"scalar",opt:!0,T:13},{no:3,name:"type",kind:"message",T:()=>la}])}},Ll=new Yh,Zh=class extends E{constructor(){super("sui.rpc.v2.VariantDescriptor",[{no:1,name:"name",kind:"scalar",opt:!0,T:9},{no:2,name:"position",kind:"scalar",opt:!0,T:13},{no:3,name:"fields",kind:"message",repeat:2,T:()=>Ll}])}},Qh=new Zh,Kh=class extends E{constructor(){super("sui.rpc.v2.OpenSignatureBody",[{no:1,name:"type",kind:"enum",opt:!0,T:()=>["sui.rpc.v2.OpenSignatureBody.Type",$h]},{no:2,name:"type_name",kind:"scalar",opt:!0,T:9},{no:3,name:"type_parameter_instantiation",kind:"message",repeat:2,T:()=>la},{no:4,name:"type_parameter",kind:"scalar",opt:!0,T:13}])}},la=new Kh,ey=class extends E{constructor(){super("sui.rpc.v2.FunctionDescriptor",[{no:1,name:"name",kind:"scalar",opt:!0,T:9},{no:5,name:"visibility",kind:"enum",opt:!0,T:()=>["sui.rpc.v2.FunctionDescriptor.Visibility",Fh]},{no:6,name:"is_entry",kind:"scalar",opt:!0,T:8},{no:7,name:"type_parameters",kind:"message",repeat:2,T:()=>Ul},{no:8,name:"parameters",kind:"message",repeat:2,T:()=>Bl},{no:9,name:"returns",kind:"message",repeat:2,T:()=>Bl}])}},ty=new ey,ny=class extends E{constructor(){super("sui.rpc.v2.OpenSignature",[{no:1,name:"reference",kind:"enum",opt:!0,T:()=>["sui.rpc.v2.OpenSignature.Reference",Gh]},{no:2,name:"body",kind:"message",T:()=>la}])}},Bl=new ny,ry=class extends E{constructor(){super("sui.rpc.v2.TypeOrigin",[{no:1,name:"module_name",kind:"scalar",opt:!0,T:9},{no:2,name:"datatype_name",kind:"scalar",opt:!0,T:9},{no:3,name:"package_id",kind:"scalar",opt:!0,T:9}])}},sy=new ry,iy=class extends E{constructor(){super("sui.rpc.v2.Linkage",[{no:1,name:"original_id",kind:"scalar",opt:!0,T:9},{no:2,name:"upgraded_id",kind:"scalar",opt:!0,T:9},{no:3,name:"upgraded_version",kind:"scalar",opt:!0,T:4,L:0}])}},oy=new iy;var ay=class extends E{constructor(){super("sui.rpc.v2.Object",[{no:1,name:"bcs",kind:"message",T:()=>On},{no:2,name:"object_id",kind:"scalar",opt:!0,T:9},{no:3,name:"version",kind:"scalar",opt:!0,T:4,L:0},{no:4,name:"digest",kind:"scalar",opt:!0,T:9},{no:5,name:"owner",kind:"message",T:()=>Vr},{no:6,name:"object_type",kind:"scalar",opt:!0,T:9},{no:7,name:"has_public_transfer",kind:"scalar",opt:!0,T:8},{no:8,name:"contents",kind:"message",T:()=>On},{no:9,name:"package",kind:"message",T:()=>Pl},{no:10,name:"previous_transaction",kind:"scalar",opt:!0,T:9},{no:11,name:"storage_rebate",kind:"scalar",opt:!0,T:4,L:0},{no:100,name:"json",kind:"message",T:()=>ft},{no:101,name:"balance",kind:"scalar",opt:!0,T:4,L:0},{no:102,name:"display",kind:"message",T:()=>ly}])}},fa=new ay,cy=class extends E{constructor(){super("sui.rpc.v2.ObjectSet",[{no:1,name:"objects",kind:"message",repeat:2,T:()=>fa}])}},sO=new cy,uy=class extends E{constructor(){super("sui.rpc.v2.Display",[{no:1,name:"output",kind:"message",T:()=>ft},{no:2,name:"errors",kind:"message",T:()=>ft}])}},ly=new uy;var qt=(function(e){return e[e.ARGUMENT_KIND_UNKNOWN=0]="ARGUMENT_KIND_UNKNOWN",e[e.GAS=1]="GAS",e[e.INPUT=2]="INPUT",e[e.RESULT=3]="RESULT",e})({}),fy=class extends E{constructor(){super("sui.rpc.v2.Argument",[{no:1,name:"kind",kind:"enum",opt:!0,T:()=>["sui.rpc.v2.Argument.ArgumentKind",qt]},{no:2,name:"input",kind:"scalar",opt:!0,T:13},{no:3,name:"result",kind:"scalar",opt:!0,T:13},{no:4,name:"subresult",kind:"scalar",opt:!0,T:13}])}},Nt=new fy;var dt=(function(e){return e[e.INPUT_KIND_UNKNOWN=0]="INPUT_KIND_UNKNOWN",e[e.PURE=1]="PURE",e[e.IMMUTABLE_OR_OWNED=2]="IMMUTABLE_OR_OWNED",e[e.SHARED=3]="SHARED",e[e.RECEIVING=4]="RECEIVING",e[e.FUNDS_WITHDRAWAL=5]="FUNDS_WITHDRAWAL",e})({}),cr=(function(e){return e[e.MUTABILITY_UNKNOWN=0]="MUTABILITY_UNKNOWN",e[e.IMMUTABLE=1]="IMMUTABLE",e[e.MUTABLE=2]="MUTABLE",e[e.NON_EXCLUSIVE_WRITE=3]="NON_EXCLUSIVE_WRITE",e})({}),Ct=(function(e){return e[e.SOURCE_UNKNOWN=0]="SOURCE_UNKNOWN",e[e.SENDER=1]="SENDER",e[e.SPONSOR=2]="SPONSOR",e[e.SENDER_ALLOWANCE=3]="SENDER_ALLOWANCE",e[e.FROZEN_ADDRESS=4]="FROZEN_ADDRESS",e})({}),dy=class extends E{constructor(){super("sui.rpc.v2.Input",[{no:1,name:"kind",kind:"enum",opt:!0,T:()=>["sui.rpc.v2.Input.InputKind",dt]},{no:2,name:"pure",kind:"scalar",opt:!0,T:12},{no:3,name:"object_id",kind:"scalar",opt:!0,T:9},{no:4,name:"version",kind:"scalar",opt:!0,T:4,L:0},{no:5,name:"digest",kind:"scalar",opt:!0,T:9},{no:6,name:"mutable",kind:"scalar",opt:!0,T:8},{no:7,name:"mutability",kind:"enum",opt:!0,T:()=>["sui.rpc.v2.Input.Mutability",cr]},{no:8,name:"funds_withdrawal",kind:"message",T:()=>my},{no:1e3,name:"literal",kind:"message",T:()=>ft}])}},Vl=new dy,py=class extends E{constructor(){super("sui.rpc.v2.FundsWithdrawal",[{no:1,name:"amount",kind:"scalar",opt:!0,T:4,L:0},{no:2,name:"coin_type",kind:"scalar",opt:!0,T:9},{no:3,name:"source",kind:"enum",opt:!0,T:()=>["sui.rpc.v2.FundsWithdrawal.Source",Ct]},{no:4,name:"funder",kind:"scalar",opt:!0,T:9},{no:5,name:"allowance",kind:"scalar",opt:!0,T:9},{no:6,name:"seized_from",kind:"scalar",opt:!0,T:9},{no:7,name:"seize_auth",kind:"scalar",opt:!0,T:9}])}},my=new py;var hy=class extends E{constructor(){super("google.protobuf.Timestamp",[{no:1,name:"seconds",kind:"scalar",T:3,L:0},{no:2,name:"nanos",kind:"scalar",T:5}])}now(){let e=this.create(),t=Date.now();return e.seconds=q.from(Math.floor(t/1e3)).toBigInt(),e.nanos=t%1e3*1e6,e}toDate(e){return new Date(q.from(e.seconds).toNumber()*1e3+Math.ceil(e.nanos/1e6))}fromDate(e){let t=this.create(),n=e.getTime();return t.seconds=q.from(Math.floor(n/1e3)).toBigInt(),t.nanos=(n%1e3+(n<0&&n%1e3!==0?1e3:0))*1e6,t}internalJsonWrite(e,t){let n=q.from(e.seconds).toNumber()*1e3;if(n<Date.parse("0001-01-01T00:00:00Z")||n>Date.parse("9999-12-31T23:59:59Z"))throw new Error("Unable to encode Timestamp to JSON. Must be from 0001-01-01T00:00:00Z to 9999-12-31T23:59:59Z inclusive.");if(e.nanos<0)throw new Error("Unable to encode invalid Timestamp to JSON. Nanos must not be negative.");let r="Z";if(e.nanos>0){let s=(e.nanos+1e9).toString().substring(1);s.substring(3)==="000000"?r="."+s.substring(0,3)+"Z":s.substring(6)==="000"?r="."+s.substring(0,6)+"Z":r="."+s+"Z"}return new Date(n).toISOString().replace(".000Z",r)}internalJsonRead(e,t,n){if(typeof e!="string")throw new Error("Unable to parse Timestamp from JSON "+et(e)+".");let r=e.match(/^([0-9]{4})-([0-9]{2})-([0-9]{2})T([0-9]{2}):([0-9]{2}):([0-9]{2})(?:Z|\.([0-9]{3,9})Z|([+-][0-9][0-9]:[0-9][0-9]))$/);if(!r)throw new Error("Unable to parse Timestamp from JSON. Invalid format.");let s=Date.parse(r[1]+"-"+r[2]+"-"+r[3]+"T"+r[4]+":"+r[5]+":"+r[6]+(r[8]?r[8]:"Z"));if(Number.isNaN(s))throw new Error("Unable to parse Timestamp from JSON. Invalid value.");if(s<Date.parse("0001-01-01T00:00:00Z")||s>Date.parse("9999-12-31T23:59:59Z"))throw new globalThis.Error("Unable to parse Timestamp from JSON. Must be from 0001-01-01T00:00:00Z to 9999-12-31T23:59:59Z inclusive.");return n||(n=this.create()),n.seconds=q.from(s/1e3).toBigInt(),n.nanos=0,r[7]&&(n.nanos=parseInt("1"+r[7]+"0".repeat(9-r[7].length))-1e9),n}},$r=new hy;var yy=class extends E{constructor(){super("sui.rpc.v2.ObjectReference",[{no:1,name:"object_id",kind:"scalar",opt:!0,T:9},{no:2,name:"version",kind:"scalar",opt:!0,T:4,L:0},{no:3,name:"digest",kind:"scalar",opt:!0,T:9}])}},pi=new yy;var _t=(function(e){return e[e.TRANSACTION_EXPIRATION_KIND_UNKNOWN=0]="TRANSACTION_EXPIRATION_KIND_UNKNOWN",e[e.NONE=1]="NONE",e[e.EPOCH=2]="EPOCH",e[e.VALID_DURING=3]="VALID_DURING",e[e.VALIDITY=4]="VALIDITY",e})({}),je=(function(e){return e[e.KIND_UNKNOWN=0]="KIND_UNKNOWN",e[e.PROGRAMMABLE_TRANSACTION=1]="PROGRAMMABLE_TRANSACTION",e[e.CHANGE_EPOCH=2]="CHANGE_EPOCH",e[e.GENESIS=3]="GENESIS",e[e.CONSENSUS_COMMIT_PROLOGUE_V1=4]="CONSENSUS_COMMIT_PROLOGUE_V1",e[e.AUTHENTICATOR_STATE_UPDATE=5]="AUTHENTICATOR_STATE_UPDATE",e[e.END_OF_EPOCH=6]="END_OF_EPOCH",e[e.RANDOMNESS_STATE_UPDATE=7]="RANDOMNESS_STATE_UPDATE",e[e.CONSENSUS_COMMIT_PROLOGUE_V2=8]="CONSENSUS_COMMIT_PROLOGUE_V2",e[e.CONSENSUS_COMMIT_PROLOGUE_V3=9]="CONSENSUS_COMMIT_PROLOGUE_V3",e[e.CONSENSUS_COMMIT_PROLOGUE_V4=10]="CONSENSUS_COMMIT_PROLOGUE_V4",e[e.PROGRAMMABLE_SYSTEM_TRANSACTION=11]="PROGRAMMABLE_SYSTEM_TRANSACTION",e})({}),Be=(function(e){return e[e.KIND_UNKNOWN=0]="KIND_UNKNOWN",e[e.CHANGE_EPOCH=1]="CHANGE_EPOCH",e[e.AUTHENTICATOR_STATE_CREATE=2]="AUTHENTICATOR_STATE_CREATE",e[e.AUTHENTICATOR_STATE_EXPIRE=3]="AUTHENTICATOR_STATE_EXPIRE",e[e.RANDOMNESS_STATE_CREATE=4]="RANDOMNESS_STATE_CREATE",e[e.DENY_LIST_STATE_CREATE=5]="DENY_LIST_STATE_CREATE",e[e.BRIDGE_STATE_CREATE=6]="BRIDGE_STATE_CREATE",e[e.BRIDGE_COMMITTEE_INIT=7]="BRIDGE_COMMITTEE_INIT",e[e.STORE_EXECUTION_TIME_OBSERVATIONS=8]="STORE_EXECUTION_TIME_OBSERVATIONS",e[e.ACCUMULATOR_ROOT_CREATE=9]="ACCUMULATOR_ROOT_CREATE",e[e.COIN_REGISTRY_CREATE=10]="COIN_REGISTRY_CREATE",e[e.DISPLAY_REGISTRY_CREATE=11]="DISPLAY_REGISTRY_CREATE",e[e.ADDRESS_ALIAS_STATE_CREATE=12]="ADDRESS_ALIAS_STATE_CREATE",e[e.WRITE_ACCUMULATOR_STORAGE_COST=13]="WRITE_ACCUMULATOR_STORAGE_COST",e[e.FORWARDING_ADDRESS_REGISTRY_CREATE=14]="FORWARDING_ADDRESS_REGISTRY_CREATE",e[e.FREEZE_LIST_CREATE=15]="FREEZE_LIST_CREATE",e})({}),da=(function(e){return e[e.EXECUTION_TIME_OBSERVATION_KIND_UNKNOWN=0]="EXECUTION_TIME_OBSERVATION_KIND_UNKNOWN",e[e.MOVE_ENTRY_POINT=1]="MOVE_ENTRY_POINT",e[e.TRANSFER_OBJECTS=2]="TRANSFER_OBJECTS",e[e.SPLIT_COINS=3]="SPLIT_COINS",e[e.MERGE_COINS=4]="MERGE_COINS",e[e.PUBLISH=5]="PUBLISH",e[e.MAKE_MOVE_VECTOR=6]="MAKE_MOVE_VECTOR",e[e.UPGRADE=7]="UPGRADE",e})({}),gy=class extends E{constructor(){super("sui.rpc.v2.Transaction",[{no:1,name:"bcs",kind:"message",T:()=>On},{no:2,name:"digest",kind:"scalar",opt:!0,T:9},{no:3,name:"version",kind:"scalar",opt:!0,T:5},{no:4,name:"kind",kind:"message",T:()=>Iy},{no:5,name:"sender",kind:"scalar",opt:!0,T:9},{no:6,name:"gas_payment",kind:"message",T:()=>Ty},{no:7,name:"expiration",kind:"message",T:()=>Ey}])}},ur=new gy,by=class extends E{constructor(){super("sui.rpc.v2.GasPayment",[{no:1,name:"objects",kind:"message",repeat:2,T:()=>pi},{no:2,name:"owner",kind:"scalar",opt:!0,T:9},{no:3,name:"price",kind:"scalar",opt:!0,T:4,L:0},{no:4,name:"budget",kind:"scalar",opt:!0,T:4,L:0}])}},Ty=new by,vy=class extends E{constructor(){super("sui.rpc.v2.TransactionExpiration",[{no:1,name:"kind",kind:"enum",opt:!0,T:()=>["sui.rpc.v2.TransactionExpiration.TransactionExpirationKind",_t]},{no:2,name:"epoch",kind:"scalar",opt:!0,T:4,L:0},{no:3,name:"min_epoch",kind:"scalar",opt:!0,T:4,L:0},{no:4,name:"min_timestamp",kind:"message",T:()=>$r},{no:5,name:"max_timestamp",kind:"message",T:()=>$r},{no:6,name:"chain",kind:"scalar",opt:!0,T:9},{no:7,name:"nonce",kind:"scalar",opt:!0,T:13},{no:8,name:"allowed_proposers",kind:"message",T:()=>Sy}])}},Ey=new vy,wy=class extends E{constructor(){super("sui.rpc.v2.AllowedProposers",[{no:1,name:"epoch",kind:"scalar",opt:!0,T:4,L:0},{no:2,name:"proposers",kind:"scalar",repeat:1,T:13}])}},Sy=new wy,ky=class extends E{constructor(){super("sui.rpc.v2.TransactionKind",[{no:1,name:"kind",kind:"enum",opt:!0,T:()=>["sui.rpc.v2.TransactionKind.Kind",je]},{no:2,name:"programmable_transaction",kind:"message",oneof:"data",T:()=>Ay},{no:3,name:"change_epoch",kind:"message",oneof:"data",T:()=>Fl},{no:4,name:"genesis",kind:"message",oneof:"data",T:()=>Xy},{no:5,name:"consensus_commit_prologue",kind:"message",oneof:"data",T:()=>Zy},{no:6,name:"authenticator_state_update",kind:"message",oneof:"data",T:()=>ig},{no:7,name:"end_of_epoch",kind:"message",oneof:"data",T:()=>ug},{no:8,name:"randomness_state_update",kind:"message",oneof:"data",T:()=>zy}])}},Iy=new ky,Oy=class extends E{constructor(){super("sui.rpc.v2.ProgrammableTransaction",[{no:1,name:"inputs",kind:"message",repeat:2,T:()=>Vl},{no:2,name:"commands",kind:"message",repeat:2,T:()=>Cy}])}},Ay=new Oy,Ny=class extends E{constructor(){super("sui.rpc.v2.Command",[{no:1,name:"move_call",kind:"message",oneof:"command",T:()=>$l},{no:2,name:"transfer_objects",kind:"message",oneof:"command",T:()=>Dy},{no:3,name:"split_coins",kind:"message",oneof:"command",T:()=>jy},{no:4,name:"merge_coins",kind:"message",oneof:"command",T:()=>My},{no:5,name:"publish",kind:"message",oneof:"command",T:()=>Uy},{no:6,name:"make_move_vector",kind:"message",oneof:"command",T:()=>Vy},{no:7,name:"upgrade",kind:"message",oneof:"command",T:()=>Fy}])}},Cy=new Ny,_y=class extends E{constructor(){super("sui.rpc.v2.MoveCall",[{no:1,name:"package",kind:"scalar",opt:!0,T:9},{no:2,name:"module",kind:"scalar",opt:!0,T:9},{no:3,name:"function",kind:"scalar",opt:!0,T:9},{no:4,name:"type_arguments",kind:"scalar",repeat:2,T:9},{no:5,name:"arguments",kind:"message",repeat:2,T:()=>Nt}])}},$l=new _y,Ry=class extends E{constructor(){super("sui.rpc.v2.TransferObjects",[{no:1,name:"objects",kind:"message",repeat:2,T:()=>Nt},{no:2,name:"address",kind:"message",T:()=>Nt}])}},Dy=new Ry,xy=class extends E{constructor(){super("sui.rpc.v2.SplitCoins",[{no:1,name:"coin",kind:"message",T:()=>Nt},{no:2,name:"amounts",kind:"message",repeat:2,T:()=>Nt}])}},jy=new xy,By=class extends E{constructor(){super("sui.rpc.v2.MergeCoins",[{no:1,name:"coin",kind:"message",T:()=>Nt},{no:2,name:"coins_to_merge",kind:"message",repeat:2,T:()=>Nt}])}},My=new By,Py=class extends E{constructor(){super("sui.rpc.v2.Publish",[{no:1,name:"modules",kind:"scalar",repeat:2,T:12},{no:2,name:"dependencies",kind:"scalar",repeat:2,T:9}])}},Uy=new Py,Ly=class extends E{constructor(){super("sui.rpc.v2.MakeMoveVector",[{no:1,name:"element_type",kind:"scalar",opt:!0,T:9},{no:2,name:"elements",kind:"message",repeat:2,T:()=>Nt}])}},Vy=new Ly,$y=class extends E{constructor(){super("sui.rpc.v2.Upgrade",[{no:1,name:"modules",kind:"scalar",repeat:2,T:12},{no:2,name:"dependencies",kind:"scalar",repeat:2,T:9},{no:3,name:"package",kind:"scalar",opt:!0,T:9},{no:4,name:"ticket",kind:"message",T:()=>Nt}])}},Fy=new $y,Gy=class extends E{constructor(){super("sui.rpc.v2.RandomnessStateUpdate",[{no:1,name:"epoch",kind:"scalar",opt:!0,T:4,L:0},{no:2,name:"randomness_round",kind:"scalar",opt:!0,T:4,L:0},{no:3,name:"random_bytes",kind:"scalar",opt:!0,T:12},{no:4,name:"randomness_object_initial_shared_version",kind:"scalar",opt:!0,T:4,L:0}])}},zy=new Gy,Wy=class extends E{constructor(){super("sui.rpc.v2.ChangeEpoch",[{no:1,name:"epoch",kind:"scalar",opt:!0,T:4,L:0},{no:2,name:"protocol_version",kind:"scalar",opt:!0,T:4,L:0},{no:3,name:"storage_charge",kind:"scalar",opt:!0,T:4,L:0},{no:4,name:"computation_charge",kind:"scalar",opt:!0,T:4,L:0},{no:5,name:"storage_rebate",kind:"scalar",opt:!0,T:4,L:0},{no:6,name:"non_refundable_storage_fee",kind:"scalar",opt:!0,T:4,L:0},{no:7,name:"epoch_start_timestamp",kind:"message",T:()=>$r},{no:8,name:"system_packages",kind:"message",repeat:2,T:()=>qy}])}},Fl=new Wy,Jy=class extends E{constructor(){super("sui.rpc.v2.SystemPackage",[{no:1,name:"version",kind:"scalar",opt:!0,T:4,L:0},{no:2,name:"modules",kind:"scalar",repeat:2,T:12},{no:3,name:"dependencies",kind:"scalar",repeat:2,T:9}])}},qy=new Jy,Hy=class extends E{constructor(){super("sui.rpc.v2.GenesisTransaction",[{no:1,name:"objects",kind:"message",repeat:2,T:()=>fa}])}},Xy=new Hy,Yy=class extends E{constructor(){super("sui.rpc.v2.ConsensusCommitPrologue",[{no:1,name:"epoch",kind:"scalar",opt:!0,T:4,L:0},{no:2,name:"round",kind:"scalar",opt:!0,T:4,L:0},{no:3,name:"commit_timestamp",kind:"message",T:()=>$r},{no:4,name:"consensus_commit_digest",kind:"scalar",opt:!0,T:9},{no:5,name:"sub_dag_index",kind:"scalar",opt:!0,T:4,L:0},{no:6,name:"consensus_determined_version_assignments",kind:"message",T:()=>rg},{no:7,name:"additional_state_digest",kind:"scalar",opt:!0,T:9}])}},Zy=new Yy,Qy=class extends E{constructor(){super("sui.rpc.v2.VersionAssignment",[{no:1,name:"object_id",kind:"scalar",opt:!0,T:9},{no:2,name:"start_version",kind:"scalar",opt:!0,T:4,L:0},{no:3,name:"version",kind:"scalar",opt:!0,T:4,L:0}])}},Ky=new Qy,eg=class extends E{constructor(){super("sui.rpc.v2.CanceledTransaction",[{no:1,name:"digest",kind:"scalar",opt:!0,T:9},{no:2,name:"version_assignments",kind:"message",repeat:2,T:()=>Ky}])}},tg=new eg,ng=class extends E{constructor(){super("sui.rpc.v2.ConsensusDeterminedVersionAssignments",[{no:1,name:"version",kind:"scalar",opt:!0,T:5},{no:3,name:"canceled_transactions",kind:"message",repeat:2,T:()=>tg}])}},rg=new ng,sg=class extends E{constructor(){super("sui.rpc.v2.AuthenticatorStateUpdate",[{no:1,name:"epoch",kind:"scalar",opt:!0,T:4,L:0},{no:2,name:"round",kind:"scalar",opt:!0,T:4,L:0},{no:3,name:"new_active_jwks",kind:"message",repeat:2,T:()=>ag},{no:4,name:"authenticator_object_initial_shared_version",kind:"scalar",opt:!0,T:4,L:0}])}},ig=new sg,og=class extends E{constructor(){super("sui.rpc.v2.ActiveJwk",[{no:1,name:"id",kind:"message",T:()=>_l},{no:2,name:"jwk",kind:"message",T:()=>Rl},{no:3,name:"epoch",kind:"scalar",opt:!0,T:4,L:0}])}},ag=new og,cg=class extends E{constructor(){super("sui.rpc.v2.EndOfEpochTransaction",[{no:1,name:"transactions",kind:"message",repeat:2,T:()=>fg}])}},ug=new cg,lg=class extends E{constructor(){super("sui.rpc.v2.EndOfEpochTransactionKind",[{no:1,name:"kind",kind:"enum",opt:!0,T:()=>["sui.rpc.v2.EndOfEpochTransactionKind.Kind",Be]},{no:2,name:"change_epoch",kind:"message",oneof:"data",T:()=>Fl},{no:3,name:"authenticator_state_expire",kind:"message",oneof:"data",T:()=>pg},{no:4,name:"execution_time_observations",kind:"message",oneof:"data",T:()=>hg},{no:5,name:"bridge_chain_id",kind:"scalar",oneof:"data",T:9},{no:6,name:"bridge_object_version",kind:"scalar",oneof:"data",T:4,L:0},{no:7,name:"storage_cost",kind:"scalar",oneof:"data",T:4,L:0}])}},fg=new lg,dg=class extends E{constructor(){super("sui.rpc.v2.AuthenticatorStateExpire",[{no:1,name:"min_epoch",kind:"scalar",opt:!0,T:4,L:0},{no:2,name:"authenticator_object_initial_shared_version",kind:"scalar",opt:!0,T:4,L:0}])}},pg=new dg,mg=class extends E{constructor(){super("sui.rpc.v2.ExecutionTimeObservations",[{no:1,name:"version",kind:"scalar",opt:!0,T:5},{no:2,name:"observations",kind:"message",repeat:2,T:()=>gg}])}},hg=new mg,yg=class extends E{constructor(){super("sui.rpc.v2.ExecutionTimeObservation",[{no:1,name:"kind",kind:"enum",opt:!0,T:()=>["sui.rpc.v2.ExecutionTimeObservation.ExecutionTimeObservationKind",da]},{no:2,name:"move_entry_point",kind:"message",T:()=>$l},{no:3,name:"validator_observations",kind:"message",repeat:2,T:()=>Tg}])}},gg=new yg,bg=class extends E{constructor(){super("sui.rpc.v2.ValidatorExecutionTimeObservation",[{no:1,name:"validator",kind:"scalar",opt:!0,T:12},{no:2,name:"duration",kind:"message",T:()=>Cl}])}},Tg=new bg;function Gl(e){return{seconds:BigInt(e),nanos:0}}function mi(e){return e.seconds.toString()}function pa(e){return(e.seconds*1000n+BigInt(Math.floor(e.nanos/1e6))).toString()}function vg(e){switch(e.$kind){case"Pure":return{kind:dt.PURE,pure:F(e.Pure.bytes)};case"Object":if(e.Object.$kind==="ImmOrOwnedObject")return{kind:dt.IMMUTABLE_OR_OWNED,objectId:e.Object.ImmOrOwnedObject.objectId,version:BigInt(e.Object.ImmOrOwnedObject.version),digest:e.Object.ImmOrOwnedObject.digest};if(e.Object.$kind==="SharedObject")return{kind:dt.SHARED,objectId:e.Object.SharedObject.objectId,version:BigInt(e.Object.SharedObject.initialSharedVersion),mutable:e.Object.SharedObject.mutable,...e.Object.SharedObject.mutability==="NonExclusiveWrite"?{mutability:cr.NON_EXCLUSIVE_WRITE}:{}};if(e.Object.$kind==="Receiving")return{kind:dt.RECEIVING,objectId:e.Object.Receiving.objectId,version:BigInt(e.Object.Receiving.version),digest:e.Object.Receiving.digest};throw new Error(`Unknown Object kind: ${JSON.stringify(e.Object)}`);case"UnresolvedObject":let t=e.UnresolvedObject;return{objectId:t.objectId,version:t.version?BigInt(t.version):t.initialSharedVersion?BigInt(t.initialSharedVersion):void 0,digest:t.digest??void 0,mutable:t.mutable??void 0};case"UnresolvedPure":throw new Error("Invalid input: untyped pure values are not supported");case"FundsWithdrawal":{let n=e.FundsWithdrawal;return{kind:dt.FUNDS_WITHDRAWAL,fundsWithdrawal:{amount:n.reservation.$kind==="MaxAmountU64"?BigInt(n.reservation.MaxAmountU64):void 0,coinType:n.typeArg.$kind==="Balance"?n.typeArg.Balance:void 0,...Eg(n.withdrawFrom)}}}default:throw new Error(`Unknown CallArg kind: ${JSON.stringify(e)}`)}}function Eg(e){switch(e.$kind){case"Sender":return{source:Ct.SENDER};case"Sponsor":return{source:Ct.SPONSOR};case"SenderAllowance":return{source:Ct.SENDER_ALLOWANCE,funder:e.SenderAllowance.funder,allowance:e.SenderAllowance.allowance};case"FrozenAddress":return{source:Ct.FROZEN_ADDRESS,seizedFrom:e.FrozenAddress.seizedFrom,seizeAuth:e.FrozenAddress.seizeAuth};default:throw new Error(`Unknown WithdrawFrom kind: ${JSON.stringify(e)}`)}}function wg(e){switch(e?.source){case Ct.SPONSOR:return{$kind:"Sponsor",Sponsor:!0};case Ct.SENDER_ALLOWANCE:if(!e.funder||!e.allowance)throw new Error(`SENDER_ALLOWANCE withdrawal is missing funder or allowance: ${JSON.stringify(e)}`);return{$kind:"SenderAllowance",SenderAllowance:{funder:e.funder,allowance:e.allowance}};case Ct.FROZEN_ADDRESS:if(!e.seizedFrom||!e.seizeAuth)throw new Error("FROZEN_ADDRESS withdrawal is missing seizedFrom or seizeAuth");return{$kind:"FrozenAddress",FrozenAddress:{seizedFrom:e.seizedFrom,seizeAuth:e.seizeAuth}};case Ct.SENDER:return{$kind:"Sender",Sender:!0};default:throw new Error(`Unknown withdrawal source: ${e?.source}`)}}function Ht(e){if("GasCoin"in e)return{kind:qt.GAS};if("Input"in e)return{kind:qt.INPUT,input:e.Input};if("Result"in e)return{kind:qt.RESULT,result:e.Result};if("NestedResult"in e)return{kind:qt.RESULT,result:e.NestedResult[0],subresult:e.NestedResult[1]};throw new Error(`Unknown Argument: ${JSON.stringify(e)}`)}function Sg(e){switch(e.$kind){case"MoveCall":return{command:{oneofKind:"moveCall",moveCall:{package:e.MoveCall.package,module:e.MoveCall.module,function:e.MoveCall.function,typeArguments:e.MoveCall.typeArguments,arguments:e.MoveCall.arguments.map(Ht)}}};case"TransferObjects":return{command:{oneofKind:"transferObjects",transferObjects:{objects:e.TransferObjects.objects.map(Ht),address:Ht(e.TransferObjects.address)}}};case"SplitCoins":return{command:{oneofKind:"splitCoins",splitCoins:{coin:Ht(e.SplitCoins.coin),amounts:e.SplitCoins.amounts.map(Ht)}}};case"MergeCoins":return{command:{oneofKind:"mergeCoins",mergeCoins:{coin:Ht(e.MergeCoins.destination),coinsToMerge:e.MergeCoins.sources.map(Ht)}}};case"Publish":return{command:{oneofKind:"publish",publish:{modules:e.Publish.modules.map(t=>F(t)),dependencies:e.Publish.dependencies}}};case"MakeMoveVec":return{command:{oneofKind:"makeMoveVector",makeMoveVector:{elementType:e.MakeMoveVec.type??void 0,elements:e.MakeMoveVec.elements.map(Ht)}}};case"Upgrade":return{command:{oneofKind:"upgrade",upgrade:{modules:e.Upgrade.modules.map(t=>F(t)),dependencies:e.Upgrade.dependencies,package:e.Upgrade.package,ticket:Ht(e.Upgrade.ticket)}}};default:throw new Error(`Unknown Command kind: ${JSON.stringify(e)}`)}}function ma(e){let t={version:1,kind:{data:{oneofKind:"programmableTransaction",programmableTransaction:{inputs:e.inputs.map(vg),commands:e.commands.map(Sg)}}}};e.sender&&(t.sender=e.sender);let n=e.gasData.owner??e.sender;if(t.gasPayment={objects:e.gasData.payment?e.gasData.payment.map(r=>({objectId:r.objectId,version:BigInt(r.version),digest:r.digest})):[],price:e.gasData.price?BigInt(e.gasData.price):void 0,budget:e.gasData.budget?BigInt(e.gasData.budget):void 0},n&&(t.gasPayment.owner=n),e.expiration){if("None"in e.expiration)t.expiration={kind:_t.NONE};else if(e.expiration.$kind==="Epoch")t.expiration={kind:_t.EPOCH,epoch:BigInt(e.expiration.Epoch)};else if(e.expiration.$kind==="ValidDuring"||e.expiration.$kind==="Validity"){let r=e.expiration.$kind==="ValidDuring"?e.expiration.ValidDuring:e.expiration.Validity,s=e.expiration.$kind==="Validity"?e.expiration.Validity.allowedProposers:null;t.expiration={kind:e.expiration.$kind==="ValidDuring"?_t.VALID_DURING:_t.VALIDITY,minEpoch:r.minEpoch!=null?BigInt(r.minEpoch):void 0,epoch:r.maxEpoch!=null?BigInt(r.maxEpoch):void 0,minTimestamp:r.minTimestamp!=null?Gl(r.minTimestamp):void 0,maxTimestamp:r.maxTimestamp!=null?Gl(r.maxTimestamp):void 0,chain:r.chain,nonce:r.nonce,allowedProposers:s?{epoch:BigInt(s.epoch),proposers:Qi(s.proposers)}:void 0}}}return t}function kg(e){let t=e.getData();return t.sender||(t.sender="0x0000000000000000000000000000000000000000000000000000000000000000"),ma(t)}function zl(e){let t=kg(e);return ur.toJson(t)}function Ig(e){switch(e.mutability){case cr.IMMUTABLE:return{mutable:!1};case cr.MUTABLE:return{mutable:!0};case cr.NON_EXCLUSIVE_WRITE:return{mutable:!1,mutability:"NonExclusiveWrite"};default:throw new Error(`Unknown shared object mutability: ${e.mutability}`)}}function Wl(e){switch(e.kind){case dt.PURE:return{$kind:"Pure",Pure:{bytes:Q(e.pure)}};case dt.IMMUTABLE_OR_OWNED:return{$kind:"Object",Object:{$kind:"ImmOrOwnedObject",ImmOrOwnedObject:{objectId:e.objectId,version:e.version.toString(),digest:e.digest}}};case dt.SHARED:return{$kind:"Object",Object:{$kind:"SharedObject",SharedObject:{objectId:e.objectId,initialSharedVersion:e.version.toString(),...Ig(e)}}};case dt.RECEIVING:return{$kind:"Object",Object:{$kind:"Receiving",Receiving:{objectId:e.objectId,version:e.version.toString(),digest:e.digest}}};case dt.FUNDS_WITHDRAWAL:return{$kind:"FundsWithdrawal",FundsWithdrawal:{reservation:{$kind:"MaxAmountU64",MaxAmountU64:e.fundsWithdrawal?.amount?.toString()??"0"},typeArg:{$kind:"Balance",Balance:e.fundsWithdrawal?.coinType??"0x2::sui::SUI"},withdrawFrom:wg(e.fundsWithdrawal)}};default:throw new Error(`Unknown Input kind: ${JSON.stringify(e)}`)}}function Xt(e){switch(e.kind){case qt.GAS:return{$kind:"GasCoin",GasCoin:!0};case qt.INPUT:return{$kind:"Input",Input:e.input};case qt.RESULT:return e.subresult!=null?{$kind:"NestedResult",NestedResult:[e.result,e.subresult]}:{$kind:"Result",Result:e.result};default:throw new Error(`Unknown Argument kind: ${JSON.stringify(e)}`)}}function Jl(e){let t=e.command;if(!t)throw new Error("Command is missing");switch(t.oneofKind){case"moveCall":return{$kind:"MoveCall",MoveCall:{package:t.moveCall.package,module:t.moveCall.module,function:t.moveCall.function,typeArguments:t.moveCall.typeArguments??[],arguments:t.moveCall.arguments.map(Xt)}};case"transferObjects":return{$kind:"TransferObjects",TransferObjects:{objects:t.transferObjects.objects.map(Xt),address:Xt(t.transferObjects.address)}};case"splitCoins":return{$kind:"SplitCoins",SplitCoins:{coin:Xt(t.splitCoins.coin),amounts:t.splitCoins.amounts.map(Xt)}};case"mergeCoins":return{$kind:"MergeCoins",MergeCoins:{destination:Xt(t.mergeCoins.coin),sources:t.mergeCoins.coinsToMerge.map(Xt)}};case"publish":return{$kind:"Publish",Publish:{modules:t.publish.modules.map(n=>Q(n)),dependencies:t.publish.dependencies??[]}};case"makeMoveVector":return{$kind:"MakeMoveVec",MakeMoveVec:{type:t.makeMoveVector.elementType??null,elements:t.makeMoveVector.elements.map(Xt)}};case"upgrade":return{$kind:"Upgrade",Upgrade:{modules:t.upgrade.modules.map(n=>Q(n)),dependencies:t.upgrade.dependencies??[],package:t.upgrade.package,ticket:Xt(t.upgrade.ticket)}};default:throw new Error(`Unknown Command kind: ${JSON.stringify(t)}`)}}function ql(e,{strict:t}){return{version:2,sender:e.sender??null,expiration:Og(e.expiration,t),gasData:{budget:e.gasPayment?.budget?.toString()??null,owner:e.gasPayment?.owner??null,payment:e.gasPayment?.objects?.map(n=>({objectId:n.objectId,version:n.version.toString(),digest:n.digest}))??null,price:e.gasPayment?.price?.toString()??null}}}function Og(e,t){if(!e)return null;switch(e.kind){case _t.NONE:return{$kind:"None",None:!0};case _t.EPOCH:return{$kind:"Epoch",Epoch:e.epoch.toString()};case _t.VALID_DURING:return{$kind:"ValidDuring",ValidDuring:{minEpoch:e.minEpoch?.toString()??null,maxEpoch:e.epoch?.toString()??null,minTimestamp:e.minTimestamp?mi(e.minTimestamp):null,maxTimestamp:e.maxTimestamp?mi(e.maxTimestamp):null,chain:e.chain??"",nonce:e.nonce??0}};case _t.VALIDITY:return{$kind:"Validity",Validity:{minEpoch:e.minEpoch?.toString()??null,maxEpoch:e.epoch?.toString()??null,minTimestamp:e.minTimestamp?mi(e.minTimestamp):null,maxTimestamp:e.maxTimestamp?mi(e.maxTimestamp):null,chain:e.chain??"",nonce:e.nonce??0,allowedProposers:e.allowedProposers?{epoch:e.allowedProposers.epoch?.toString()??"0",proposers:ds(e.allowedProposers.proposers)}:null}};default:if(!t)return null;throw new Error(`Unknown transaction expiration kind: ${e.kind}`)}}function Hl(e){if(!e)return null;if(e.kind===tt.IMMUTABLE)return{$kind:"Immutable",Immutable:!0};if(e.kind===tt.ADDRESS)return{AddressOwner:e.address,$kind:"AddressOwner"};if(e.kind===tt.OBJECT)return{$kind:"ObjectOwner",ObjectOwner:e.address};if(e.kind===tt.SHARED)return{$kind:"Shared",Shared:{initialSharedVersion:e.version?.toString()}};if(e.kind===tt.CONSENSUS_ADDRESS)return{$kind:"ConsensusAddressOwner",ConsensusAddressOwner:{startVersion:e.version?.toString(),owner:e.address}};throw new Error(`Unknown owner kind ${JSON.stringify(e,(t,n)=>typeof n=="bigint"?n.toString():n)}`)}var Xl={$kind:"Unknown",Unknown:!0};function Yl(e){let t=ql(e,{strict:!1}),n=Ng(t);try{return Ag(e.kind,t,n)}catch{return ha(n,Xl)}}function Ag(e,t,n){let r=e?.kind;if(r===je.PROGRAMMABLE_TRANSACTION||r===je.PROGRAMMABLE_SYSTEM_TRANSACTION){let{inputs:s,commands:i}=nt(e?.data,"programmableTransaction"),{kind:o,...a}=Zl(t,{inputs:s.map(Wl),commands:i.map(Jl)});return ha(a,r===je.PROGRAMMABLE_TRANSACTION?{$kind:"ProgrammableTransaction",ProgrammableTransaction:o}:{$kind:"ProgrammableSystemTransaction",ProgrammableSystemTransaction:o})}return ha(n,Rg(e))}function ha(e,t){let n=t.ProgrammableTransaction??t.ProgrammableSystemTransaction;return{...e,inputs:n?.inputs??[],commands:n?.commands??[],kind:t}}function Ng(e){let{kind:t,...n}=Zl(e,{inputs:[],commands:[]});return n}function Zl(e,t){let{version:n,sender:r,gasData:s,expiration:i,inputs:o,commands:a}=Ot.restore({...e,...t}).snapshot();return{version:n,sender:Y(r,"sender"),gasData:{budget:String(Y(s.budget,"gas budget")),price:String(Y(s.price,"gas price")),owner:Y(s.owner,"gas owner"),payment:Y(s.payment,"gas payment").map(c=>({...c,version:String(c.version)}))},expiration:i??null,kind:{inputs:o.map(Cg),commands:a.map(_g)}}}function Cg(e){if(e.$kind==="UnresolvedPure"||e.$kind==="UnresolvedObject")throw new Error(`Unexpected ${e.$kind} input in ledger transaction data`);return e}function _g(e){if(e.$kind==="$Intent")throw new Error("Unexpected $Intent command in ledger transaction data");return e}function Rg(e){let t=e?.data;switch(e?.kind){case je.CHANGE_EPOCH:return{$kind:"ChangeEpoch",ChangeEpoch:Ql(nt(t,"changeEpoch"))};case je.GENESIS:return{$kind:"Genesis",Genesis:{objects:nt(t,"genesis").objects.map(Dg)}};case je.CONSENSUS_COMMIT_PROLOGUE_V1:case je.CONSENSUS_COMMIT_PROLOGUE_V2:case je.CONSENSUS_COMMIT_PROLOGUE_V3:case je.CONSENSUS_COMMIT_PROLOGUE_V4:return Mg(e.kind,nt(t,"consensusCommitPrologue"));case je.AUTHENTICATOR_STATE_UPDATE:{let n=nt(t,"authenticatorStateUpdate");return{$kind:"AuthenticatorStateUpdate",AuthenticatorStateUpdate:{epoch:de(n.epoch,"epoch"),round:de(n.round,"round"),newActiveJwks:n.newActiveJwks.map(r=>({jwkId:{iss:Y(r.id?.iss,"jwk id iss"),kid:Y(r.id?.kid,"jwk id kid")},jwk:{kty:Y(r.jwk?.kty,"jwk kty"),e:Y(r.jwk?.e,"jwk e"),n:Y(r.jwk?.n,"jwk n"),alg:Y(r.jwk?.alg,"jwk alg")},epoch:de(r.epoch,"jwk epoch")})),authenticatorObjectInitialSharedVersion:de(n.authenticatorObjectInitialSharedVersion,"authenticator object initial shared version")}}}case je.END_OF_EPOCH:return{$kind:"EndOfEpochTransaction",EndOfEpochTransaction:nt(t,"endOfEpoch").transactions.map(jg)};case je.RANDOMNESS_STATE_UPDATE:{let n=nt(t,"randomnessStateUpdate");return{$kind:"RandomnessStateUpdate",RandomnessStateUpdate:{epoch:de(n.epoch,"epoch"),randomnessRound:de(n.randomnessRound,"randomness round"),randomBytes:Y(n.randomBytes,"random bytes"),randomnessObjectInitialSharedVersion:de(n.randomnessObjectInitialSharedVersion,"randomness object initial shared version")}}}default:throw new Error(`Unknown transaction kind: ${e?.kind}`)}}function Dg(e){let t=Y(e.objectType,"object type");return{objectId:N(Y(e.objectId,"object id")),version:de(e.version,"object version"),owner:xg(e.owner),type:t==="package"?t:ie(t)}}function xg(e){let{kind:t,address:n,version:r}=Y(e,"object owner");return(t===tt.ADDRESS||t===tt.OBJECT||t===tt.CONSENSUS_ADDRESS)&&Y(n,"object owner address"),(t===tt.SHARED||t===tt.CONSENSUS_ADDRESS)&&de(r,"object owner version"),Hl(e)}function jg(e){try{return Bg(e)}catch{return Xl}}function Bg(e){let t=e.data;switch(e.kind){case Be.CHANGE_EPOCH:return{$kind:"ChangeEpoch",ChangeEpoch:Ql(nt(t,"changeEpoch"))};case Be.AUTHENTICATOR_STATE_CREATE:return{$kind:"AuthenticatorStateCreate",AuthenticatorStateCreate:!0};case Be.AUTHENTICATOR_STATE_EXPIRE:{let n=nt(t,"authenticatorStateExpire");return{$kind:"AuthenticatorStateExpire",AuthenticatorStateExpire:{minEpoch:de(n.minEpoch,"min epoch"),authenticatorObjectInitialSharedVersion:de(n.authenticatorObjectInitialSharedVersion,"authenticator object initial shared version")}}}case Be.RANDOMNESS_STATE_CREATE:return{$kind:"RandomnessStateCreate",RandomnessStateCreate:!0};case Be.DENY_LIST_STATE_CREATE:return{$kind:"DenyListStateCreate",DenyListStateCreate:!0};case Be.BRIDGE_STATE_CREATE:return{$kind:"BridgeStateCreate",BridgeStateCreate:{chainId:nt(t,"bridgeChainId")}};case Be.BRIDGE_COMMITTEE_INIT:return{$kind:"BridgeCommitteeInit",BridgeCommitteeInit:nt(t,"bridgeObjectVersion").toString()};case Be.STORE_EXECUTION_TIME_OBSERVATIONS:return{$kind:"StoreExecutionTimeObservations",StoreExecutionTimeObservations:Ug(nt(t,"executionTimeObservations"))};case Be.ACCUMULATOR_ROOT_CREATE:return{$kind:"AccumulatorRootCreate",AccumulatorRootCreate:!0};case Be.COIN_REGISTRY_CREATE:return{$kind:"CoinRegistryCreate",CoinRegistryCreate:!0};case Be.DISPLAY_REGISTRY_CREATE:return{$kind:"DisplayRegistryCreate",DisplayRegistryCreate:!0};case Be.ADDRESS_ALIAS_STATE_CREATE:return{$kind:"AddressAliasStateCreate",AddressAliasStateCreate:!0};case Be.WRITE_ACCUMULATOR_STORAGE_COST:return{$kind:"WriteAccumulatorStorageCost",WriteAccumulatorStorageCost:{storageCost:nt(t,"storageCost").toString()}};case Be.FORWARDING_ADDRESS_REGISTRY_CREATE:return{$kind:"ForwardingAddressRegistryCreate",ForwardingAddressRegistryCreate:!0};case Be.FREEZE_LIST_CREATE:return{$kind:"FreezeListCreate",FreezeListCreate:!0};default:throw new Error(`Unknown end-of-epoch transaction kind: ${e.kind}`)}}function Ql(e){return{epoch:de(e.epoch,"epoch"),protocolVersion:de(e.protocolVersion,"protocol version"),storageCharge:de(e.storageCharge,"storage charge"),computationCharge:de(e.computationCharge,"computation charge"),storageRebate:de(e.storageRebate,"storage rebate"),nonRefundableStorageFee:de(e.nonRefundableStorageFee,"non-refundable storage fee"),epochStartTimestampMs:pa(Y(e.epochStartTimestamp,"epoch start timestamp")),systemPackages:e.systemPackages.map(t=>({version:de(t.version,"system package version"),modules:t.modules,dependencies:t.dependencies.map(n=>N(n))}))}}function Mg(e,t){let n={epoch:de(t.epoch,"epoch"),round:de(t.round,"round"),commitTimestampMs:pa(Y(t.commitTimestamp,"commit timestamp"))};if(e===je.CONSENSUS_COMMIT_PROLOGUE_V1)return{$kind:"ConsensusCommitPrologue",ConsensusCommitPrologue:n};let r={...n,consensusCommitDigest:Y(t.consensusCommitDigest,"consensus commit digest")};if(e===je.CONSENSUS_COMMIT_PROLOGUE_V2)return{$kind:"ConsensusCommitPrologueV2",ConsensusCommitPrologueV2:r};let s={...r,subDagIndex:t.subDagIndex?.toString()??null,consensusDeterminedVersionAssignments:Pg(t)};return e===je.CONSENSUS_COMMIT_PROLOGUE_V3?{$kind:"ConsensusCommitPrologueV3",ConsensusCommitPrologueV3:s}:{$kind:"ConsensusCommitPrologueV4",ConsensusCommitPrologueV4:{...s,additionalStateDigest:Y(t.additionalStateDigest,"additional state digest")}}}function Pg(e){let t=Y(e.consensusDeterminedVersionAssignments,"consensus determined version assignments"),n=s=>t.canceledTransactions.map(i=>({digest:Y(i.digest,"canceled transaction digest"),assignments:i.versionAssignments.map(s)})),r=({objectId:s})=>N(Y(s,"object id"));switch(t.version){case 1:return{$kind:"CancelledTransactions",CancelledTransactions:n(s=>({objectId:r(s),version:de(s.version,"assigned version")}))};case 2:return{$kind:"CancelledTransactionsV2",CancelledTransactionsV2:n(s=>({objectId:r(s),startVersion:de(s.startVersion,"start version"),version:de(s.version,"assigned version")}))};default:throw new Error(`Unknown version assignments version: ${t.version}`)}}function Ug(e){if(e.version!==1)throw new Error(`Unknown execution time observations version: ${e.version}`);return{$kind:"V1",V1:e.observations.map(t=>({key:Lg(t),observations:t.validatorObservations.map(n=>{let r=Y(n.duration,"observation duration");return{validator:Y(n.validator,"validator"),duration:{secs:r.seconds.toString(),nanos:r.nanos}}})}))}}function Lg(e){let t=da;switch(e.kind){case t.MOVE_ENTRY_POINT:{let n=Y(e.moveEntryPoint,"move entry point");return{$kind:"MoveEntryPoint",MoveEntryPoint:{package:N(Y(n.package,"package")),module:Y(n.module,"module"),function:Y(n.function,"function"),typeArguments:n.typeArguments}}}case t.TRANSFER_OBJECTS:return{$kind:"TransferObjects",TransferObjects:!0};case t.SPLIT_COINS:return{$kind:"SplitCoins",SplitCoins:!0};case t.MERGE_COINS:return{$kind:"MergeCoins",MergeCoins:!0};case t.PUBLISH:return{$kind:"Publish",Publish:!0};case t.MAKE_MOVE_VECTOR:return{$kind:"MakeMoveVec",MakeMoveVec:!0};case t.UPGRADE:return{$kind:"Upgrade",Upgrade:!0};default:throw new Error(`Unknown execution time observation kind: ${e.kind}`)}}function Y(e,t){if(e==null)throw new Error(`Transaction data is missing ${t}`);return e}function nt(e,t){if(e?.oneofKind!==t)throw new Error(`Transaction data is missing ${t}`);return e[t]}function de(e,t){return Y(e,t).toString()}var ya=(function(e){return e.Failure="FAILURE",e.Success="SUCCESS",e})({}),ga=(function(e){return e.PersonalMessage="PERSONAL_MESSAGE",e.TransactionData="TRANSACTION_DATA",e})({}),U=class extends String{constructor(e,t){super(e),this.value=e,this.__meta__=t}toString(){return this.value}},wA=new U(`
    fragment CHECKPOINT_FIELDS on Checkpoint {
  sequenceNumber
  digest
  timestamp
  epoch {
    epochId
  }
}
    `,{fragmentName:"CHECKPOINT_FIELDS"}),SA=new U(`
    fragment TRANSACTION_EVENT on Event {
  transactionModule {
    package {
      address
    }
    name
  }
  sender {
    address
  }
  contents {
    type {
      repr
    }
    bcs
    json
  }
}
    `,{fragmentName:"TRANSACTION_EVENT"}),kA=new U(`
    fragment EVENT_FIELDS on Event {
  sequenceNumber
  transaction {
    digest
    effects {
      checkpoint {
        sequenceNumber
      }
    }
  }
  ...TRANSACTION_EVENT
}
    fragment TRANSACTION_EVENT on Event {
  transactionModule {
    package {
      address
    }
    name
  }
  sender {
    address
  }
  contents {
    type {
      repr
    }
    bcs
    json
  }
}`,{fragmentName:"EVENT_FIELDS"}),IA=new U(`
    fragment OBJECT_OWNER_FIELDS on Owner {
  __typename
  ... on AddressOwner {
    address {
      address
    }
  }
  ... on ObjectOwner {
    address {
      address
    }
  }
  ... on Shared {
    initialSharedVersion
  }
  ... on ConsensusAddressOwner {
    startVersion
    address {
      address
    }
  }
}
    `,{fragmentName:"OBJECT_OWNER_FIELDS"}),OA=new U(`
    fragment OBJECT_FIELDS on Object {
  address
  digest
  version
  objectBcs @include(if: $includeObjectBcs)
  asMoveObject {
    contents {
      bcs @include(if: $includeContent)
      json @include(if: $includeJson)
      display @include(if: $includeDisplay) {
        output
        errors
      }
      type {
        repr
      }
    }
  }
  asMovePackage {
    __typename
  }
  owner {
    ...OBJECT_OWNER_FIELDS
  }
  previousTransaction @include(if: $includePreviousTransaction) {
    digest
  }
}
    fragment OBJECT_OWNER_FIELDS on Owner {
  __typename
  ... on AddressOwner {
    address {
      address
    }
  }
  ... on ObjectOwner {
    address {
      address
    }
  }
  ... on Shared {
    initialSharedVersion
  }
  ... on ConsensusAddressOwner {
    startVersion
    address {
      address
    }
  }
}`,{fragmentName:"OBJECT_FIELDS"}),AA=new U(`
    fragment MOVE_OBJECT_FIELDS on MoveObject {
  address
  digest
  version
  objectBcs @include(if: $includeObjectBcs)
  contents {
    bcs @include(if: $includeContent)
    json @include(if: $includeJson)
    display @include(if: $includeDisplay) {
      output
      errors
    }
    type {
      repr
    }
  }
  owner {
    ...OBJECT_OWNER_FIELDS
  }
  previousTransaction @include(if: $includePreviousTransaction) {
    digest
  }
}
    fragment OBJECT_OWNER_FIELDS on Owner {
  __typename
  ... on AddressOwner {
    address {
      address
    }
  }
  ... on ObjectOwner {
    address {
      address
    }
  }
  ... on Shared {
    initialSharedVersion
  }
  ... on ConsensusAddressOwner {
    startVersion
    address {
      address
    }
  }
}`,{fragmentName:"MOVE_OBJECT_FIELDS"}),NA=new U(`
    fragment STREAM_PAGE_INFO on PageInfo {
  hasNextPage
  hasPreviousPage
  startCursor
  endCursor
}
    `,{fragmentName:"STREAM_PAGE_INFO"}),CA=new U(`
    fragment TRANSACTION_OBJECT_CHANGE on ObjectChange {
  address
  outputState {
    asMoveObject {
      contents {
        type {
          repr
        }
      }
    }
  }
}
    `,{fragmentName:"TRANSACTION_OBJECT_CHANGE"}),_A=new U(`
    fragment TRANSACTION_FIELDS on Transaction {
  digest
  sender {
    address
  }
  transactionJson @include(if: $includeTransaction)
  transactionBcs @include(if: $includeBcs)
  signatures {
    signatureBytes
  }
  effects {
    status
    timestamp
    checkpoint {
      sequenceNumber
    }
    executionError {
      message
      abortCode
      identifier
      constant
      sourceLineNumber
      instructionOffset
      module {
        name
        package {
          address
        }
      }
      function {
        name
      }
    }
    epoch {
      epochId
    }
    effectsBcs @include(if: $includeEffects)
    effectsJson @include(if: $includeObjectTypes)
    objectChanges(first: 50) @include(if: $includeObjectTypes) {
      nodes {
        ...TRANSACTION_OBJECT_CHANGE
      }
    }
    balanceChangesJson @include(if: $includeBalanceChanges)
    events(first: 50) @include(if: $includeEvents) {
      nodes {
        ...TRANSACTION_EVENT
      }
    }
  }
}
    fragment TRANSACTION_EVENT on Event {
  transactionModule {
    package {
      address
    }
    name
  }
  sender {
    address
  }
  contents {
    type {
      repr
    }
    bcs
    json
  }
}
fragment TRANSACTION_OBJECT_CHANGE on ObjectChange {
  address
  outputState {
    asMoveObject {
      contents {
        type {
          repr
        }
      }
    }
  }
}`,{fragmentName:"TRANSACTION_FIELDS"}),RA=new U(`
    fragment CHECKPOINT_TRANSACTIONS_PAGE on TransactionConnection {
  pageInfo {
    hasNextPage
    endCursor
  }
  nodes {
    ...TRANSACTION_FIELDS
  }
}
    fragment TRANSACTION_FIELDS on Transaction {
  digest
  sender {
    address
  }
  transactionJson @include(if: $includeTransaction)
  transactionBcs @include(if: $includeBcs)
  signatures {
    signatureBytes
  }
  effects {
    status
    timestamp
    checkpoint {
      sequenceNumber
    }
    executionError {
      message
      abortCode
      identifier
      constant
      sourceLineNumber
      instructionOffset
      module {
        name
        package {
          address
        }
      }
      function {
        name
      }
    }
    epoch {
      epochId
    }
    effectsBcs @include(if: $includeEffects)
    effectsJson @include(if: $includeObjectTypes)
    objectChanges(first: 50) @include(if: $includeObjectTypes) {
      nodes {
        ...TRANSACTION_OBJECT_CHANGE
      }
    }
    balanceChangesJson @include(if: $includeBalanceChanges)
    events(first: 50) @include(if: $includeEvents) {
      nodes {
        ...TRANSACTION_EVENT
      }
    }
  }
}
fragment TRANSACTION_EVENT on Event {
  transactionModule {
    package {
      address
    }
    name
  }
  sender {
    address
  }
  contents {
    type {
      repr
    }
    bcs
    json
  }
}
fragment TRANSACTION_OBJECT_CHANGE on ObjectChange {
  address
  outputState {
    asMoveObject {
      contents {
        type {
          repr
        }
      }
    }
  }
}`,{fragmentName:"CHECKPOINT_TRANSACTIONS_PAGE"}),Kl=new U(`
    query listCheckpoints($filter: CheckpointFilter, $first: Int, $after: String, $last: Int, $before: String) {
  checkpoints(
    filter: $filter
    first: $first
    after: $after
    last: $last
    before: $before
  ) {
    pageInfo {
      hasNextPage
      hasPreviousPage
      startCursor
      endCursor
    }
    edges {
      cursor
      node {
        ...CHECKPOINT_FIELDS
      }
    }
  }
}
    fragment CHECKPOINT_FIELDS on Checkpoint {
  sequenceNumber
  digest
  timestamp
  epoch {
    epochId
  }
}`),ef=new U(`
    query getAllBalances($owner: SuiAddress!, $limit: Int, $cursor: String) {
  address(address: $owner) {
    balances(first: $limit, after: $cursor) {
      pageInfo {
        hasNextPage
        endCursor
      }
      nodes {
        coinType {
          repr
        }
        totalBalance
        addressBalance
      }
    }
  }
}
    `),tf=new U(`
    query getBalance($owner: SuiAddress!, $coinType: String = "0x2::sui::SUI") {
  address(address: $owner) {
    balance(coinType: $coinType) {
      coinType {
        repr
      }
      totalBalance
      addressBalance
    }
  }
}
    `),nf=new U(`
    query getChainIdentifier {
  checkpoint(sequenceNumber: 0) {
    digest
  }
}
    `),rf=new U(`
    query getCoinMetadata($coinType: String!) {
  coinMetadata(coinType: $coinType) {
    address
    decimals
    name
    symbol
    description
    iconUrl
  }
}
    `),sf=new U(`
    query getCoins($owner: SuiAddress!, $first: Int, $cursor: String, $type: String = "0x2::coin::Coin<0x2::sui::SUI>") {
  address(address: $owner) {
    address
    objects(first: $first, after: $cursor, filter: { type: $type }) {
      pageInfo {
        hasNextPage
        endCursor
      }
      nodes {
        owner {
          ...OBJECT_OWNER_FIELDS
        }
        contents {
          json
          type {
            repr
          }
        }
        address
        version
        digest
      }
    }
  }
}
    fragment OBJECT_OWNER_FIELDS on Owner {
  __typename
  ... on AddressOwner {
    address {
      address
    }
  }
  ... on ObjectOwner {
    address {
      address
    }
  }
  ... on Shared {
    initialSharedVersion
  }
  ... on ConsensusAddressOwner {
    startVersion
    address {
      address
    }
  }
}`),of=new U(`
    query getCurrentSystemState {
  epoch {
    epochId
    referenceGasPrice
    startTimestamp
    protocolConfigs {
      protocolVersion
    }
    systemState {
      json
    }
  }
}
    `),af=new U(`
    query getDynamicFields($parentId: SuiAddress!, $first: Int, $cursor: String, $includeValue: Boolean = false) {
  address(address: $parentId) {
    dynamicFields(first: $first, after: $cursor) {
      pageInfo {
        hasNextPage
        endCursor
      }
      nodes {
        address
        name {
          bcs
          type {
            repr
          }
        }
        value {
          __typename
          ... on MoveValue {
            bcs @include(if: $includeValue)
            type {
              repr
            }
          }
          ... on MoveObject {
            address
            contents {
              bcs @include(if: $includeValue)
              type {
                repr
              }
            }
          }
        }
      }
    }
  }
}
    `),cf=new U(`
    query getMoveFunction($package: SuiAddress!, $module: String!, $function: String!) {
  package(address: $package) {
    module(name: $module) {
      function(name: $function) {
        name
        visibility
        isEntry
        typeParameters {
          constraints
        }
        parameters {
          signature
        }
        return {
          signature
        }
      }
    }
  }
}
    `),uf=new U(`
    query getProtocolConfig {
  epoch {
    protocolConfigs {
      protocolVersion
      featureFlags {
        key
        value
      }
      configs {
        key
        value
      }
    }
  }
}
    `),lf=new U(`
    query getReferenceGasPrice {
  epoch {
    referenceGasPrice
  }
}
    `),ff=new U(`
    query listEvents($filter: EventFilter, $first: Int, $after: String, $last: Int, $before: String) {
  events(
    filter: $filter
    first: $first
    after: $after
    last: $last
    before: $before
  ) {
    pageInfo {
      hasNextPage
      hasPreviousPage
      startCursor
      endCursor
    }
    edges {
      cursor
      node {
        ...EVENT_FIELDS
      }
    }
  }
}
    fragment EVENT_FIELDS on Event {
  sequenceNumber
  transaction {
    digest
    effects {
      checkpoint {
        sequenceNumber
      }
    }
  }
  ...TRANSACTION_EVENT
}
fragment TRANSACTION_EVENT on Event {
  transactionModule {
    package {
      address
    }
    name
  }
  sender {
    address
  }
  contents {
    type {
      repr
    }
    bcs
    json
  }
}`),df=new U(`
    query defaultSuinsName($address: SuiAddress!) {
  address(address: $address) {
    defaultNameRecord {
      domain
    }
  }
}
    `),pf=new U(`
    query resolveNameServiceAddress($name: String!) {
  address(name: $name) {
    address
  }
}
    `),mf=new U(`
    query getOwnedObjects($owner: SuiAddress!, $limit: Int, $cursor: String, $filter: ObjectFilter, $includeContent: Boolean = false, $includePreviousTransaction: Boolean = false, $includeObjectBcs: Boolean = false, $includeJson: Boolean = false, $includeDisplay: Boolean = false) {
  address(address: $owner) {
    objects(first: $limit, after: $cursor, filter: $filter) {
      pageInfo {
        hasNextPage
        endCursor
      }
      nodes {
        ...MOVE_OBJECT_FIELDS
      }
    }
  }
}
    fragment MOVE_OBJECT_FIELDS on MoveObject {
  address
  digest
  version
  objectBcs @include(if: $includeObjectBcs)
  contents {
    bcs @include(if: $includeContent)
    json @include(if: $includeJson)
    display @include(if: $includeDisplay) {
      output
      errors
    }
    type {
      repr
    }
  }
  owner {
    ...OBJECT_OWNER_FIELDS
  }
  previousTransaction @include(if: $includePreviousTransaction) {
    digest
  }
}
fragment OBJECT_OWNER_FIELDS on Owner {
  __typename
  ... on AddressOwner {
    address {
      address
    }
  }
  ... on ObjectOwner {
    address {
      address
    }
  }
  ... on Shared {
    initialSharedVersion
  }
  ... on ConsensusAddressOwner {
    startVersion
    address {
      address
    }
  }
}`),hf=new U(`
    query multiGetObjects($objectKeys: [ObjectKey!]!, $includeContent: Boolean = false, $includePreviousTransaction: Boolean = false, $includeObjectBcs: Boolean = false, $includeJson: Boolean = false, $includeDisplay: Boolean = false) {
  multiGetObjects(keys: $objectKeys) {
    ...OBJECT_FIELDS
  }
}
    fragment OBJECT_FIELDS on Object {
  address
  digest
  version
  objectBcs @include(if: $includeObjectBcs)
  asMoveObject {
    contents {
      bcs @include(if: $includeContent)
      json @include(if: $includeJson)
      display @include(if: $includeDisplay) {
        output
        errors
      }
      type {
        repr
      }
    }
  }
  asMovePackage {
    __typename
  }
  owner {
    ...OBJECT_OWNER_FIELDS
  }
  previousTransaction @include(if: $includePreviousTransaction) {
    digest
  }
}
fragment OBJECT_OWNER_FIELDS on Owner {
  __typename
  ... on AddressOwner {
    address {
      address
    }
  }
  ... on ObjectOwner {
    address {
      address
    }
  }
  ... on Shared {
    initialSharedVersion
  }
  ... on ConsensusAddressOwner {
    startVersion
    address {
      address
    }
  }
}`),yf=new U(`
    query ledgerStreamState {
  chainIdentifier
  checkpoint {
    sequenceNumber
  }
}
    `),gf=new U(`
    query scanCheckpoints($filter: CheckpointFilter, $first: Int, $after: String, $last: Int, $before: String) {
  checkpoint {
    sequenceNumber
  }
  checkpoints(
    filter: $filter
    first: $first
    after: $after
    last: $last
    before: $before
  ) {
    pageInfo {
      ...STREAM_PAGE_INFO
    }
    edges {
      cursor
      node {
        ...CHECKPOINT_FIELDS
      }
    }
  }
}
    fragment CHECKPOINT_FIELDS on Checkpoint {
  sequenceNumber
  digest
  timestamp
  epoch {
    epochId
  }
}
fragment STREAM_PAGE_INFO on PageInfo {
  hasNextPage
  hasPreviousPage
  startCursor
  endCursor
}`),bf=new U(`
    subscription subscribeCheckpoints($after: String, $afterCheckpoint: UInt53) {
  checkpoints(after: $after, afterCheckpoint: $afterCheckpoint) {
    cursor
    node {
      ...CHECKPOINT_FIELDS
    }
  }
}
    fragment CHECKPOINT_FIELDS on Checkpoint {
  sequenceNumber
  digest
  timestamp
  epoch {
    epochId
  }
}`),Tf=new U(`
    query scanEvents($filter: EventFilter, $first: Int, $after: String, $last: Int, $before: String) {
  checkpoint {
    sequenceNumber
  }
  events(
    filter: $filter
    first: $first
    after: $after
    last: $last
    before: $before
  ) {
    pageInfo {
      ...STREAM_PAGE_INFO
    }
    edges {
      cursor
      node {
        ...EVENT_FIELDS
      }
    }
  }
}
    fragment EVENT_FIELDS on Event {
  sequenceNumber
  transaction {
    digest
    effects {
      checkpoint {
        sequenceNumber
      }
    }
  }
  ...TRANSACTION_EVENT
}
fragment STREAM_PAGE_INFO on PageInfo {
  hasNextPage
  hasPreviousPage
  startCursor
  endCursor
}
fragment TRANSACTION_EVENT on Event {
  transactionModule {
    package {
      address
    }
    name
  }
  sender {
    address
  }
  contents {
    type {
      repr
    }
    bcs
    json
  }
}`),vf=new U(`
    subscription subscribeEvents($filter: EventFilter, $after: String) {
  events(filter: $filter, after: $after, progress: true) {
    cursor
    node {
      ...EVENT_FIELDS
    }
  }
}
    fragment EVENT_FIELDS on Event {
  sequenceNumber
  transaction {
    digest
    effects {
      checkpoint {
        sequenceNumber
      }
    }
  }
  ...TRANSACTION_EVENT
}
fragment TRANSACTION_EVENT on Event {
  transactionModule {
    package {
      address
    }
    name
  }
  sender {
    address
  }
  contents {
    type {
      repr
    }
    bcs
    json
  }
}`),Ef=new U(`
    query scanTransactions($filter: TransactionFilter, $first: Int, $after: String, $last: Int, $before: String, $includeTransaction: Boolean = false, $includeEffects: Boolean = false, $includeEvents: Boolean = false, $includeBalanceChanges: Boolean = false, $includeObjectTypes: Boolean = false, $includeBcs: Boolean = false) {
  checkpoint {
    sequenceNumber
  }
  transactions(
    filter: $filter
    first: $first
    after: $after
    last: $last
    before: $before
  ) {
    pageInfo {
      ...STREAM_PAGE_INFO
    }
    edges {
      cursor
      node {
        ...TRANSACTION_FIELDS
      }
    }
  }
}
    fragment STREAM_PAGE_INFO on PageInfo {
  hasNextPage
  hasPreviousPage
  startCursor
  endCursor
}
fragment TRANSACTION_FIELDS on Transaction {
  digest
  sender {
    address
  }
  transactionJson @include(if: $includeTransaction)
  transactionBcs @include(if: $includeBcs)
  signatures {
    signatureBytes
  }
  effects {
    status
    timestamp
    checkpoint {
      sequenceNumber
    }
    executionError {
      message
      abortCode
      identifier
      constant
      sourceLineNumber
      instructionOffset
      module {
        name
        package {
          address
        }
      }
      function {
        name
      }
    }
    epoch {
      epochId
    }
    effectsBcs @include(if: $includeEffects)
    effectsJson @include(if: $includeObjectTypes)
    objectChanges(first: 50) @include(if: $includeObjectTypes) {
      nodes {
        ...TRANSACTION_OBJECT_CHANGE
      }
    }
    balanceChangesJson @include(if: $includeBalanceChanges)
    events(first: 50) @include(if: $includeEvents) {
      nodes {
        ...TRANSACTION_EVENT
      }
    }
  }
}
fragment TRANSACTION_EVENT on Event {
  transactionModule {
    package {
      address
    }
    name
  }
  sender {
    address
  }
  contents {
    type {
      repr
    }
    bcs
    json
  }
}
fragment TRANSACTION_OBJECT_CHANGE on ObjectChange {
  address
  outputState {
    asMoveObject {
      contents {
        type {
          repr
        }
      }
    }
  }
}`),wf=new U(`
    subscription subscribeTransactions($filter: TransactionFilter, $after: String, $includeTransaction: Boolean = false, $includeEffects: Boolean = false, $includeEvents: Boolean = false, $includeBalanceChanges: Boolean = false, $includeObjectTypes: Boolean = false, $includeBcs: Boolean = false) {
  transactions(filter: $filter, after: $after, progress: true) {
    cursor
    node {
      ...TRANSACTION_FIELDS
    }
  }
}
    fragment TRANSACTION_FIELDS on Transaction {
  digest
  sender {
    address
  }
  transactionJson @include(if: $includeTransaction)
  transactionBcs @include(if: $includeBcs)
  signatures {
    signatureBytes
  }
  effects {
    status
    timestamp
    checkpoint {
      sequenceNumber
    }
    executionError {
      message
      abortCode
      identifier
      constant
      sourceLineNumber
      instructionOffset
      module {
        name
        package {
          address
        }
      }
      function {
        name
      }
    }
    epoch {
      epochId
    }
    effectsBcs @include(if: $includeEffects)
    effectsJson @include(if: $includeObjectTypes)
    objectChanges(first: 50) @include(if: $includeObjectTypes) {
      nodes {
        ...TRANSACTION_OBJECT_CHANGE
      }
    }
    balanceChangesJson @include(if: $includeBalanceChanges)
    events(first: 50) @include(if: $includeEvents) {
      nodes {
        ...TRANSACTION_EVENT
      }
    }
  }
}
fragment TRANSACTION_EVENT on Event {
  transactionModule {
    package {
      address
    }
    name
  }
  sender {
    address
  }
  contents {
    type {
      repr
    }
    bcs
    json
  }
}
fragment TRANSACTION_OBJECT_CHANGE on ObjectChange {
  address
  outputState {
    asMoveObject {
      contents {
        type {
          repr
        }
      }
    }
  }
}`),Sf=new U(`
    query scanCheckpointsWithTransactions($filter: CheckpointFilter, $first: Int, $after: String, $last: Int, $before: String, $includeTransaction: Boolean = false, $includeEffects: Boolean = false, $includeEvents: Boolean = false, $includeBalanceChanges: Boolean = false, $includeObjectTypes: Boolean = false, $includeBcs: Boolean = false) {
  checkpoint {
    sequenceNumber
  }
  checkpoints(
    filter: $filter
    first: $first
    after: $after
    last: $last
    before: $before
  ) {
    pageInfo {
      ...STREAM_PAGE_INFO
    }
    edges {
      cursor
      node {
        ...CHECKPOINT_FIELDS
        transactions(first: 50) {
          ...CHECKPOINT_TRANSACTIONS_PAGE
        }
      }
    }
  }
}
    fragment CHECKPOINT_FIELDS on Checkpoint {
  sequenceNumber
  digest
  timestamp
  epoch {
    epochId
  }
}
fragment STREAM_PAGE_INFO on PageInfo {
  hasNextPage
  hasPreviousPage
  startCursor
  endCursor
}
fragment CHECKPOINT_TRANSACTIONS_PAGE on TransactionConnection {
  pageInfo {
    hasNextPage
    endCursor
  }
  nodes {
    ...TRANSACTION_FIELDS
  }
}
fragment TRANSACTION_FIELDS on Transaction {
  digest
  sender {
    address
  }
  transactionJson @include(if: $includeTransaction)
  transactionBcs @include(if: $includeBcs)
  signatures {
    signatureBytes
  }
  effects {
    status
    timestamp
    checkpoint {
      sequenceNumber
    }
    executionError {
      message
      abortCode
      identifier
      constant
      sourceLineNumber
      instructionOffset
      module {
        name
        package {
          address
        }
      }
      function {
        name
      }
    }
    epoch {
      epochId
    }
    effectsBcs @include(if: $includeEffects)
    effectsJson @include(if: $includeObjectTypes)
    objectChanges(first: 50) @include(if: $includeObjectTypes) {
      nodes {
        ...TRANSACTION_OBJECT_CHANGE
      }
    }
    balanceChangesJson @include(if: $includeBalanceChanges)
    events(first: 50) @include(if: $includeEvents) {
      nodes {
        ...TRANSACTION_EVENT
      }
    }
  }
}
fragment TRANSACTION_EVENT on Event {
  transactionModule {
    package {
      address
    }
    name
  }
  sender {
    address
  }
  contents {
    type {
      repr
    }
    bcs
    json
  }
}
fragment TRANSACTION_OBJECT_CHANGE on ObjectChange {
  address
  outputState {
    asMoveObject {
      contents {
        type {
          repr
        }
      }
    }
  }
}`),kf=new U(`
    subscription subscribeCheckpointsWithTransactions($after: String, $afterCheckpoint: UInt53, $includeTransaction: Boolean = false, $includeEffects: Boolean = false, $includeEvents: Boolean = false, $includeBalanceChanges: Boolean = false, $includeObjectTypes: Boolean = false, $includeBcs: Boolean = false) {
  checkpoints(after: $after, afterCheckpoint: $afterCheckpoint) {
    cursor
    node {
      ...CHECKPOINT_FIELDS
      transactions(first: 50) {
        ...CHECKPOINT_TRANSACTIONS_PAGE
      }
    }
  }
}
    fragment CHECKPOINT_FIELDS on Checkpoint {
  sequenceNumber
  digest
  timestamp
  epoch {
    epochId
  }
}
fragment CHECKPOINT_TRANSACTIONS_PAGE on TransactionConnection {
  pageInfo {
    hasNextPage
    endCursor
  }
  nodes {
    ...TRANSACTION_FIELDS
  }
}
fragment TRANSACTION_FIELDS on Transaction {
  digest
  sender {
    address
  }
  transactionJson @include(if: $includeTransaction)
  transactionBcs @include(if: $includeBcs)
  signatures {
    signatureBytes
  }
  effects {
    status
    timestamp
    checkpoint {
      sequenceNumber
    }
    executionError {
      message
      abortCode
      identifier
      constant
      sourceLineNumber
      instructionOffset
      module {
        name
        package {
          address
        }
      }
      function {
        name
      }
    }
    epoch {
      epochId
    }
    effectsBcs @include(if: $includeEffects)
    effectsJson @include(if: $includeObjectTypes)
    objectChanges(first: 50) @include(if: $includeObjectTypes) {
      nodes {
        ...TRANSACTION_OBJECT_CHANGE
      }
    }
    balanceChangesJson @include(if: $includeBalanceChanges)
    events(first: 50) @include(if: $includeEvents) {
      nodes {
        ...TRANSACTION_EVENT
      }
    }
  }
}
fragment TRANSACTION_EVENT on Event {
  transactionModule {
    package {
      address
    }
    name
  }
  sender {
    address
  }
  contents {
    type {
      repr
    }
    bcs
    json
  }
}
fragment TRANSACTION_OBJECT_CHANGE on ObjectChange {
  address
  outputState {
    asMoveObject {
      contents {
        type {
          repr
        }
      }
    }
  }
}`),If=new U(`
    query checkpointTransactions($atCheckpoint: UInt53!, $after: String, $includeTransaction: Boolean = false, $includeEffects: Boolean = false, $includeEvents: Boolean = false, $includeBalanceChanges: Boolean = false, $includeObjectTypes: Boolean = false, $includeBcs: Boolean = false) {
  checkpoint {
    sequenceNumber
  }
  transactions(filter: { atCheckpoint: $atCheckpoint }, first: 50, after: $after) {
    ...CHECKPOINT_TRANSACTIONS_PAGE
  }
}
    fragment CHECKPOINT_TRANSACTIONS_PAGE on TransactionConnection {
  pageInfo {
    hasNextPage
    endCursor
  }
  nodes {
    ...TRANSACTION_FIELDS
  }
}
fragment TRANSACTION_FIELDS on Transaction {
  digest
  sender {
    address
  }
  transactionJson @include(if: $includeTransaction)
  transactionBcs @include(if: $includeBcs)
  signatures {
    signatureBytes
  }
  effects {
    status
    timestamp
    checkpoint {
      sequenceNumber
    }
    executionError {
      message
      abortCode
      identifier
      constant
      sourceLineNumber
      instructionOffset
      module {
        name
        package {
          address
        }
      }
      function {
        name
      }
    }
    epoch {
      epochId
    }
    effectsBcs @include(if: $includeEffects)
    effectsJson @include(if: $includeObjectTypes)
    objectChanges(first: 50) @include(if: $includeObjectTypes) {
      nodes {
        ...TRANSACTION_OBJECT_CHANGE
      }
    }
    balanceChangesJson @include(if: $includeBalanceChanges)
    events(first: 50) @include(if: $includeEvents) {
      nodes {
        ...TRANSACTION_EVENT
      }
    }
  }
}
fragment TRANSACTION_EVENT on Event {
  transactionModule {
    package {
      address
    }
    name
  }
  sender {
    address
  }
  contents {
    type {
      repr
    }
    bcs
    json
  }
}
fragment TRANSACTION_OBJECT_CHANGE on ObjectChange {
  address
  outputState {
    asMoveObject {
      contents {
        type {
          repr
        }
      }
    }
  }
}`),Of=new U(`
    query simulateTransaction($transaction: JSON!, $includeTransaction: Boolean = false, $includeEffects: Boolean = false, $includeEvents: Boolean = false, $includeBalanceChanges: Boolean = false, $includeObjectTypes: Boolean = false, $includeCommandResults: Boolean = false, $includeBcs: Boolean = false, $doGasSelection: Boolean = false, $checksEnabled: Boolean = true) {
  simulateTransaction(
    transaction: $transaction
    doGasSelection: $doGasSelection
    checksEnabled: $checksEnabled
  ) {
    effects {
      transaction {
        ...TRANSACTION_FIELDS
        effects {
          gasEffects {
            gasObject {
              address
            }
          }
        }
      }
    }
    outputs @include(if: $includeCommandResults) {
      returnValues {
        value {
          bcs
        }
      }
      mutatedReferences {
        value {
          bcs
        }
      }
    }
  }
}
    fragment TRANSACTION_FIELDS on Transaction {
  digest
  sender {
    address
  }
  transactionJson @include(if: $includeTransaction)
  transactionBcs @include(if: $includeBcs)
  signatures {
    signatureBytes
  }
  effects {
    status
    timestamp
    checkpoint {
      sequenceNumber
    }
    executionError {
      message
      abortCode
      identifier
      constant
      sourceLineNumber
      instructionOffset
      module {
        name
        package {
          address
        }
      }
      function {
        name
      }
    }
    epoch {
      epochId
    }
    effectsBcs @include(if: $includeEffects)
    effectsJson @include(if: $includeObjectTypes)
    objectChanges(first: 50) @include(if: $includeObjectTypes) {
      nodes {
        ...TRANSACTION_OBJECT_CHANGE
      }
    }
    balanceChangesJson @include(if: $includeBalanceChanges)
    events(first: 50) @include(if: $includeEvents) {
      nodes {
        ...TRANSACTION_EVENT
      }
    }
  }
}
fragment TRANSACTION_EVENT on Event {
  transactionModule {
    package {
      address
    }
    name
  }
  sender {
    address
  }
  contents {
    type {
      repr
    }
    bcs
    json
  }
}
fragment TRANSACTION_OBJECT_CHANGE on ObjectChange {
  address
  outputState {
    asMoveObject {
      contents {
        type {
          repr
        }
      }
    }
  }
}`),Af=new U(`
    mutation executeTransaction($transactionDataBcs: Base64!, $signatures: [Base64!]!, $includeTransaction: Boolean = false, $includeEffects: Boolean = false, $includeEvents: Boolean = false, $includeBalanceChanges: Boolean = false, $includeObjectTypes: Boolean = false, $includeBcs: Boolean = false) {
  executeTransaction(
    transactionDataBcs: $transactionDataBcs
    signatures: $signatures
  ) {
    effects {
      transaction {
        ...TRANSACTION_FIELDS
      }
    }
  }
}
    fragment TRANSACTION_FIELDS on Transaction {
  digest
  sender {
    address
  }
  transactionJson @include(if: $includeTransaction)
  transactionBcs @include(if: $includeBcs)
  signatures {
    signatureBytes
  }
  effects {
    status
    timestamp
    checkpoint {
      sequenceNumber
    }
    executionError {
      message
      abortCode
      identifier
      constant
      sourceLineNumber
      instructionOffset
      module {
        name
        package {
          address
        }
      }
      function {
        name
      }
    }
    epoch {
      epochId
    }
    effectsBcs @include(if: $includeEffects)
    effectsJson @include(if: $includeObjectTypes)
    objectChanges(first: 50) @include(if: $includeObjectTypes) {
      nodes {
        ...TRANSACTION_OBJECT_CHANGE
      }
    }
    balanceChangesJson @include(if: $includeBalanceChanges)
    events(first: 50) @include(if: $includeEvents) {
      nodes {
        ...TRANSACTION_EVENT
      }
    }
  }
}
fragment TRANSACTION_EVENT on Event {
  transactionModule {
    package {
      address
    }
    name
  }
  sender {
    address
  }
  contents {
    type {
      repr
    }
    bcs
    json
  }
}
fragment TRANSACTION_OBJECT_CHANGE on ObjectChange {
  address
  outputState {
    asMoveObject {
      contents {
        type {
          repr
        }
      }
    }
  }
}`),Nf=new U(`
    query getTransactionBlock($digest: String!, $includeTransaction: Boolean = false, $includeEffects: Boolean = false, $includeEvents: Boolean = false, $includeBalanceChanges: Boolean = false, $includeObjectTypes: Boolean = false, $includeBcs: Boolean = false) {
  transaction(digest: $digest) {
    ...TRANSACTION_FIELDS
  }
}
    fragment TRANSACTION_FIELDS on Transaction {
  digest
  sender {
    address
  }
  transactionJson @include(if: $includeTransaction)
  transactionBcs @include(if: $includeBcs)
  signatures {
    signatureBytes
  }
  effects {
    status
    timestamp
    checkpoint {
      sequenceNumber
    }
    executionError {
      message
      abortCode
      identifier
      constant
      sourceLineNumber
      instructionOffset
      module {
        name
        package {
          address
        }
      }
      function {
        name
      }
    }
    epoch {
      epochId
    }
    effectsBcs @include(if: $includeEffects)
    effectsJson @include(if: $includeObjectTypes)
    objectChanges(first: 50) @include(if: $includeObjectTypes) {
      nodes {
        ...TRANSACTION_OBJECT_CHANGE
      }
    }
    balanceChangesJson @include(if: $includeBalanceChanges)
    events(first: 50) @include(if: $includeEvents) {
      nodes {
        ...TRANSACTION_EVENT
      }
    }
  }
}
fragment TRANSACTION_EVENT on Event {
  transactionModule {
    package {
      address
    }
    name
  }
  sender {
    address
  }
  contents {
    type {
      repr
    }
    bcs
    json
  }
}
fragment TRANSACTION_OBJECT_CHANGE on ObjectChange {
  address
  outputState {
    asMoveObject {
      contents {
        type {
          repr
        }
      }
    }
  }
}`),Cf=new U(`
    query listTransactions($filter: TransactionFilter, $first: Int, $after: String, $last: Int, $before: String, $includeTransaction: Boolean = false, $includeEffects: Boolean = false, $includeEvents: Boolean = false, $includeBalanceChanges: Boolean = false, $includeObjectTypes: Boolean = false, $includeBcs: Boolean = false) {
  transactions(
    filter: $filter
    first: $first
    after: $after
    last: $last
    before: $before
  ) {
    pageInfo {
      hasNextPage
      hasPreviousPage
      startCursor
      endCursor
    }
    edges {
      cursor
      node {
        ...TRANSACTION_FIELDS
      }
    }
  }
}
    fragment TRANSACTION_FIELDS on Transaction {
  digest
  sender {
    address
  }
  transactionJson @include(if: $includeTransaction)
  transactionBcs @include(if: $includeBcs)
  signatures {
    signatureBytes
  }
  effects {
    status
    timestamp
    checkpoint {
      sequenceNumber
    }
    executionError {
      message
      abortCode
      identifier
      constant
      sourceLineNumber
      instructionOffset
      module {
        name
        package {
          address
        }
      }
      function {
        name
      }
    }
    epoch {
      epochId
    }
    effectsBcs @include(if: $includeEffects)
    effectsJson @include(if: $includeObjectTypes)
    objectChanges(first: 50) @include(if: $includeObjectTypes) {
      nodes {
        ...TRANSACTION_OBJECT_CHANGE
      }
    }
    balanceChangesJson @include(if: $includeBalanceChanges)
    events(first: 50) @include(if: $includeEvents) {
      nodes {
        ...TRANSACTION_EVENT
      }
    }
  }
}
fragment TRANSACTION_EVENT on Event {
  transactionModule {
    package {
      address
    }
    name
  }
  sender {
    address
  }
  contents {
    type {
      repr
    }
    bcs
    json
  }
}
fragment TRANSACTION_OBJECT_CHANGE on ObjectChange {
  address
  outputState {
    asMoveObject {
      contents {
        type {
          repr
        }
      }
    }
  }
}`),hi=new U(`
    query getTransactionObjectChanges($digest: String!, $after: String) {
  transaction(digest: $digest) {
    effects {
      objectChanges(first: 50, after: $after) {
        pageInfo {
          hasNextPage
          endCursor
        }
        nodes {
          ...TRANSACTION_OBJECT_CHANGE
        }
      }
    }
  }
}
    fragment TRANSACTION_OBJECT_CHANGE on ObjectChange {
  address
  outputState {
    asMoveObject {
      contents {
        type {
          repr
        }
      }
    }
  }
}`),yi=new U(`
    query getTransactionEvents($digest: String!, $after: String) {
  transaction(digest: $digest) {
    effects {
      events(first: 50, after: $after) {
        pageInfo {
          hasNextPage
          endCursor
        }
        nodes {
          ...TRANSACTION_EVENT
        }
      }
    }
  }
}
    fragment TRANSACTION_EVENT on Event {
  transactionModule {
    package {
      address
    }
    name
  }
  sender {
    address
  }
  contents {
    type {
      repr
    }
    bcs
    json
  }
}`),_f=new U(`
    query resolveTransaction($transaction: JSON!, $doGasSelection: Boolean = true, $checksEnabled: Boolean = true) {
  simulateTransaction(
    transaction: $transaction
    doGasSelection: $doGasSelection
    checksEnabled: $checksEnabled
  ) {
    effects {
      transaction {
        transactionBcs
        effects {
          epoch {
            epochId
          }
          status
          executionError {
            message
            abortCode
            identifier
            constant
            sourceLineNumber
            instructionOffset
            module {
              name
              package {
                address
              }
            }
            function {
              name
            }
          }
        }
      }
    }
  }
}
    `),Rf=new U(`
    query verifySignature($message: Base64!, $signature: Base64!, $intentScope: IntentScope!, $author: SuiAddress!, $checkAddressAliases: Boolean) {
  verifySignature(
    message: $message
    signature: $signature
    intentScope: $intentScope
    author: $author
    checkAddressAliases: $checkAddressAliases
  ) {
    success
  }
}
    `);async function Df({transactionData:e,client:t,epoch:n,originalTransactionData:r,isTransactionKindOnly:s,doGasSelection:i}){if(s||i||r.expiration||r.gasData.payment?.length!==0||e.expiration&&e.expiration.$kind!=="None")return;let[{chainIdentifier:o},a]=await Promise.all([t.core.getChainIdentifier(),n==null?t.core.getCurrentSystemState():null]),c=BigInt(n??a.systemState.epoch);e.expiration={$kind:"ValidDuring",ValidDuring:{minEpoch:String(c),maxEpoch:String(c+1n),minTimestamp:null,maxTimestamp:null,chain:o,nonce:Math.random()*4294967296>>>0}}}var Vg=class extends E{constructor(){super("sui.rpc.v2.BalanceChange",[{no:1,name:"address",kind:"scalar",opt:!0,T:9},{no:2,name:"coin_type",kind:"scalar",opt:!0,T:9},{no:3,name:"amount",kind:"scalar",opt:!0,T:9}])}},xf=new Vg;var $g=class extends E{constructor(){super("sui.rpc.v2.GasCostSummary",[{no:1,name:"computation_cost",kind:"scalar",opt:!0,T:4,L:0},{no:2,name:"storage_cost",kind:"scalar",opt:!0,T:4,L:0},{no:3,name:"storage_rebate",kind:"scalar",opt:!0,T:4,L:0},{no:4,name:"non_refundable_storage_fee",kind:"scalar",opt:!0,T:4,L:0}])}},jf=new $g;var Fg=(function(e){return e[e.EXECUTION_ERROR_KIND_UNKNOWN=0]="EXECUTION_ERROR_KIND_UNKNOWN",e[e.INSUFFICIENT_GAS=1]="INSUFFICIENT_GAS",e[e.INVALID_GAS_OBJECT=2]="INVALID_GAS_OBJECT",e[e.INVARIANT_VIOLATION=3]="INVARIANT_VIOLATION",e[e.FEATURE_NOT_YET_SUPPORTED=4]="FEATURE_NOT_YET_SUPPORTED",e[e.OBJECT_TOO_BIG=5]="OBJECT_TOO_BIG",e[e.PACKAGE_TOO_BIG=6]="PACKAGE_TOO_BIG",e[e.CIRCULAR_OBJECT_OWNERSHIP=7]="CIRCULAR_OBJECT_OWNERSHIP",e[e.INSUFFICIENT_COIN_BALANCE=8]="INSUFFICIENT_COIN_BALANCE",e[e.COIN_BALANCE_OVERFLOW=9]="COIN_BALANCE_OVERFLOW",e[e.PUBLISH_ERROR_NON_ZERO_ADDRESS=10]="PUBLISH_ERROR_NON_ZERO_ADDRESS",e[e.SUI_MOVE_VERIFICATION_ERROR=11]="SUI_MOVE_VERIFICATION_ERROR",e[e.MOVE_PRIMITIVE_RUNTIME_ERROR=12]="MOVE_PRIMITIVE_RUNTIME_ERROR",e[e.MOVE_ABORT=13]="MOVE_ABORT",e[e.VM_VERIFICATION_OR_DESERIALIZATION_ERROR=14]="VM_VERIFICATION_OR_DESERIALIZATION_ERROR",e[e.VM_INVARIANT_VIOLATION=15]="VM_INVARIANT_VIOLATION",e[e.FUNCTION_NOT_FOUND=16]="FUNCTION_NOT_FOUND",e[e.ARITY_MISMATCH=17]="ARITY_MISMATCH",e[e.TYPE_ARITY_MISMATCH=18]="TYPE_ARITY_MISMATCH",e[e.NON_ENTRY_FUNCTION_INVOKED=19]="NON_ENTRY_FUNCTION_INVOKED",e[e.COMMAND_ARGUMENT_ERROR=20]="COMMAND_ARGUMENT_ERROR",e[e.TYPE_ARGUMENT_ERROR=21]="TYPE_ARGUMENT_ERROR",e[e.UNUSED_VALUE_WITHOUT_DROP=22]="UNUSED_VALUE_WITHOUT_DROP",e[e.INVALID_PUBLIC_FUNCTION_RETURN_TYPE=23]="INVALID_PUBLIC_FUNCTION_RETURN_TYPE",e[e.INVALID_TRANSFER_OBJECT=24]="INVALID_TRANSFER_OBJECT",e[e.EFFECTS_TOO_LARGE=25]="EFFECTS_TOO_LARGE",e[e.PUBLISH_UPGRADE_MISSING_DEPENDENCY=26]="PUBLISH_UPGRADE_MISSING_DEPENDENCY",e[e.PUBLISH_UPGRADE_DEPENDENCY_DOWNGRADE=27]="PUBLISH_UPGRADE_DEPENDENCY_DOWNGRADE",e[e.PACKAGE_UPGRADE_ERROR=28]="PACKAGE_UPGRADE_ERROR",e[e.WRITTEN_OBJECTS_TOO_LARGE=29]="WRITTEN_OBJECTS_TOO_LARGE",e[e.CERTIFICATE_DENIED=30]="CERTIFICATE_DENIED",e[e.SUI_MOVE_VERIFICATION_TIMEDOUT=31]="SUI_MOVE_VERIFICATION_TIMEDOUT",e[e.CONSENSUS_OBJECT_OPERATION_NOT_ALLOWED=32]="CONSENSUS_OBJECT_OPERATION_NOT_ALLOWED",e[e.INPUT_OBJECT_DELETED=33]="INPUT_OBJECT_DELETED",e[e.EXECUTION_CANCELED_DUE_TO_CONSENSUS_OBJECT_CONGESTION=34]="EXECUTION_CANCELED_DUE_TO_CONSENSUS_OBJECT_CONGESTION",e[e.ADDRESS_DENIED_FOR_COIN=35]="ADDRESS_DENIED_FOR_COIN",e[e.COIN_TYPE_GLOBAL_PAUSE=36]="COIN_TYPE_GLOBAL_PAUSE",e[e.EXECUTION_CANCELED_DUE_TO_RANDOMNESS_UNAVAILABLE=37]="EXECUTION_CANCELED_DUE_TO_RANDOMNESS_UNAVAILABLE",e[e.MOVE_VECTOR_ELEM_TOO_BIG=38]="MOVE_VECTOR_ELEM_TOO_BIG",e[e.MOVE_RAW_VALUE_TOO_BIG=39]="MOVE_RAW_VALUE_TOO_BIG",e[e.INVALID_LINKAGE=40]="INVALID_LINKAGE",e[e.INSUFFICIENT_FUNDS_FOR_WITHDRAW=41]="INSUFFICIENT_FUNDS_FOR_WITHDRAW",e[e.NON_EXCLUSIVE_WRITE_INPUT_OBJECT_MODIFIED=42]="NON_EXCLUSIVE_WRITE_INPUT_OBJECT_MODIFIED",e[e.TRANSACTION_EXPIRED=43]="TRANSACTION_EXPIRED",e})({}),Gg=(function(e){return e[e.COMMAND_ARGUMENT_ERROR_KIND_UNKNOWN=0]="COMMAND_ARGUMENT_ERROR_KIND_UNKNOWN",e[e.TYPE_MISMATCH=1]="TYPE_MISMATCH",e[e.INVALID_BCS_BYTES=2]="INVALID_BCS_BYTES",e[e.INVALID_USAGE_OF_PURE_ARGUMENT=3]="INVALID_USAGE_OF_PURE_ARGUMENT",e[e.INVALID_ARGUMENT_TO_PRIVATE_ENTRY_FUNCTION=4]="INVALID_ARGUMENT_TO_PRIVATE_ENTRY_FUNCTION",e[e.INDEX_OUT_OF_BOUNDS=5]="INDEX_OUT_OF_BOUNDS",e[e.SECONDARY_INDEX_OUT_OF_BOUNDS=6]="SECONDARY_INDEX_OUT_OF_BOUNDS",e[e.INVALID_RESULT_ARITY=7]="INVALID_RESULT_ARITY",e[e.INVALID_GAS_COIN_USAGE=8]="INVALID_GAS_COIN_USAGE",e[e.INVALID_VALUE_USAGE=9]="INVALID_VALUE_USAGE",e[e.INVALID_OBJECT_BY_VALUE=10]="INVALID_OBJECT_BY_VALUE",e[e.INVALID_OBJECT_BY_MUT_REF=11]="INVALID_OBJECT_BY_MUT_REF",e[e.CONSENSUS_OBJECT_OPERATION_NOT_ALLOWED=12]="CONSENSUS_OBJECT_OPERATION_NOT_ALLOWED",e[e.INVALID_ARGUMENT_ARITY=13]="INVALID_ARGUMENT_ARITY",e[e.INVALID_TRANSFER_OBJECT=14]="INVALID_TRANSFER_OBJECT",e[e.INVALID_MAKE_MOVE_VEC_NON_OBJECT_ARGUMENT=15]="INVALID_MAKE_MOVE_VEC_NON_OBJECT_ARGUMENT",e[e.ARGUMENT_WITHOUT_VALUE=16]="ARGUMENT_WITHOUT_VALUE",e[e.CANNOT_MOVE_BORROWED_VALUE=17]="CANNOT_MOVE_BORROWED_VALUE",e[e.CANNOT_WRITE_TO_EXTENDED_REFERENCE=18]="CANNOT_WRITE_TO_EXTENDED_REFERENCE",e[e.INVALID_REFERENCE_ARGUMENT=19]="INVALID_REFERENCE_ARGUMENT",e[e.INVALID_TX_CONTEXT=20]="INVALID_TX_CONTEXT",e})({}),zg=(function(e){return e[e.PACKAGE_UPGRADE_ERROR_KIND_UNKNOWN=0]="PACKAGE_UPGRADE_ERROR_KIND_UNKNOWN",e[e.UNABLE_TO_FETCH_PACKAGE=1]="UNABLE_TO_FETCH_PACKAGE",e[e.NOT_A_PACKAGE=2]="NOT_A_PACKAGE",e[e.INCOMPATIBLE_UPGRADE=3]="INCOMPATIBLE_UPGRADE",e[e.DIGEST_DOES_NOT_MATCH=4]="DIGEST_DOES_NOT_MATCH",e[e.UNKNOWN_UPGRADE_POLICY=5]="UNKNOWN_UPGRADE_POLICY",e[e.PACKAGE_ID_DOES_NOT_MATCH=6]="PACKAGE_ID_DOES_NOT_MATCH",e})({}),Wg=(function(e){return e[e.TYPE_ARGUMENT_ERROR_KIND_UNKNOWN=0]="TYPE_ARGUMENT_ERROR_KIND_UNKNOWN",e[e.TYPE_NOT_FOUND=1]="TYPE_NOT_FOUND",e[e.CONSTRAINT_NOT_SATISFIED=2]="CONSTRAINT_NOT_SATISFIED",e})({}),Jg=class extends E{constructor(){super("sui.rpc.v2.ExecutionStatus",[{no:1,name:"success",kind:"scalar",opt:!0,T:8},{no:2,name:"error",kind:"message",T:()=>Hg}])}},Bf=new Jg,qg=class extends E{constructor(){super("sui.rpc.v2.ExecutionError",[{no:1,name:"description",kind:"scalar",opt:!0,T:9},{no:2,name:"command",kind:"scalar",opt:!0,T:4,L:0},{no:3,name:"kind",kind:"enum",opt:!0,T:()=>["sui.rpc.v2.ExecutionError.ExecutionErrorKind",Fg]},{no:4,name:"abort",kind:"message",oneof:"errorDetails",T:()=>Yg},{no:5,name:"size_error",kind:"message",oneof:"errorDetails",T:()=>nb},{no:6,name:"command_argument_error",kind:"message",oneof:"errorDetails",T:()=>ub},{no:7,name:"type_argument_error",kind:"message",oneof:"errorDetails",T:()=>pb},{no:8,name:"package_upgrade_error",kind:"message",oneof:"errorDetails",T:()=>fb},{no:9,name:"index_error",kind:"message",oneof:"errorDetails",T:()=>Mf},{no:10,name:"object_id",kind:"scalar",oneof:"errorDetails",T:9},{no:11,name:"coin_deny_list_error",kind:"message",oneof:"errorDetails",T:()=>ib},{no:12,name:"congested_objects",kind:"message",oneof:"errorDetails",T:()=>ab}])}},Hg=new qg,Xg=class extends E{constructor(){super("sui.rpc.v2.MoveAbort",[{no:1,name:"abort_code",kind:"scalar",opt:!0,T:4,L:0},{no:2,name:"location",kind:"message",T:()=>Qg},{no:3,name:"clever_error",kind:"message",T:()=>eb}])}},Yg=new Xg,Zg=class extends E{constructor(){super("sui.rpc.v2.MoveLocation",[{no:1,name:"package",kind:"scalar",opt:!0,T:9},{no:2,name:"module",kind:"scalar",opt:!0,T:9},{no:3,name:"function",kind:"scalar",opt:!0,T:13},{no:4,name:"instruction",kind:"scalar",opt:!0,T:13},{no:5,name:"function_name",kind:"scalar",opt:!0,T:9}])}},Qg=new Zg,Kg=class extends E{constructor(){super("sui.rpc.v2.CleverError",[{no:1,name:"error_code",kind:"scalar",opt:!0,T:4,L:0},{no:2,name:"line_number",kind:"scalar",opt:!0,T:4,L:0},{no:3,name:"constant_name",kind:"scalar",opt:!0,T:9},{no:4,name:"constant_type",kind:"scalar",opt:!0,T:9},{no:5,name:"rendered",kind:"scalar",oneof:"value",T:9},{no:6,name:"raw",kind:"scalar",oneof:"value",T:12}])}},eb=new Kg,tb=class extends E{constructor(){super("sui.rpc.v2.SizeError",[{no:1,name:"size",kind:"scalar",opt:!0,T:4,L:0},{no:2,name:"max_size",kind:"scalar",opt:!0,T:4,L:0}])}},nb=new tb,rb=class extends E{constructor(){super("sui.rpc.v2.IndexError",[{no:1,name:"index",kind:"scalar",opt:!0,T:13},{no:2,name:"subresult",kind:"scalar",opt:!0,T:13}])}},Mf=new rb,sb=class extends E{constructor(){super("sui.rpc.v2.CoinDenyListError",[{no:1,name:"address",kind:"scalar",opt:!0,T:9},{no:2,name:"coin_type",kind:"scalar",opt:!0,T:9}])}},ib=new sb,ob=class extends E{constructor(){super("sui.rpc.v2.CongestedObjects",[{no:1,name:"objects",kind:"scalar",repeat:2,T:9}])}},ab=new ob,cb=class extends E{constructor(){super("sui.rpc.v2.CommandArgumentError",[{no:1,name:"argument",kind:"scalar",opt:!0,T:13},{no:2,name:"kind",kind:"enum",opt:!0,T:()=>["sui.rpc.v2.CommandArgumentError.CommandArgumentErrorKind",Gg]},{no:3,name:"index_error",kind:"message",T:()=>Mf}])}},ub=new cb,lb=class extends E{constructor(){super("sui.rpc.v2.PackageUpgradeError",[{no:1,name:"kind",kind:"enum",opt:!0,T:()=>["sui.rpc.v2.PackageUpgradeError.PackageUpgradeErrorKind",zg]},{no:2,name:"package_id",kind:"scalar",opt:!0,T:9},{no:3,name:"digest",kind:"scalar",opt:!0,T:9},{no:4,name:"policy",kind:"scalar",opt:!0,T:13},{no:5,name:"ticket_id",kind:"scalar",opt:!0,T:9}])}},fb=new lb,db=class extends E{constructor(){super("sui.rpc.v2.TypeArgumentError",[{no:1,name:"type_argument",kind:"scalar",opt:!0,T:13},{no:2,name:"kind",kind:"enum",opt:!0,T:()=>["sui.rpc.v2.TypeArgumentError.TypeArgumentErrorKind",Wg]}])}},pb=new db;var mb=(function(e){return e[e.UNKNOWN=0]="UNKNOWN",e[e.DOES_NOT_EXIST=1]="DOES_NOT_EXIST",e[e.EXISTS=2]="EXISTS",e})({}),hb=(function(e){return e[e.UNKNOWN=0]="UNKNOWN",e[e.DOES_NOT_EXIST=1]="DOES_NOT_EXIST",e[e.OBJECT_WRITE=2]="OBJECT_WRITE",e[e.PACKAGE_WRITE=3]="PACKAGE_WRITE",e[e.ACCUMULATOR_WRITE=4]="ACCUMULATOR_WRITE",e})({}),yb=(function(e){return e[e.ID_OPERATION_UNKNOWN=0]="ID_OPERATION_UNKNOWN",e[e.NONE=1]="NONE",e[e.CREATED=2]="CREATED",e[e.DELETED=3]="DELETED",e})({}),gb=(function(e){return e[e.ACCUMULATOR_OPERATION_UNKNOWN=0]="ACCUMULATOR_OPERATION_UNKNOWN",e[e.MERGE=1]="MERGE",e[e.SPLIT=2]="SPLIT",e})({}),bb=(function(e){return e[e.ACCUMULATOR_VALUE_UNKNOWN=0]="ACCUMULATOR_VALUE_UNKNOWN",e[e.INTEGER=1]="INTEGER",e[e.INTEGER_TUPLE=2]="INTEGER_TUPLE",e[e.EVENT_DIGEST=3]="EVENT_DIGEST",e})({}),Tb=(function(e){return e[e.UNCHANGED_CONSENSUS_OBJECT_KIND_UNKNOWN=0]="UNCHANGED_CONSENSUS_OBJECT_KIND_UNKNOWN",e[e.READ_ONLY_ROOT=1]="READ_ONLY_ROOT",e[e.MUTATE_CONSENSUS_STREAM_ENDED=2]="MUTATE_CONSENSUS_STREAM_ENDED",e[e.READ_CONSENSUS_STREAM_ENDED=3]="READ_CONSENSUS_STREAM_ENDED",e[e.CANCELED=4]="CANCELED",e[e.PER_EPOCH_CONFIG=5]="PER_EPOCH_CONFIG",e})({}),vb=class extends E{constructor(){super("sui.rpc.v2.TransactionEffects",[{no:1,name:"bcs",kind:"message",T:()=>On},{no:2,name:"digest",kind:"scalar",opt:!0,T:9},{no:3,name:"version",kind:"scalar",opt:!0,T:5},{no:4,name:"status",kind:"message",T:()=>Bf},{no:5,name:"epoch",kind:"scalar",opt:!0,T:4,L:0},{no:6,name:"gas_used",kind:"message",T:()=>jf},{no:7,name:"transaction_digest",kind:"scalar",opt:!0,T:9},{no:8,name:"gas_object",kind:"message",T:()=>Pf},{no:9,name:"events_digest",kind:"scalar",opt:!0,T:9},{no:10,name:"dependencies",kind:"scalar",repeat:2,T:9},{no:11,name:"lamport_version",kind:"scalar",opt:!0,T:4,L:0},{no:12,name:"changed_objects",kind:"message",repeat:2,T:()=>Pf},{no:13,name:"unchanged_consensus_objects",kind:"message",repeat:2,T:()=>Ab},{no:14,name:"auxiliary_data_digest",kind:"scalar",opt:!0,T:9},{no:15,name:"unchanged_loaded_runtime_objects",kind:"message",repeat:2,T:()=>pi}])}},Uf=new vb,Eb=class extends E{constructor(){super("sui.rpc.v2.ChangedObject",[{no:1,name:"object_id",kind:"scalar",opt:!0,T:9},{no:2,name:"input_state",kind:"enum",opt:!0,T:()=>["sui.rpc.v2.ChangedObject.InputObjectState",mb,"INPUT_OBJECT_STATE_"]},{no:3,name:"input_version",kind:"scalar",opt:!0,T:4,L:0},{no:4,name:"input_digest",kind:"scalar",opt:!0,T:9},{no:5,name:"input_owner",kind:"message",T:()=>Vr},{no:6,name:"output_state",kind:"enum",opt:!0,T:()=>["sui.rpc.v2.ChangedObject.OutputObjectState",hb,"OUTPUT_OBJECT_STATE_"]},{no:7,name:"output_version",kind:"scalar",opt:!0,T:4,L:0},{no:8,name:"output_digest",kind:"scalar",opt:!0,T:9},{no:9,name:"output_owner",kind:"message",T:()=>Vr},{no:12,name:"accumulator_write",kind:"message",T:()=>Ib},{no:10,name:"id_operation",kind:"enum",opt:!0,T:()=>["sui.rpc.v2.ChangedObject.IdOperation",yb]},{no:11,name:"object_type",kind:"scalar",opt:!0,T:9}])}},Pf=new Eb,wb=class extends E{constructor(){super("sui.rpc.v2.EventDigestEntry",[{no:1,name:"event_index",kind:"scalar",opt:!0,T:4,L:0},{no:2,name:"digest",kind:"scalar",opt:!0,T:9}])}},Sb=new wb,kb=class extends E{constructor(){super("sui.rpc.v2.AccumulatorWrite",[{no:1,name:"address",kind:"scalar",opt:!0,T:9},{no:2,name:"accumulator_type",kind:"scalar",opt:!0,T:9},{no:3,name:"operation",kind:"enum",opt:!0,T:()=>["sui.rpc.v2.AccumulatorWrite.AccumulatorOperation",gb]},{no:4,name:"value_kind",kind:"enum",opt:!0,T:()=>["sui.rpc.v2.AccumulatorWrite.AccumulatorValue",bb]},{no:5,name:"integer_value",kind:"scalar",opt:!0,T:4,L:0},{no:6,name:"integer_tuple",kind:"scalar",repeat:1,T:4,L:0},{no:7,name:"event_digest_value",kind:"message",repeat:2,T:()=>Sb}])}},Ib=new kb,Ob=class extends E{constructor(){super("sui.rpc.v2.UnchangedConsensusObject",[{no:1,name:"kind",kind:"enum",opt:!0,T:()=>["sui.rpc.v2.UnchangedConsensusObject.UnchangedConsensusObjectKind",Tb]},{no:2,name:"object_id",kind:"scalar",opt:!0,T:9},{no:3,name:"version",kind:"scalar",opt:!0,T:4,L:0},{no:4,name:"digest",kind:"scalar",opt:!0,T:9},{no:5,name:"object_type",kind:"scalar",opt:!0,T:9}])}},Ab=new Ob;function Yt(e){return{afterCheckpoint:e.start!=null&&e.start>0n?Number(e.start-1n):void 0,beforeCheckpoint:e.end!=null?Number(e.end):void 0}}function Fr(e,t){return{sentAddress:e?.sender,affectedAddress:e?.affectedAddress,affectedObject:e?.affectedObject,function:e?.function,...Yt(t)}}function Gr(e,t){return{sender:e?.sender,module:e?.emitModule,type:e?.eventType,...Yt(t)}}var Nb={INTERNAL_SERVER_ERROR:"ServerError",REQUEST_TIMEOUT:"ServerError",RESOURCE_EXHAUSTED:"RateLimited"};function ba(e){let t=e.errors??[],n=t.map(r=>r.message).join(`
`);if(t.length>0){let r=t.map(({extensions:s})=>Nb[String(s?.code)]);throw new Ie(n,{reason:r.every(s=>s!==void 0)?r[0]:void 0,cause:t})}if(!e.data)throw new $("Protocol","GraphQL response has no data");return e.data}async function Zt(e,t){return ba(await e.query(t))}function Ta(){return new Ie("No checkpoint has been indexed yet",{reason:"Unavailable"})}async function va(e,t){let n=await Zt(e,{query:yf,signal:t});if(!n.checkpoint)throw Ta();return{chain:n.chainIdentifier,tip:BigInt(n.checkpoint.sequenceNumber)}}var zr=e=>new TextEncoder().encode(e),Wr=e=>new TextDecoder().decode(e);function Lf(e,t,n){return Gs(t,{cursor:zr(e.cursor),itemId:n})}function Vf(e,t){let n=t.options.pollInterval??ea;switch(t.family){case"checkpoints":return t.options.include?.transactions?Rb(e,t.options.include.transactions,n):Cb(e);case"transactions":return Db(e,t);case"events":return xb(e,t)}}function Cb({client:e,subscribe:t}){return{name:"checkpoints",resolveFilter:async()=>{},page:async({range:n,signal:r,...s})=>gi("checkpoints",await Zt(e,{query:gf,variables:{filter:Yt(n),...s},signal:r}),i=>i.checkpoints),subscribe:(n,{after:r,start:s},i)=>bi(t({query:bf,variables:{after:r,...Yt({start:s})},signal:n},i),o=>o.checkpoints),position:(n,r)=>Gs(r),checkpoint:n=>BigInt(n.sequenceNumber),map:({node:n})=>({$kind:"Checkpoint",checkpoint:Ti(n,"Checkpoint stream")})}}var _b=20;function Rb({client:e,subscribe:t},n,r){let s=An(n);async function i(o,a){let c=o.transactions;if(!c)throw new $("Protocol",`Checkpoint ${o.sequenceNumber} has no transactions`);let l=[...c.nodes],{hasNextPage:f,endCursor:m}=c.pageInfo;for(;f;){let g=await Zt(e,{query:If,variables:{atCheckpoint:o.sequenceNumber,after:m,...s},signal:a});if((g.checkpoint?.sequenceNumber??-1)<o.sequenceNumber){await En(r,a);continue}let S=g.transactions;if(!S)throw new $("Protocol","GraphQL transactions page is missing");if(l.push(...S.nodes),f=S.pageInfo.hasNextPage&&S.nodes.length>0,f&&(!S.pageInfo.endCursor||S.pageInfo.endCursor===m))throw new $("Protocol","GraphQL transactions pagination did not advance");m=S.pageInfo.endCursor}let h=[];for(let g of l)h.push(await Ea(e,g,a));return{...o,transactions:{...c,nodes:h}}}return{name:"checkpoints",pageSize:_b,resolveFilter:async()=>{},page:async({range:o,signal:a,...c})=>{let l=gi("checkpoints",await Zt(e,{query:Sf,variables:{filter:Yt(o),...c,...s},signal:a}),m=>m.checkpoints),f=await Promise.all(l.edges.map(async m=>({...m,node:await i(m.node,a)})));return{...l,edges:f}},subscribe:(o,{after:a,start:c},l)=>$f(bi(t({query:kf,variables:{after:a,...Yt({start:c}),...s},signal:o},l),f=>f.checkpoints),f=>i(f,o)),position:(o,a)=>Gs(a),checkpoint:o=>BigInt(o.sequenceNumber),map:({node:o})=>({$kind:"Checkpoint",checkpoint:{...Ti(o,"Checkpoint stream"),transactions:o.transactions.nodes.map(a=>Ff(a,n))}})}}async function*$f(e,t){for await(let n of e)yield n.node?{...n,node:await t(n.node)}:n}function Ea(e,t,n){let r=async(s,i)=>{let o=await s;if(!o.transaction)throw new Ie(`Transaction ${i} is not indexed yet`,{reason:"Unavailable"});return o};return Sa(t,{events:s=>r(Zt(e,{query:yi,variables:s,signal:n}),s.digest),objectChanges:s=>r(Zt(e,{query:hi,variables:s,signal:n}),s.digest)})}function Ff(e,t){if(!e.effects?.status)throw new $("Protocol",`Transaction ${e.digest} has no effects`);return lr(e,t)}function Db({client:e,subscribe:t,mvr:n},{options:r}){let s=An(r.include),i;return{name:"transactions",async resolveFilter(o){return i=r.filter&&await $s(n,r.filter,o),i},page:async({range:o,signal:a,...c})=>{let l=gi("transactions",await Zt(e,{query:Ef,variables:{filter:Fr(i,o),...c,...s},signal:a}),m=>m.transactions),f=[];for(let m of l.edges)f.push({...m,node:await Ea(e,m.node,a)});return{...l,edges:f}},subscribe:(o,{after:a,start:c},l)=>$f(bi(t({query:wf,variables:{filter:Fr(i,{start:c}),after:a,...s},signal:o},l),f=>f.transactions),f=>Ea(e,f,o)),position:(o,a)=>Lf(o,a,o.node.digest),checkpoint:o=>zf(o.effects?.checkpoint),map:({node:o})=>({$kind:"Transaction",transaction:Ff(o,r.include)})}}function xb({client:e,subscribe:t,mvr:n},{options:r}){let s;return{name:"events",async resolveFilter(i){return s=r.filter&&await Fs(n,r.filter,i),s},page:async({range:i,signal:o,...a})=>gi("events",await Zt(e,{query:Tf,variables:{filter:Gr(s,i),...a},signal:o}),c=>c.events),subscribe:(i,{after:o,start:a},c)=>bi(t({query:vf,variables:{filter:Gr(s,{start:a}),after:o},signal:i},c),l=>l.events),position:(i,o)=>Lf(i,o,`${jb(i.node)}:${i.node.sequenceNumber}`),checkpoint:i=>zf(i.transaction?.effects?.checkpoint),map:({node:i,checkpoint:o})=>({$kind:"Event",event:wa(i,o.toString(),"Event stream")})}}function Gf(e,t){let n=e.checkpoint(t.node);if(n===null)throw new $("Protocol",`${e.name} page item has no checkpoint`);return{position:e.position(t,n),item:{node:t.node,checkpoint:n}}}function zf(e){return e?BigInt(e.sequenceNumber):null}function jb(e){let t=e.transaction?.digest;if(!t)throw new $("Protocol","Event has no transaction digest");return t}function gi(e,t,n){let r=n(t);if(!r)throw new $("Protocol",`GraphQL ${e} connection is missing`);if(t.checkpoint===void 0)throw new $("Protocol",`GraphQL ${e} page has no checkpoint`);if(!t.checkpoint)throw Ta();return{...r,viewedAt:BigInt(t.checkpoint.sequenceNumber)}}async function*bi(e,t){for await(let n of e){let r=t(ba(n));if(!r)throw new $("Protocol","GraphQL subscription response has no edge");yield{cursor:r.cursor,node:r.node??null}}}function Wf(e,t,n,r){return{[Symbol.asyncIterator]:()=>Bb(e,qf(t),n,r)}}function Jf(e){let{after:t,start:n}=qf(e);return t!==void 0||n!==void 0&&n>0n}function qf(e){if(!e)return{};if("checkpoint"in e)return{start:e.checkpoint};let{kind:t,cursor:n,checkpoint:r}=e.position;return n?{after:Wr(n)}:{start:t==="Item"?r+1n:r}}async function*Bb(e,t,n,r){let s=e.subscribe(n,t,r)[Symbol.asyncIterator]();try{for(let i=await s.next();!i.done;i=await s.next()){let{node:o,cursor:a}=i.value;if(o===null){yield{$kind:"Progress",position:zs(zr(a))};continue}let c=e.checkpoint(o);if(c===null)throw new $("Protocol",`Live ${e.name} item has no checkpoint`);yield{$kind:"Item",position:e.position({cursor:a,node:o},c),item:{node:o,checkpoint:c}}}}finally{await s.return?.()}}var Mb=50;async function*Hf(e,t){let{order:n,range:r,signal:s}=t,i=e.pageSize??Mb,o=n==="descending",a=await e.page({range:r,...o?{last:i}:{first:i},after:t.after&&Wr(t.after),before:t.before&&Wr(t.before),signal:s});if(o&&r.end!==void 0&&a.viewedAt<r.end-1n)return{next:{more:!1},notIndexed:!0};let c=o?[...a.edges].reverse():a.edges;for(let h of c)yield Gf(e,h);let{pageInfo:l}=a,f=o?l.hasPreviousPage:l.hasNextPage,m=o?l.startCursor:l.endCursor;return{next:{more:f,cursor:m===null?void 0:zr(m)},covered:o?void 0:a.viewedAt}}function Xf(e,t){return Pb(e.client,Vf(e,t))}function Pb(e,t){return{transport:"graphql",family:t.name,live:"resume",canResume:Jf,async initialize(n){let r=await t.resolveFilter(n),s=await va(e,n);return{chain:s.chain,filter:r,indexedTip:s.tip}},async indexedTip(n){return(await va(e,n)).tip},fetchPage:n=>Hf(t,n),subscribe:(n,r,s)=>Wf(t,n,r,s),mapItem:n=>t.map(n),retryReason:n=>n instanceof Ie?n.reason:void 0}}var Ub=40,wt,Jr,ce,Ee,Oa,Kf,ed=(Kf=class extends ol{constructor({graphqlClient:t,mvr:n,restrictedMoveCalls:r,subscribe:s}){super({network:t.network,base:t,mvr:n,restrictedMoveCalls:r});C(this,ce);C(this,wt);C(this,Jr);w(this,wt,t),w(this,Jr,s)}createLedgerStreamAdapter(t){return Xf({client:d(this,wt),subscribe:d(this,Jr),mvr:this.mvr},t)}async getObjects(t){let n=Kt(t.objectIds,Ub),r=[];for(let s of n){let i=await k(this,ce,Ee).call(this,{query:hf,signal:t.signal,variables:{objectKeys:s.map(o=>({address:o})),includeContent:t.include?.content??!1,includePreviousTransaction:t.include?.previousTransaction??!1,includeObjectBcs:t.include?.objectBcs??!1,includeJson:t.include?.json??!1,includeDisplay:t.include?.display??!1}},o=>o.multiGetObjects);r.push(...s.map(o=>({objectId:o,normalized:N(o)})).map(({objectId:o,normalized:a})=>i.find(c=>c?.address===a)??new Ar("notFound",`Object ${a} not found`,{reason:"notFound",objectId:o})).map(o=>{if(o instanceof Ar)return o;let a=o.asMoveObject?.contents?.bcs?F(o.asMoveObject.contents.bcs):void 0,c=o.objectBcs?F(o.objectBcs):void 0,l;o.asMovePackage?l="package":o.asMoveObject?.contents?.type?.repr?l=o.asMoveObject.contents.type.repr:l="";let f=t.include?.json?o.asMoveObject?.contents?.json?o.asMoveObject.contents.json:null:void 0,m=Yf(t.include?.display,o.asMoveObject?.contents?.display);return{objectId:o.address,version:o.version?.toString(),digest:o.digest,owner:ka(o.owner),type:l,content:a,previousTransaction:o.previousTransaction?.digest??void 0,objectBcs:c,json:f,display:m}}))}return{objects:r}}async listOwnedObjects(t){let n=await k(this,ce,Ee).call(this,{query:mf,signal:t.signal,variables:{owner:t.owner,limit:t.limit,cursor:t.cursor,filter:t.type?{type:(await this.mvr.resolveType({type:t.type,signal:t.signal})).type}:void 0,includeContent:t.include?.content??!1,includePreviousTransaction:t.include?.previousTransaction??!1,includeObjectBcs:t.include?.objectBcs??!1,includeJson:t.include?.json??!1,includeDisplay:t.include?.display??!1}},r=>r.address?.objects);return{objects:n.nodes.map(r=>({objectId:r.address,version:r.version?.toString(),digest:r.digest,owner:ka(r.owner),type:r.contents?.type?.repr,content:r.contents?.bcs?F(r.contents.bcs):void 0,previousTransaction:r.previousTransaction?.digest??void 0,objectBcs:r.objectBcs?F(r.objectBcs):void 0,json:t.include?.json?r.contents?.json?r.contents.json:null:void 0,display:Yf(t.include?.display,r.contents?.display)})),hasNextPage:n.pageInfo.hasNextPage,cursor:n.pageInfo.endCursor??null}}async listCoins(t){let n=t.coinType??zn,r=await k(this,ce,Ee).call(this,{query:sf,signal:t.signal,variables:{owner:t.owner,cursor:t.cursor,first:t.limit,type:`0x2::coin::Coin<${(await this.mvr.resolveType({type:n,signal:t.signal})).type}>`}},s=>s.address?.objects);return{cursor:r.pageInfo.endCursor??null,hasNextPage:r.pageInfo.hasNextPage,objects:r.nodes.map(s=>({objectId:s.address,version:s.version?.toString(),digest:s.digest,owner:ka(s.owner),type:s.contents?.type?.repr,balance:s.contents?.json?.balance}))}}async getBalance(t){let n=t.coinType??zn,r=await k(this,ce,Ee).call(this,{query:tf,signal:t.signal,variables:{owner:t.owner,coinType:(await this.mvr.resolveType({type:n,signal:t.signal})).type}},o=>o.address?.balance),s=BigInt(r.addressBalance??"0"),i=BigInt(r.totalBalance??"0")-s;return{balance:{coinType:r.coinType?.repr??n,balance:r.totalBalance??"0",coinBalance:i.toString(),addressBalance:s.toString()}}}async getCoinMetadata(t){let n=(await this.mvr.resolveType({type:t.coinType,signal:t.signal})).type,{data:r,errors:s}=await d(this,wt).query({query:rf,signal:t.signal,variables:{coinType:n}});return fr(s),r?.coinMetadata?{coinMetadata:{id:r.coinMetadata.address,decimals:r.coinMetadata.decimals,name:r.coinMetadata.name,symbol:r.coinMetadata.symbol,description:r.coinMetadata.description,iconUrl:r.coinMetadata.iconUrl??null}}:{coinMetadata:null}}async listBalances(t){let n=await k(this,ce,Ee).call(this,{query:ef,signal:t.signal,variables:{owner:t.owner,limit:t.limit,cursor:t.cursor}},r=>r.address?.balances);return{cursor:n.pageInfo.endCursor??null,hasNextPage:n.pageInfo.hasNextPage,balances:n.nodes.map(r=>{let s=BigInt(r.addressBalance??"0"),i=BigInt(r.totalBalance??"0")-s;return{coinType:r.coinType?.repr,balance:r.totalBalance,coinBalance:i.toString(),addressBalance:s.toString()}})}}async getTransaction(t){let n=await k(this,ce,Ee).call(this,{query:Nf,signal:t.signal,variables:{digest:t.digest,...An(t.include)}},r=>r.transaction,()=>new qc("notFound",t.digest));return lr(await k(this,ce,Oa).call(this,n,t.signal),t.include)}async executeTransaction(t){return lr((await k(this,ce,Ee).call(this,{query:Af,signal:t.signal,variables:{transactionDataBcs:Q(t.transaction),signatures:t.signatures,...An(t.include)}},n=>n.executeTransaction)).effects?.transaction,t.include)}async simulateTransaction(t){t.transaction instanceof Uint8Array||await t.transaction.prepareForSerialization({client:this});let n=t.doGasSelection??(t.transaction instanceof Uint8Array?_u(t.transaction):t.transaction.getData().gasData.payment?.length===0),r=await k(this,ce,Ee).call(this,{query:Of,signal:t.signal,variables:{transaction:t.transaction instanceof Uint8Array?{bcs:{value:Q(t.transaction)}}:zl(t.transaction),...An(t.include),includeCommandResults:t.include?.commandResults??!1,doGasSelection:n,checksEnabled:t.checksEnabled??!0}},a=>a.simulateTransaction),s=lr(r.effects?.transaction,t.include),i=Ru(r.effects?.transaction?.effects?.gasEffects?.gasObject?.address),o=t.include?.commandResults&&r.outputs?r.outputs.map(a=>({returnValues:(a.returnValues??[]).map(c=>({bcs:c.value?.bcs?F(c.value.bcs):null})),mutatedReferences:(a.mutatedReferences??[]).map(c=>({bcs:c.value?.bcs?F(c.value.bcs):null}))})):void 0;return s.$kind==="Transaction"?{$kind:"Transaction",Transaction:s.Transaction,commandResults:o,gasPaymentMocked:i}:{$kind:"FailedTransaction",FailedTransaction:s.FailedTransaction,commandResults:o,gasPaymentMocked:i}}async getReferenceGasPrice(t){return{referenceGasPrice:await k(this,ce,Ee).call(this,{query:lf,signal:t?.signal},n=>n.epoch?.referenceGasPrice)??""}}async getProtocolConfig(t){let n=await k(this,ce,Ee).call(this,{query:uf,signal:t?.signal},i=>i.epoch?.protocolConfigs),r={};for(let i of n?.featureFlags??[])r[i.key]=i.value;let s={};for(let i of n?.configs??[])s[i.key]=i.value??null;return{protocolConfig:{protocolVersion:n?.protocolVersion?.toString()??null,featureFlags:r,attributes:s}}}async getCurrentSystemState(t){let n=await k(this,ce,Ee).call(this,{query:of,signal:t?.signal},i=>i.epoch);if(!n)throw new Error("Epoch data not found in response");let r=n.startTimestamp?new Date(n.startTimestamp).getTime().toString():null,s=n.systemState?.json;return{systemState:{systemStateVersion:s?.system_state_version?.toString()??null,epoch:n.epochId?.toString()??null,protocolVersion:n.protocolConfigs?.protocolVersion?.toString()??null,referenceGasPrice:n.referenceGasPrice??null,epochStartTimestampMs:r,safeMode:s?.safe_mode??!1,safeModeStorageRewards:s?.safe_mode_storage_rewards??null,safeModeComputationRewards:s?.safe_mode_computation_rewards??null,safeModeStorageRebates:s?.safe_mode_storage_rebates?.toString()??null,safeModeNonRefundableStorageFee:s?.safe_mode_non_refundable_storage_fee?.toString()??null,parameters:{epochDurationMs:s?.parameters?.epoch_duration_ms?.toString()??null,stakeSubsidyStartEpoch:s?.parameters?.stake_subsidy_start_epoch?.toString()??null,maxValidatorCount:s?.parameters?.max_validator_count?.toString()??null,minValidatorJoiningStake:s?.parameters?.min_validator_joining_stake?.toString()??null,validatorLowStakeThreshold:s?.parameters?.validator_low_stake_threshold?.toString()??null,validatorLowStakeGracePeriod:s?.parameters?.validator_low_stake_grace_period?.toString()??null},storageFund:{totalObjectStorageRebates:s?.storage_fund?.total_object_storage_rebates??null,nonRefundableBalance:s?.storage_fund?.non_refundable_balance??null},stakeSubsidy:{balance:s?.stake_subsidy?.balance??null,distributionCounter:s?.stake_subsidy?.distribution_counter?.toString()??null,currentDistributionAmount:s?.stake_subsidy?.current_distribution_amount?.toString()??null,stakeSubsidyPeriodLength:s?.stake_subsidy?.stake_subsidy_period_length?.toString()??null,stakeSubsidyDecreaseRate:s?.stake_subsidy?.stake_subsidy_decrease_rate??null}}}}async listDynamicFields(t){let n=t.include?.value??!1,r=await k(this,ce,Ee).call(this,{query:af,signal:t.signal,variables:{parentId:t.parentId,first:t.limit,cursor:t.cursor,includeValue:n}},s=>s.address?.dynamicFields);return{dynamicFields:r.nodes.map(s=>{let i=s.name?.type?.repr,o=s.value?.__typename==="MoveObject",a=s.value?.__typename==="MoveObject"?s.value.contents?.type?.repr:s.value?.type?.repr,c=o?`0x2::dynamic_field::Field<0x2::dynamic_object_field::Wrapper<${i}>,0x2::object::ID>`:`0x2::dynamic_field::Field<${i},${a}>`,l;if(n){let f=s.value?.__typename==="MoveObject"?s.value.contents?.bcs:s.value?.__typename==="MoveValue"?s.value.bcs:null;if(f==null)throw new Error(`Missing value for dynamic field ${s.address}`);l={type:a,bcs:F(f)}}return{$kind:o?"DynamicObject":"DynamicField",fieldId:s.address,type:ie(c),name:{type:i,bcs:F(s.name?.bcs)},valueType:a,childId:s.value?.__typename==="MoveObject"?s.value.address:void 0,value:l}}),cursor:r.pageInfo.endCursor??null,hasNextPage:r.pageInfo.hasNextPage}}async listTransactions(t){let{descending:n,after:r,before:s,limit:i}=Ls(t),o=Vs(t),a=Fr(t.filter?await $s(this.mvr,t.filter,t.signal):void 0,o),c=await k(this,ce,Ee).call(this,{query:Cf,signal:t.signal,variables:{filter:a,first:n?void 0:i,after:r,last:n?i:void 0,before:s,...An(t.include)}},m=>m.transactions),l=c.edges.map(m=>m.node);n&&l.reverse();let f=[];for(let m of l)f.push(lr(await k(this,ce,Oa).call(this,m,t.signal),t.include));return{transactions:f,...Ia(c,n)}}async listEvents(t){let{descending:n,after:r,before:s,limit:i}=Ls(t),o=Vs(t),a=Gr(t.filter?await Fs(this.mvr,t.filter,t.signal):void 0,o),c=await k(this,ce,Ee).call(this,{query:ff,signal:t.signal,variables:{filter:a,first:n?void 0:i,after:r,last:n?i:void 0,before:s}},f=>f.events),l=c.edges.map(f=>f.node);return n&&l.reverse(),{events:l.map(f=>{let m=f.transaction?.effects?.checkpoint?.sequenceNumber;return wa(f,m==null?null:String(m),"listEvents")}),...Ia(c,n)}}async listCheckpoints(t){let{descending:n,after:r,before:s,limit:i}=Ls(t),o=Yt(Vs(t)),a=await k(this,ce,Ee).call(this,{query:Kl,signal:t.signal,variables:{filter:o,first:n?void 0:i,after:r,last:n?i:void 0,before:s}},l=>l.checkpoints),c=a.edges.map(l=>l.node);return n&&c.reverse(),{checkpoints:c.map(l=>Ti(l,"listCheckpoints")),...Ia(a,n)}}async verifySignature(t){let{intentScope:n,message:r,address:s,checkAddressAliases:i}=ju(t),o=xu(t.signature);if(!o)return{valid:!1,reason:"Cannot parse signature"};let{data:a,errors:c}=await d(this,wt).query({query:Rf,signal:t.signal,variables:{message:Q(r),signature:Q(o),intentScope:n==="TransactionData"?ga.TransactionData:ga.PersonalMessage,author:s,checkAddressAliases:i}}),l=c?.find(m=>m.path?.[0]==="verifySignature"&&m.extensions?.code==="BAD_USER_INPUT");if(l)return{valid:!1,reason:l.message};fr(c);let f=a?.verifySignature?.success;if(typeof f!="boolean")throw new Error("The node returned no signature verification verdict");return f?{valid:!0}:{valid:!1,reason:"Signature is not valid"}}async defaultNameServiceName(t){let{data:n,errors:r}=await d(this,wt).query({query:df,signal:t.signal,variables:{address:t.address}});return fr(r),{data:{name:n?.address?.defaultNameRecord?.domain??null}}}async resolveNameServiceAddress(t){let{data:n,errors:r}=await d(this,wt).query({query:pf,signal:t.signal,variables:{name:t.name}});return fr(r),{address:n?.address?.address??null}}async getMoveFunction(t){let n=await k(this,ce,Ee).call(this,{query:cf,signal:t.signal,variables:{package:(await this.mvr.resolvePackage({package:t.packageId,signal:t.signal})).package,module:t.moduleName,function:t.name}},s=>s.package?.module?.function),r="unknown";switch(n.visibility){case"PUBLIC":r="public";break;case"PRIVATE":r="private";break;case"FRIEND":r="friend";break}return{function:{packageId:N(t.packageId),moduleName:t.moduleName,name:n.name,visibility:r,isEntry:n.isEntry??!1,typeParameters:n.typeParameters?.map(({constraints:s})=>({isPhantom:!1,constraints:s.map(i=>{switch(i){case"COPY":return"copy";case"DROP":return"drop";case"STORE":return"store";case"KEY":return"key";default:return"unknown"}})??[]}))??[],parameters:n.parameters?.map(s=>Qf(s.signature))??[],returns:n.return?.map(({signature:s})=>Qf(s))??[]}}}async getChainIdentifier(t){let n=this.cache.read(["chainIdentifier"],async()=>{let r=await k(this,ce,Ee).call(this,{query:nf},s=>s.checkpoint);if(!r?.digest)throw new Error("Genesis checkpoint digest not found");return{chainIdentifier:r.digest}});return Cr(Promise.resolve(n),t?.signal)}resolveTransactionPlugin(){let t=d(this,wt);return async function(r,s,i){let o=r.snapshot();o.sender||(o.sender="0x0000000000000000000000000000000000000000000000000000000000000000");let a=ma(o),c=ur.toJson(a),l=!s.onlyTransactionKind&&(o.gasData.budget==null||o.gasData.payment==null),{data:f,errors:m}=await t.query({query:_f,variables:{transaction:c,doGasSelection:l,checksEnabled:!s.onlyTransactionKind}});fr(m);let h=f?.simulateTransaction?.effects?.transaction?.effects;if(!s.onlyTransactionKind&&h?.status===ya.Failure){let O=rd(h.executionError);throw new As(`Transaction resolution failed: ${O?.message??"Transaction failed"}`,{executionError:O})}let g=f?.simulateTransaction?.effects?.transaction?.transactionBcs;if(!g)throw new Error("simulateTransaction did not return resolved transaction data");let S=Ot.fromBytes(F(g)).snapshot();return s.onlyTransactionKind?r.applyResolvedData({...S,sender:null,gasData:{budget:null,owner:null,payment:null,price:null},expiration:null}):r.applyResolvedData(S),await Df({transactionData:r,client:t,epoch:h?.epoch?.epochId,originalTransactionData:o,isTransactionKindOnly:!!s.onlyTransactionKind,doGasSelection:l}),await i()}}},wt=new WeakMap,Jr=new WeakMap,ce=new WeakSet,Ee=async function(t,n,r){let{data:s,errors:i}=await d(this,wt).query(t);fr(i);let o=s&&(n?n(s):s);if(o==null)throw r?.()??new Error("Missing response data");return o},Oa=function(t,n){return Sa(t,{events:r=>k(this,ce,Ee).call(this,{query:yi,variables:r,signal:n}),objectChanges:r=>k(this,ce,Ee).call(this,{query:hi,variables:r,signal:n})})},Kf);function Yf(e,t){if(e)return t?{output:t.output??null,errors:t.errors??null}:null}function fr(e){if(!e||e.length===0)return;let t=e.map(n=>new Lb(n));throw t.length===1?t[0]:new AggregateError(t)}var Lb=class extends Error{constructor(e){super(e.message),this.locations=e.locations}};function ka(e){switch(e.__typename){case"AddressOwner":return{$kind:"AddressOwner",AddressOwner:e.address?.address};case"ConsensusAddressOwner":return{$kind:"ConsensusAddressOwner",ConsensusAddressOwner:{owner:e?.address?.address,startVersion:String(e.startVersion)}};case"ObjectOwner":return{$kind:"ObjectOwner",ObjectOwner:e.address?.address};case"Immutable":return{$kind:"Immutable",Immutable:!0};case"Shared":return{$kind:"Shared",Shared:{initialSharedVersion:String(e.initialSharedVersion)}}}}function Ti(e,t){let n=e.timestamp?Date.parse(e.timestamp):NaN,r=e.epoch?.epochId;if(!e.digest||Number.isNaN(n)||r==null)throw new Error(`${t} response is missing expected checkpoint fields`);return{sequenceNumber:String(e.sequenceNumber),digest:e.digest,epoch:String(r),timestampMs:n}}function td(e,t){let n=e.transactionModule?.package?.address,r=e.transactionModule?.name,s=e.contents?.type?.repr;if(!n||!r||!s)throw new Error(`${t} response is missing expected event fields`);return{packageId:N(n),module:r,sender:N(e.sender?.address??"0x0"),eventType:ie(s),bcs:e.contents?.bcs?F(e.contents.bcs):new Uint8Array,json:e.contents?.json??null}}function wa(e,t,n){let r=e.transaction?.digest;if(!r||t==null)throw new Error(`${n} response is missing expected event fields`);return{...td(e,n),checkpoint:t,transactionDigest:r,eventIndex:e.sequenceNumber}}function An(e={}){return{includeTransaction:e.transaction??!1,includeEffects:e.effects??!1,includeEvents:e.events??!1,includeBalanceChanges:e.balanceChanges??!1,includeObjectTypes:e.objectTypes??!1,includeBcs:e.bcs??!1}}var Vb=50;async function Sa(e,t){let n=e.effects,r=a=>a?.nodes.length===Vb;if(!r(n?.events)&&!r(n?.objectChanges))return e;let{digest:s}=e,[i,o]=await Promise.all([r(n.events)?Zf(s,async a=>(await t.events({digest:s,after:a})).transaction?.effects?.events):n.events,r(n.objectChanges)?Zf(s,async a=>(await t.objectChanges({digest:s,after:a})).transaction?.effects?.objectChanges):n.objectChanges]);return{...e,effects:{...n,events:i,objectChanges:o}}}async function Zf(e,t){let n=[],r=null;for(;;){let s=await t(r);if(!s)throw new Error(`Missing a page of transaction ${e}`);if(n.push(...s.nodes),!s.pageInfo.hasNextPage||s.nodes.length===0)return{nodes:n};r=s.pageInfo.endCursor??null}}function lr(e,t){let n={};if(t?.objectTypes){let l=e.effects?.effectsJson;l&&Uf.fromJson(l,{ignoreUnknownFields:!0}).changedObjects?.forEach(m=>{m.objectId&&m.objectType&&(n[m.objectId]=m.objectType)});let f=e.effects?.objectChanges?.nodes;if(f)for(let m of f){let h=m.outputState?.asMoveObject?.contents?.type?.repr;m.address&&h&&(n[m.address]=h)}}let r;if(t?.balanceChanges){let l=e.effects?.balanceChangesJson;Array.isArray(l)?r=l.map(f=>{let m=xf.fromJson(f,{ignoreUnknownFields:!0});return{coinType:m.coinType,address:m.address,amount:m.amount}}):r=[]}let s=e.effects?.status===ya.Success?{success:!0,error:null}:{success:!1,error:rd(e.effects?.executionError)},i;if(t?.transaction){if(!e.transactionJson)throw new Error("Transaction data is required but missing from GraphQL response");i=Yl(ur.fromJson(nd(ur,e.transactionJson),{ignoreUnknownFields:!0}))}let o=t?.bcs&&e.transactionBcs?F(e.transactionBcs):void 0,a=e.effects?.timestamp?Date.parse(e.effects.timestamp):null,c={digest:e.digest,sender:N(e.sender?.address??"0x0"),status:s,effects:t?.effects?Du(F(e.effects?.effectsBcs)):void 0,epoch:e.effects?.epoch?.epochId?.toString()??null,timestampMs:a!==null&&!Number.isNaN(a)?a:null,checkpoint:e.effects?.checkpoint?.sequenceNumber?.toString()??null,objectTypes:t?.objectTypes?n:void 0,transaction:i,bcs:o,signatures:e.signatures.map(l=>l.signatureBytes),balanceChanges:r,events:t?.events?e.effects?.events?.nodes.map(l=>td(l,"Transaction"))??[]:void 0};return s.success?{$kind:"Transaction",Transaction:c,FailedTransaction:void 0}:{$kind:"FailedTransaction",Transaction:void 0,FailedTransaction:c}}function nd(e,t){if(!kn(t)||e.typeName.startsWith("google.protobuf."))return t;let n={...t};for(let r of e.fields){let s=r.jsonName in t?r.jsonName:r.localName,i=t[s];if(i==null)continue;let o=a=>r.kind==="message"?nd(r.T(),a):r.kind==="enum"&&typeof a=="string"&&!$b(r.T(),a)?-1:a;n[s]=Array.isArray(i)?i.map(o):o(i)}return n}function $b([,e,t],n){return typeof e[t&&n.startsWith(t)?n.slice(t.length):n]=="number"}function Qf(e){let t=null;return e.ref==="&"?t="immutable":e.ref==="&mut"&&(t="mutable"),{reference:t,body:Aa(e.body)}}function rd(e){let t=Fb(e),n=e?.message?.match(/in (\d+)\w* command/),r=n?parseInt(n[1],10)-1:void 0;if(t==="MoveAbort"&&e?.abortCode!=null){let s=Gb(e),i=zb(e);return{$kind:"MoveAbort",message:Lo({command:r,location:s?{package:s.package,module:s.module,functionName:s.functionName,instruction:s.instruction}:void 0,abortCode:e.abortCode,cleverError:i?{lineNumber:i.lineNumber,constantName:i.constantName,value:i.value}:void 0}),command:r,MoveAbort:{abortCode:e.abortCode,location:s,cleverError:i}}}return{$kind:"Unknown",message:e?.message??"Transaction failed",command:r,Unknown:null}}function Fb(e){return e?.abortCode!=null?"MoveAbort":e?.message?.match(/^(\w+)/)?.[1]??"Unknown"}function Gb(e){if(e.module?.package?.address&&e.module?.name)return{package:e.module?.package?.address,module:e.module?.name,functionName:e.function?.name,instruction:e.instructionOffset??void 0}}function zb(e){if(e.sourceLineNumber==null)return;let t=BigInt(e.abortCode);return{errorCode:t<=255n?Number(t):void 0,constantName:e.identifier??void 0,value:e.constant??void 0,lineNumber:e.sourceLineNumber??void 0}}function Aa(e){switch(e){case"address":return{$kind:"address"};case"bool":return{$kind:"bool"};case"u8":return{$kind:"u8"};case"u16":return{$kind:"u16"};case"u32":return{$kind:"u32"};case"u64":return{$kind:"u64"};case"u128":return{$kind:"u128"};case"u256":return{$kind:"u256"}}if(typeof e=="string")throw new Error(`Unknown type: ${e}`);if("vector"in e)return{$kind:"vector",vector:Aa(e.vector)};if("datatype"in e)return{$kind:"datatype",datatype:{typeName:`${N(e.datatype.package)}::${e.datatype.module}::${e.datatype.type}`,typeParameters:e.datatype.typeParameters.map(t=>Aa(t))}};if("typeParameter"in e)return{$kind:"typeParameter",index:e.typeParameter};throw new Error(`Unknown type: ${JSON.stringify(e)}`)}function Ia(e,t){let{pageInfo:n}=e,r=t?[...e.edges].reverse():e.edges,s=(t?n.startCursor:n.endCursor)??null,i=s!==null&&(t?n.hasPreviousPage:n.hasNextPage);return{hasNextPage:i,startCursor:r[0]?.cursor??null,endCursor:i?s:r.at(-1)?.cursor??null}}var sd=/[\r\n]/g,qr,pn,Nn,dr,Cn,_n,pr,Rn,ad,Na,id,od=(id=class{constructor(e){C(this,Rn);C(this,qr);C(this,pn,"");C(this,Nn,!1);C(this,dr,!1);C(this,Cn,"");C(this,_n,[]);C(this,pr,0);w(this,qr,e)}*feed(e){let t=0;for(d(this,dr)&&e.length>0&&(w(this,dr,!1),e[0]===`
`&&(t=1));t<e.length;){d(this,pn)===""&&e[t]===":"&&w(this,Nn,!0),sd.lastIndex=t;let n=sd.exec(e),r=n?n.index:e.length;if(d(this,Nn)||w(this,pn,d(this,pn)+e.slice(t,r)),!n){k(this,Rn,Na).call(this);return}let s=d(this,pn),i=d(this,Nn);if(w(this,pn,""),w(this,Nn,!1),t=r+1,e[r]==="\r"&&(t===e.length?w(this,dr,!0):e[t]===`
`&&t++),i)continue;let o=k(this,Rn,ad).call(this,s);o&&(yield o)}}},qr=new WeakMap,pn=new WeakMap,Nn=new WeakMap,dr=new WeakMap,Cn=new WeakMap,_n=new WeakMap,pr=new WeakMap,Rn=new WeakSet,ad=function(e){if(e===""){let s=d(this,_n).length>0||d(this,Cn)?{event:d(this,Cn),data:d(this,_n).join(`
`)}:void 0;return w(this,Cn,""),w(this,_n,[]),w(this,pr,0),s}w(this,pr,d(this,pr)+(e.length+1)),k(this,Rn,Na).call(this);let t=e.indexOf(":"),n=t===-1?e:e.slice(0,t),r=t===-1?"":e.slice(t+1);r[0]===" "&&(r=r.slice(1)),n==="event"?w(this,Cn,r):n==="data"&&d(this,_n).push(r)},Na=function(){if(d(this,pr)+d(this,pn).length>d(this,qr))throw new Ie("GraphQL SSE message is too large")},id);var Wb=16*1024*1024;async function*cd(e,t,n){if(t.aborted&&(Yn(e.body),t.throwIfAborted()),!e.ok)throw Yn(e.body),new Ie(`GraphQL subscription failed: ${e.statusText} (${e.status})`,{reason:Wn(e.status)});if(e.headers.get("content-type")?.split(";",1)[0].trim().toLowerCase()!=="text/event-stream"||!e.body)throw Yn(e.body),new Ie("GraphQL subscription requires a text/event-stream response");n?.();let r=e.body.getReader(),s=new TextDecoder,i=new od(Wb),o=()=>{Yn(r,t.reason)};t.addEventListener("abort",o,{once:!0});try{for(;;){let a;try{a=await r.read()}catch(c){throw t.throwIfAborted(),new Ie("GraphQL subscription body could not be read",{reason:"Unavailable",cause:c})}t.throwIfAborted();for(let c of i.feed(s.decode(a.value,{stream:!a.done}))){if(t.throwIfAborted(),c.event==="complete")return;if(c.event&&c.event!=="next"&&c.event!=="message")continue;let l;try{l=JSON.parse(c.data)}catch(f){throw new Ie("Invalid GraphQL subscription response",{cause:f})}yield l}if(a.done)return}}finally{t.removeEventListener("abort",o),Yn(r),r.releaseLock()}}function ud(e){return vi(e,[])}function vi(e,t){switch(typeof e){case"string":return JSON.stringify(e);case"function":return e.name?`[function ${e.name}]`:"[function]";case"object":return Jb(e,t);default:return String(e)}}function Jb(e,t){if(e===null)return"null";if(t.includes(e))return"[Circular]";let n=[...t,e];if(qb(e)){let r=e.toJSON();if(r!==e)return typeof r=="string"?r:vi(r,n)}else if(Array.isArray(e))return Xb(e,n);return Hb(e,n)}function qb(e){return typeof e.toJSON=="function"}function Hb(e,t){let n=Object.entries(e);return n.length===0?"{}":t.length>2?"["+Yb(e)+"]":"{ "+n.map(([s,i])=>s+": "+vi(i,t)).join(", ")+" }"}function Xb(e,t){if(e.length===0)return"[]";if(t.length>2)return"[Array]";let n=Math.min(10,e.length),r=e.length-n,s=[];for(let i=0;i<n;++i)s.push(vi(e[i],t));return r===1?s.push("... 1 more item"):r>1&&s.push(`... ${r} more items`),"["+s.join(", ")+"]"}function Yb(e){let t=Object.prototype.toString.call(e).replace(/^\[object /,"").replace(/]$/,"");if(t==="Object"&&typeof e.constructor=="function"){let n=e.constructor.name;if(typeof n=="string"&&n!=="")return n}return t}var Ca={Name:[],Document:["definitions"],OperationDefinition:["description","name","variableDefinitions","directives","selectionSet"],VariableDefinition:["description","variable","type","defaultValue","directives"],Variable:["name"],SelectionSet:["selections"],Field:["alias","name","arguments","directives","selectionSet"],Argument:["name","value"],FragmentArgument:["name","value"],FragmentSpread:["name","arguments","directives"],InlineFragment:["typeCondition","directives","selectionSet"],FragmentDefinition:["description","name","variableDefinitions","typeCondition","directives","selectionSet"],IntValue:[],FloatValue:[],StringValue:[],BooleanValue:[],NullValue:[],EnumValue:[],ListValue:["values"],ObjectValue:["fields"],ObjectField:["name","value"],Directive:["name","arguments"],NamedType:["name"],ListType:["type"],NonNullType:["type"],SchemaDefinition:["description","directives","operationTypes"],OperationTypeDefinition:["type"],ScalarTypeDefinition:["description","name","directives"],ObjectTypeDefinition:["description","name","interfaces","directives","fields"],FieldDefinition:["description","name","arguments","type","directives"],InputValueDefinition:["description","name","type","defaultValue","directives"],InterfaceTypeDefinition:["description","name","interfaces","directives","fields"],UnionTypeDefinition:["description","name","directives","types"],EnumTypeDefinition:["description","name","directives","values"],EnumValueDefinition:["description","name","directives"],InputObjectTypeDefinition:["description","name","directives","fields"],DirectiveDefinition:["description","name","arguments","directives","locations"],SchemaExtension:["directives","operationTypes"],DirectiveExtension:["name","directives"],ScalarTypeExtension:["name","directives"],ObjectTypeExtension:["name","interfaces","directives","fields"],InterfaceTypeExtension:["name","interfaces","directives","fields"],UnionTypeExtension:["name","directives","types"],EnumTypeExtension:["name","directives","values"],InputObjectTypeExtension:["name","directives","fields"],TypeCoordinate:["name"],MemberCoordinate:["name","memberName"],ArgumentCoordinate:["name","fieldName","argumentName"],DirectiveCoordinate:["name"],DirectiveArgumentCoordinate:["name","argumentName"]},vC=new Set(Object.keys(Ca));function _a(e){return e===9||e===32}function ld(e,t){let n=e.replaceAll('"""','\\"""'),r=n.split(/\r\n|[\n\r]/g),s=r.length===1,i=r.length>1&&r.slice(1).every(g=>g.length===0||_a(g.charCodeAt(0))),o=n.endsWith('\\"""'),a=e.endsWith('"')&&!o,c=e.endsWith("\\"),l=a||c,f=!t?.minimize&&(!s||e.length>70||l||i||o),m="",h=s&&_a(e.charCodeAt(0));return(f&&!h||i)&&(m+=`
`),m+=n,(f||l)&&(m+=`
`),'"""'+m+'"""'}function fd(e){return`"${e.replace(Zb,Qb)}"`}var Zb=/[\x00-\x1f\x22\x5c\x7f-\x9f]/g;function Qb(e){return Kb[e.charCodeAt(0)]}var Kb=["\\u0000","\\u0001","\\u0002","\\u0003","\\u0004","\\u0005","\\u0006","\\u0007","\\b","\\t","\\n","\\u000B","\\f","\\r","\\u000E","\\u000F","\\u0010","\\u0011","\\u0012","\\u0013","\\u0014","\\u0015","\\u0016","\\u0017","\\u0018","\\u0019","\\u001A","\\u001B","\\u001C","\\u001D","\\u001E","\\u001F","","",'\\"',"","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","\\\\","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","\\u007F","\\u0080","\\u0081","\\u0082","\\u0083","\\u0084","\\u0085","\\u0086","\\u0087","\\u0088","\\u0089","\\u008A","\\u008B","\\u008C","\\u008D","\\u008E","\\u008F","\\u0090","\\u0091","\\u0092","\\u0093","\\u0094","\\u0095","\\u0096","\\u0097","\\u0098","\\u0099","\\u009A","\\u009B","\\u009C","\\u009D","\\u009E","\\u009F"];function dd(e,t){let n=[],r={parent:[e],keys:void 0,results:[],index:-1},s;do{let i;r.index++;let o=r.keys===void 0?r.parent.length:r.keys.length;if(r.index===o)s=r.results,i=r.keys===void 0?void 0:r.results.kind,r=n.pop();else{if(s=r.keys===void 0?r.parent[r.index]:r.parent[r.keys[r.index]],s==null&&n.length!==0)continue;if(Array.isArray(s)){if(s.length!==0){n.push(r),r={parent:s,keys:void 0,results:[],index:-1};continue}}else{let a=s;i=a?.kind;let c=typeof i=="string"?Ca[i]:void 0;if(!Array.isArray(c))throw new Error(`Invalid AST Node: ${ud(s)}.`);if(c.length!==0){n.push(r),r={parent:a,keys:c,results:{...a},index:-1};continue}}}if(i!==void 0){let a=t[i];s=a?.(s)}r.keys===void 0?r.results.push(s):r.results[r.keys[r.index]]=s}while(n.length!==0);return s}function Ei(e,t){return eT(dd(e,tT),t?.maxIndentDepth??1/0)}var Da=80,rt=class e{constructor(t="",n=!1){this.next=void 0,this.tail=this,this.indentBefore=!1,this.dedentAfter=!1,this.length=t.length,this.lines=t.includes(`
`)?t.split(`
`):t,this.newlines=typeof this.lines=="string"?0:this.lines.length-1,this.isBlockString=n}append(t){if(t.length===0)return this;let n=typeof t=="string"?new e(t):t;return this.tail.next=n,this.tail=n.tail,this.length+=n.length,this.newlines+=n.newlines,this}indent(){return this.length===0?this:(this.indentBefore=!0,this.tail.dedentAfter=!0,this.length+=2*(this.newlines+1),this)}},xa=new rt;function eT(e,t){let n="",r="",s=0,i="",o=e;for(;o!==void 0;){let a=o.lines;if(o.indentBefore&&(s<t&&(i+="  ",r+="  "),s++),typeof a=="string")r+=a;else{r+=a[0];let c=!o.isBlockString&&s>=t?" ":`
`+i;for(let l=1;l<a.length;l++)n+=r,r=c+a[l]}o.dedentAfter&&(s--,i=i.slice(0,s*2)),o=o.next}return n+r}var tT={Name:e=>new rt(e.value),Variable:e=>T(["$",e.name]),Document:e=>T(e.definitions,`

`),OperationDefinition(e){let t=Ra(e.variableDefinitions)?M(`(
`,T(e.variableDefinitions,`
`),`
)`):M("(",T(e.variableDefinitions,", "),")"),n=T([M("",e.description,`
`),T([e.operation,T([e.name,t]),T(e.directives," ")]," ")]);return T([e.operation==="query"&&n.length===e.operation.length?"":T([n," "]),e.selectionSet])},VariableDefinition:({variable:e,type:t,defaultValue:n,directives:r,description:s})=>T([M("",s,`
`),e,": ",t,M(" = ",n),M(" ",T(r," "))]),SelectionSet:({selections:e})=>e.length===0?new rt("{}"):pt(e),Field({alias:e,name:t,arguments:n,directives:r,selectionSet:s}){let i=T([M("",e,": "),t],"");return T([pd(i,n),M(" ",T(r," ")),M(" ",s)])},Argument:({name:e,value:t})=>T([e,": ",t]),FragmentArgument:({name:e,value:t})=>T([e,": ",t]),FragmentSpread:({name:e,arguments:t,directives:n})=>{let r=T(["...",e]);return T([pd(r,t),M(" ",T(n," "))])},InlineFragment:({typeCondition:e,directives:t,selectionSet:n})=>T(["...",M("on ",e),T(t," "),n]," "),FragmentDefinition:({name:e,typeCondition:t,variableDefinitions:n,directives:r,selectionSet:s,description:i})=>T([M("",i,`
`),"fragment ",e,M("(",T(n,", "),")")," on ",t," ",M("",T(r," ")," "),s]),IntValue:({value:e})=>new rt(e),FloatValue:({value:e})=>new rt(e),StringValue:({value:e,block:t})=>new rt(t===!0?ld(e):fd(e),t===!0),BooleanValue:({value:e})=>new rt(e?"true":"false"),NullValue:()=>new rt("null"),EnumValue:({value:e})=>new rt(e),ListValue:({values:e})=>2+ja(e,", ")>Da?M(`[
`,T(e,`
`).indent(),`
]`):T(["[",T(e,", "),"]"]),ObjectValue:({fields:e})=>4+ja(e,", ")>Da?pt(e):T(["{ ",T(e,", ")," }"]),ObjectField:({name:e,value:t})=>T([e,": ",t]),Directive:({name:e,arguments:t})=>T(["@",e,M("(",T(t,", "),")")]),NamedType:({name:e})=>e,ListType:({type:e})=>T(["[",e,"]"]),NonNullType:({type:e})=>T([e,"!"]),SchemaDefinition:({description:e,directives:t,operationTypes:n})=>T([M("",e,`
`),T(["schema",T(t," "),pt(n)]," ")]),OperationTypeDefinition:({operation:e,type:t})=>T([e,": ",t]),ScalarTypeDefinition:({description:e,name:t,directives:n})=>T([M("",e,`
`),T(["scalar",t,T(n," ")]," ")]),ObjectTypeDefinition:({description:e,name:t,interfaces:n,directives:r,fields:s})=>T([M("",e,`
`),T(["type",t,M("implements ",T(n," & ")),T(r," "),pt(s)]," ")]),FieldDefinition:({description:e,name:t,arguments:n,type:r,directives:s})=>T([M("",e,`
`),t,Ra(n)?M(`(
`,T(n,`
`).indent(),`
)`):M("(",T(n,", "),")"),": ",r,M(" ",T(s," "))]),InputValueDefinition:({description:e,name:t,type:n,defaultValue:r,directives:s})=>T([M("",e,`
`),t,": ",n,M(" = ",r),M(" ",T(s," "))]),InterfaceTypeDefinition:({description:e,name:t,interfaces:n,directives:r,fields:s})=>T([M("",e,`
`),T(["interface",t,M("implements ",T(n," & ")),T(r," "),pt(s)]," ")]),UnionTypeDefinition:({description:e,name:t,directives:n,types:r})=>T([M("",e,`
`),T(["union",t,T(n," "),M("= ",T(r," | "))]," ")]),EnumTypeDefinition:({description:e,name:t,directives:n,values:r})=>T([M("",e,`
`),T(["enum",t,T(n," "),pt(r)]," ")]),EnumValueDefinition:({description:e,name:t,directives:n})=>T([M("",e,`
`),T([t,T(n," ")]," ")]),InputObjectTypeDefinition:({description:e,name:t,directives:n,fields:r})=>T([M("",e,`
`),T(["input",t,T(n," "),pt(r)]," ")]),DirectiveDefinition:({description:e,name:t,arguments:n,directives:r,repeatable:s,locations:i})=>T([M("",e,`
`),"directive @",t,Ra(n)?M(`(
`,T(n,`
`).indent(),`
)`):M("(",T(n,", "),")"),M(" ",T(r," ")),s?" repeatable":""," on ",T(i," | ")]),SchemaExtension:({directives:e,operationTypes:t})=>T(["extend schema",T(e," "),pt(t)]," "),ScalarTypeExtension:({name:e,directives:t})=>T(["extend scalar",e,T(t," ")]," "),ObjectTypeExtension:({name:e,interfaces:t,directives:n,fields:r})=>T(["extend type",e,M("implements ",T(t," & ")),T(n," "),pt(r)]," "),InterfaceTypeExtension:({name:e,interfaces:t,directives:n,fields:r})=>T(["extend interface",e,M("implements ",T(t," & ")),T(n," "),pt(r)]," "),UnionTypeExtension:({name:e,directives:t,types:n})=>T(["extend union",e,T(t," "),M("= ",T(n," | "))]," "),EnumTypeExtension:({name:e,directives:t,values:n})=>T(["extend enum",e,T(t," "),pt(n)]," "),InputObjectTypeExtension:({name:e,directives:t,fields:n})=>T(["extend input",e,T(t," "),pt(n)]," "),DirectiveExtension:({name:e,directives:t})=>T([T(["extend directive @",e]),T(t," ")]," "),TypeCoordinate:({name:e})=>e,MemberCoordinate:({name:e,memberName:t})=>T([e,M(".",t)]),ArgumentCoordinate:({name:e,fieldName:t,argumentName:n})=>T([e,M(".",t),M("(",n,":)")]),DirectiveCoordinate:({name:e})=>T(["@",e]),DirectiveArgumentCoordinate:({name:e,argumentName:t})=>T(["@",e,M("(",t,":)")])};function T(e,t=""){if(e==null||e.length===0)return xa;let n=xa;for(let r of e)r===void 0||r.length===0||(n.length===0?n=typeof r=="string"?new rt(r):r:(t!==""&&n.append(t),n.append(r)));return n}function ja(e,t){let n=0;for(let r of e)r.length!==0&&(n+=(n===0?0:t.length)+r.length);return n}function pt(e){return M(`{
`,T(e,`
`).indent(),`
}`)}function M(e,t,n=""){return t!=null&&t.length!==0?e===""?t.append(n):new rt(e).append(t).append(n):xa}function Ra(e){return e?.some(t=>t.newlines!==0)??!1}function pd(e,t){return t==null||t.length===0?e:T([e,e.length+ja(t,", ")+2>Da?M(`(
`,T(t,`
`).indent(),`
)`):M("(",T(t,", "),")")])}function md(e){return JSON.stringify({query:typeof e.query=="string"||e.query instanceof String?String(e.query):Ei(e.query),variables:e.variables,extensions:e.extensions,operationName:e.operationName})}function rT(e){let t=e.search(/[?#]/),n=t===-1?e:e.slice(0,t),r=t===-1?"":e.slice(t);return`${n.replace(/\/$/,"")}/subscriptions${r}`}var sT=Symbol.for("@mysten/SuiGraphQLClient");var Hr,Xr,Yr,Zr,Qr,st,Ba,yd,Ma,Pa,hd,Ua=(hd=class extends Ms{constructor({url:t,subscriptionUrl:n=rT(t),fetch:r=fetch,headers:s={},queries:i={},network:o,mvr:a,restrictedMoveCalls:c}){super({network:o});C(this,st);C(this,Hr);C(this,Xr);C(this,Yr);C(this,Zr);C(this,Qr);Vo(t,"SuiGraphQLClient url"),Vo(n,"SuiGraphQLClient subscriptionUrl"),w(this,Hr,t),w(this,Xr,n),w(this,Yr,i),w(this,Zr,s),w(this,Qr,(...l)=>r(...l)),this.core=new ed({graphqlClient:this,mvr:a,restrictedMoveCalls:c,subscribe:(l,f)=>k(this,st,Ba).call(this,l,f)})}get mvr(){return this.core.mvr}get[sT](){return!0}async query(t){let n=await k(this,st,Pa).call(this,d(this,Hr),{method:"POST",headers:k(this,st,Ma).call(this,{"Content-Type":"application/json"}),body:md(t),signal:t.signal});if(!n.ok)throw new Ie(`GraphQL request failed: ${n.statusText} (${n.status})`,{reason:Wn(n.status)});let r;try{r=await n.text()}catch(s){throw t.signal?.throwIfAborted(),new Ie("GraphQL response body could not be read",{reason:"Unavailable",cause:s})}try{return JSON.parse(r)}catch(s){throw new Ie("Invalid GraphQL response",{cause:s})}}subscribe(t){return k(this,st,Ba).call(this,t)}async execute(t,n){return this.query({...n,query:d(this,Yr)[t]})}getObjects(t){return this.core.getObjects(t)}getObject(t){return this.core.getObject(t)}listCoins(t){return this.core.listCoins(t)}listOwnedObjects(t){return this.core.listOwnedObjects(t)}getBalance(t){return this.core.getBalance(t)}listBalances(t){return this.core.listBalances(t)}getCoinMetadata(t){return this.core.getCoinMetadata(t)}getTransaction(t){return this.core.getTransaction(t)}executeTransaction(t){return this.core.executeTransaction(t)}signAndExecuteTransaction(t){return this.core.signAndExecuteTransaction(t)}waitForTransaction(t){return this.core.waitForTransaction(t)}simulateTransaction(t){return this.core.simulateTransaction(t)}getReferenceGasPrice(t){return this.core.getReferenceGasPrice(t)}getCurrentSystemState(t){return this.core.getCurrentSystemState(t)}getProtocolConfig(t){return this.core.getProtocolConfig(t)}getChainIdentifier(t){return this.core.getChainIdentifier(t)}listDynamicFields(t){return this.core.listDynamicFields(t)}getDynamicField(t){return this.core.getDynamicField(t)}getAddressAliases(t){return this.core.getAddressAliases(t)}getDynamicObjectField(t){return this.core.getDynamicObjectField(t)}listTransactions(t){return this.core.listTransactions(t)}listEvents(t){return this.core.listEvents(t)}listCheckpoints(t){return this.core.listCheckpoints(t)}streamCheckpoints(t){return this.core.streamCheckpoints(t)}streamTransactions(t){return this.core.streamTransactions(t)}streamEvents(t){return this.core.streamEvents(t)}getMoveFunction(t){return this.core.getMoveFunction(t)}resolveTransactionPlugin(){return this.core.resolveTransactionPlugin()}verifySignature(t){return this.core.verifySignature(t)}verifyZkLoginSignature(t){return this.core.verifyZkLoginSignature(t)}defaultNameServiceName(t){return this.core.defaultNameServiceName(t)}resolveNameServiceAddress(t){return this.core.resolveNameServiceAddress(t)}},Hr=new WeakMap,Xr=new WeakMap,Yr=new WeakMap,Zr=new WeakMap,Qr=new WeakMap,st=new WeakSet,Ba=function(t,n){return Ps(r=>k(this,st,yd).call(this,t,r,n),t.signal)},yd=async function*(t,n,r){yield*cd(await k(this,st,Pa).call(this,d(this,Xr),{method:"POST",headers:k(this,st,Ma).call(this,{"Content-Type":"application/json",Accept:"text/event-stream"}),body:md(t),signal:n}),n,r)},Ma=function(t){let n=new Headers({...t,...d(this,Zr)});return n.has($o)||n.set($o,String(141)),n},Pa=async function(t,n){try{return await d(this,Qr).call(this,t,n)}catch(r){throw n.signal?.throwIfAborted(),r instanceof TypeError?new Ie("GraphQL network request failed",{reason:"Unavailable",cause:r}):r}},hd);var iT=function(e,t,n,r){if(n==="a"&&!r)throw new TypeError("Private accessor was defined without a getter");if(typeof t=="function"?e!==t||!r:!t.has(e))throw new TypeError("Cannot read private member from an object whose class did not declare it");return n==="m"?r:n==="a"?r.call(e):r?r.value:t.get(e)},oT=function(e,t,n,r,s){if(r==="m")throw new TypeError("Private method is not writable");if(r==="a"&&!s)throw new TypeError("Private accessor was defined without a setter");if(typeof t=="function"?e!==t||!s:!t.has(e))throw new TypeError("Cannot write private member to an object whose class did not declare it");return r==="a"?s.call(e,n):s?s.value=n:t.set(e,n),n},wi,Kr,Si=new Set;function aT(e){es=void 0,Si.add(e)}function cT(e){es=void 0,Si.delete(e)}var mr={};function Td(){if(Kr||(Kr=Object.freeze({register:gd,get:uT,on:lT}),typeof window>"u"))return Kr;let e=Object.freeze({register:gd});try{window.addEventListener("wallet-standard:register-wallet",({detail:t})=>t(e))}catch(t){console.error(`wallet-standard:register-wallet event listener could not be added
`,t)}try{window.dispatchEvent(new La(e))}catch(t){console.error(`wallet-standard:app-ready event could not be dispatched
`,t)}return Kr}function gd(...e){return e=e.filter(t=>!Si.has(t)),e.length?(e.forEach(t=>aT(t)),mr.register?.forEach(t=>bd(()=>t(...e))),function(){e.forEach(n=>cT(n)),mr.unregister?.forEach(n=>bd(()=>n(...e)))}):()=>{}}var es;function uT(){return es||(es=[...Si]),es}function lT(e,t){return mr[e]?.push(t)||(mr[e]=[t]),function(){mr[e]=mr[e]?.filter(r=>t!==r)}}function bd(e){try{e()}catch(t){console.error(t)}}var La=class extends Event{get detail(){return iT(this,wi,"f")}get type(){return"wallet-standard:app-ready"}constructor(t){super("wallet-standard:app-ready",{bubbles:!1,cancelable:!1,composed:!1}),wi.set(this,void 0),oT(this,wi,t,"f")}preventDefault(){throw new Error("preventDefault cannot be called")}stopImmediatePropagation(){throw new Error("stopImmediatePropagation cannot be called")}stopPropagation(){throw new Error("stopPropagation cannot be called")}};wi=new WeakMap;window.MrsSuiLib={Transaction:Mo,SuiGraphQLClient:Ua,getWallets:Td};})();
