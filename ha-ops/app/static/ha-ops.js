var gt=globalThis,vt=gt.ShadowRoot&&(gt.ShadyCSS===void 0||gt.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,bi=Symbol(),qs=new WeakMap,$e=class{constructor(t,e,i){if(this._$cssResult$=!0,i!==bi)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=e}get styleSheet(){let t=this.o,e=this.t;if(vt&&t===void 0){let i=e!==void 0&&e.length===1;i&&(t=qs.get(e)),t===void 0&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),i&&qs.set(e,t))}return t}toString(){return this.cssText}},v=r=>new $e(typeof r=="string"?r:r+"",void 0,bi),m=(r,...t)=>{let e=r.length===1?r[0]:t.reduce((i,s,n)=>i+(o=>{if(o._$cssResult$===!0)return o.cssText;if(typeof o=="number")return o;throw Error("Value passed to 'css' function must be a 'css' function result: "+o+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(s)+r[n+1],r[0]);return new $e(e,r,bi)},bt=(r,t)=>{if(vt)r.adoptedStyleSheets=t.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let e of t){let i=document.createElement("style"),s=gt.litNonce;s!==void 0&&i.setAttribute("nonce",s),i.textContent=e.cssText,r.appendChild(i)}},yi=vt?r=>r:r=>r instanceof CSSStyleSheet?(t=>{let e="";for(let i of t.cssRules)e+=i.cssText;return v(e)})(r):r;var{is:Co,defineProperty:So,getOwnPropertyDescriptor:Eo,getOwnPropertyNames:ko,getOwnPropertySymbols:Ao,getPrototypeOf:$o}=Object,yt=globalThis,Ws=yt.trustedTypes,To=Ws?Ws.emptyScript:"",Io=yt.reactiveElementPolyfillSupport,Ye=(r,t)=>r,wi={toAttribute(r,t){switch(t){case Boolean:r=r?To:null;break;case Object:case Array:r=r==null?r:JSON.stringify(r)}return r},fromAttribute(r,t){let e=r;switch(t){case Boolean:e=r!==null;break;case Number:e=r===null?null:Number(r);break;case Object:case Array:try{e=JSON.parse(r)}catch{e=null}}return e}},wt=(r,t)=>!Co(r,t),Gs={attribute:!0,type:String,converter:wi,reflect:!1,useDefault:!1,hasChanged:wt};Symbol.metadata??=Symbol("metadata"),yt.litPropertyMetadata??=new WeakMap;var Z=class extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??=[]).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,e=Gs){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(t,e),!e.noAccessor){let i=Symbol(),s=this.getPropertyDescriptor(t,i,e);s!==void 0&&So(this.prototype,t,s)}}static getPropertyDescriptor(t,e,i){let{get:s,set:n}=Eo(this.prototype,t)??{get(){return this[e]},set(o){this[e]=o}};return{get:s,set(o){let a=s?.call(this);n?.call(this,o),this.requestUpdate(t,a,i)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)??Gs}static _$Ei(){if(this.hasOwnProperty(Ye("elementProperties")))return;let t=$o(this);t.finalize(),t.l!==void 0&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(Ye("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(Ye("properties"))){let e=this.properties,i=[...ko(e),...Ao(e)];for(let s of i)this.createProperty(s,e[s])}let t=this[Symbol.metadata];if(t!==null){let e=litPropertyMetadata.get(t);if(e!==void 0)for(let[i,s]of e)this.elementProperties.set(i,s)}this._$Eh=new Map;for(let[e,i]of this.elementProperties){let s=this._$Eu(e,i);s!==void 0&&this._$Eh.set(s,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){let e=[];if(Array.isArray(t)){let i=new Set(t.flat(1/0).reverse());for(let s of i)e.unshift(yi(s))}else t!==void 0&&e.push(yi(t));return e}static _$Eu(t,e){let i=e.attribute;return i===!1?void 0:typeof i=="string"?i:typeof t=="string"?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(t=>t(this))}addController(t){(this._$EO??=new Set).add(t),this.renderRoot!==void 0&&this.isConnected&&t.hostConnected?.()}removeController(t){this._$EO?.delete(t)}_$E_(){let t=new Map,e=this.constructor.elementProperties;for(let i of e.keys())this.hasOwnProperty(i)&&(t.set(i,this[i]),delete this[i]);t.size>0&&(this._$Ep=t)}createRenderRoot(){let t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return bt(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(t=>t.hostConnected?.())}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach(t=>t.hostDisconnected?.())}attributeChangedCallback(t,e,i){this._$AK(t,i)}_$ET(t,e){let i=this.constructor.elementProperties.get(t),s=this.constructor._$Eu(t,i);if(s!==void 0&&i.reflect===!0){let n=(i.converter?.toAttribute!==void 0?i.converter:wi).toAttribute(e,i.type);this._$Em=t,n==null?this.removeAttribute(s):this.setAttribute(s,n),this._$Em=null}}_$AK(t,e){let i=this.constructor,s=i._$Eh.get(t);if(s!==void 0&&this._$Em!==s){let n=i.getPropertyOptions(s),o=typeof n.converter=="function"?{fromAttribute:n.converter}:n.converter?.fromAttribute!==void 0?n.converter:wi;this._$Em=s;let a=o.fromAttribute(e,n.type);this[s]=a??this._$Ej?.get(s)??a,this._$Em=null}}requestUpdate(t,e,i,s=!1,n){if(t!==void 0){let o=this.constructor;if(s===!1&&(n=this[t]),i??=o.getPropertyOptions(t),!((i.hasChanged??wt)(n,e)||i.useDefault&&i.reflect&&n===this._$Ej?.get(t)&&!this.hasAttribute(o._$Eu(t,i))))return;this.C(t,e,i)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(t,e,{useDefault:i,reflect:s,wrapped:n},o){i&&!(this._$Ej??=new Map).has(t)&&(this._$Ej.set(t,o??e??this[t]),n!==!0||o!==void 0)||(this._$AL.has(t)||(this.hasUpdated||i||(e=void 0),this._$AL.set(t,e)),s===!0&&this._$Em!==t&&(this._$Eq??=new Set).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let t=this.scheduleUpdate();return t!=null&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[s,n]of this._$Ep)this[s]=n;this._$Ep=void 0}let i=this.constructor.elementProperties;if(i.size>0)for(let[s,n]of i){let{wrapped:o}=n,a=this[s];o!==!0||this._$AL.has(s)||a===void 0||this.C(s,void 0,n,a)}}let t=!1,e=this._$AL;try{t=this.shouldUpdate(e),t?(this.willUpdate(e),this._$EO?.forEach(i=>i.hostUpdate?.()),this.update(e)):this._$EM()}catch(i){throw t=!1,this._$EM(),i}t&&this._$AE(e)}willUpdate(t){}_$AE(t){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(t){}firstUpdated(t){}};Z.elementStyles=[],Z.shadowRootOptions={mode:"open"},Z[Ye("elementProperties")]=new Map,Z[Ye("finalized")]=new Map,Io?.({ReactiveElement:Z}),(yt.reactiveElementVersions??=[]).push("2.1.2");var Ci=globalThis,Ks=r=>r,xt=Ci.trustedTypes,Ys=xt?xt.createPolicy("lit-html",{createHTML:r=>r}):void 0,Si="$lit$",ee=`lit$${Math.random().toFixed(9).slice(2)}$`,Ei="?"+ee,Ro=`<${Ei}>`,ve=document,Xe=()=>ve.createComment(""),Qe=r=>r===null||typeof r!="object"&&typeof r!="function",ki=Array.isArray,tr=r=>ki(r)||typeof r?.[Symbol.iterator]=="function",xi=`[ 	
\f\r]`,Je=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,Js=/-->/g,Xs=/>/g,me=RegExp(`>|${xi}(?:([^\\s"'>=/]+)(${xi}*=${xi}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),Qs=/'/g,Zs=/"/g,ir=/^(?:script|style|textarea|title)$/i,Ai=r=>(t,...e)=>({_$litType$:r,strings:t,values:e}),h=Ai(1),gl=Ai(2),vl=Ai(3),F=Symbol.for("lit-noChange"),f=Symbol.for("lit-nothing"),er=new WeakMap,ge=ve.createTreeWalker(ve,129);function sr(r,t){if(!ki(r)||!r.hasOwnProperty("raw"))throw Error("invalid template strings array");return Ys!==void 0?Ys.createHTML(t):t}var rr=(r,t)=>{let e=r.length-1,i=[],s,n=t===2?"<svg>":t===3?"<math>":"",o=Je;for(let a=0;a<e;a++){let l=r[a],d,c,u=-1,p=0;for(;p<l.length&&(o.lastIndex=p,c=o.exec(l),c!==null);)p=o.lastIndex,o===Je?c[1]==="!--"?o=Js:c[1]!==void 0?o=Xs:c[2]!==void 0?(ir.test(c[2])&&(s=RegExp("</"+c[2],"g")),o=me):c[3]!==void 0&&(o=me):o===me?c[0]===">"?(o=s??Je,u=-1):c[1]===void 0?u=-2:(u=o.lastIndex-c[2].length,d=c[1],o=c[3]===void 0?me:c[3]==='"'?Zs:Qs):o===Zs||o===Qs?o=me:o===Js||o===Xs?o=Je:(o=me,s=void 0);let g=o===me&&r[a+1].startsWith("/>")?" ":"";n+=o===Je?l+Ro:u>=0?(i.push(d),l.slice(0,u)+Si+l.slice(u)+ee+g):l+ee+(u===-2?a:g)}return[sr(r,n+(r[e]||"<?>")+(t===2?"</svg>":t===3?"</math>":"")),i]},Ze=class r{constructor({strings:t,_$litType$:e},i){let s;this.parts=[];let n=0,o=0,a=t.length-1,l=this.parts,[d,c]=rr(t,e);if(this.el=r.createElement(d,i),ge.currentNode=this.el.content,e===2||e===3){let u=this.el.content.firstChild;u.replaceWith(...u.childNodes)}for(;(s=ge.nextNode())!==null&&l.length<a;){if(s.nodeType===1){if(s.hasAttributes())for(let u of s.getAttributeNames())if(u.endsWith(Si)){let p=c[o++],g=s.getAttribute(u).split(ee),E=/([.?@])?(.*)/.exec(p);l.push({type:1,index:n,name:E[2],strings:g,ctor:E[1]==="."?St:E[1]==="?"?Et:E[1]==="@"?kt:ye}),s.removeAttribute(u)}else u.startsWith(ee)&&(l.push({type:6,index:n}),s.removeAttribute(u));if(ir.test(s.tagName)){let u=s.textContent.split(ee),p=u.length-1;if(p>0){s.textContent=xt?xt.emptyScript:"";for(let g=0;g<p;g++)s.append(u[g],Xe()),ge.nextNode(),l.push({type:2,index:++n});s.append(u[p],Xe())}}}else if(s.nodeType===8)if(s.data===Ei)l.push({type:2,index:n});else{let u=-1;for(;(u=s.data.indexOf(ee,u+1))!==-1;)l.push({type:7,index:n}),u+=ee.length-1}n++}}static createElement(t,e){let i=ve.createElement("template");return i.innerHTML=t,i}};function be(r,t,e=r,i){if(t===F)return t;let s=i!==void 0?e._$Co?.[i]:e._$Cl,n=Qe(t)?void 0:t._$litDirective$;return s?.constructor!==n&&(s?._$AO?.(!1),n===void 0?s=void 0:(s=new n(r),s._$AT(r,e,i)),i!==void 0?(e._$Co??=[])[i]=s:e._$Cl=s),s!==void 0&&(t=be(r,s._$AS(r,t.values),s,i)),t}var Ct=class{constructor(t,e){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){let{el:{content:e},parts:i}=this._$AD,s=(t?.creationScope??ve).importNode(e,!0);ge.currentNode=s;let n=ge.nextNode(),o=0,a=0,l=i[0];for(;l!==void 0;){if(o===l.index){let d;l.type===2?d=new Te(n,n.nextSibling,this,t):l.type===1?d=new l.ctor(n,l.name,l.strings,this,t):l.type===6&&(d=new At(n,this,t)),this._$AV.push(d),l=i[++a]}o!==l?.index&&(n=ge.nextNode(),o++)}return ge.currentNode=ve,s}p(t){let e=0;for(let i of this._$AV)i!==void 0&&(i.strings!==void 0?(i._$AI(t,i,e),e+=i.strings.length-2):i._$AI(t[e])),e++}},Te=class r{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,e,i,s){this.type=2,this._$AH=f,this._$AN=void 0,this._$AA=t,this._$AB=e,this._$AM=i,this.options=s,this._$Cv=s?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode,e=this._$AM;return e!==void 0&&t?.nodeType===11&&(t=e.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,e=this){t=be(this,t,e),Qe(t)?t===f||t==null||t===""?(this._$AH!==f&&this._$AR(),this._$AH=f):t!==this._$AH&&t!==F&&this._(t):t._$litType$!==void 0?this.$(t):t.nodeType!==void 0?this.T(t):tr(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==f&&Qe(this._$AH)?this._$AA.nextSibling.data=t:this.T(ve.createTextNode(t)),this._$AH=t}$(t){let{values:e,_$litType$:i}=t,s=typeof i=="number"?this._$AC(t):(i.el===void 0&&(i.el=Ze.createElement(sr(i.h,i.h[0]),this.options)),i);if(this._$AH?._$AD===s)this._$AH.p(e);else{let n=new Ct(s,this),o=n.u(this.options);n.p(e),this.T(o),this._$AH=n}}_$AC(t){let e=er.get(t.strings);return e===void 0&&er.set(t.strings,e=new Ze(t)),e}k(t){ki(this._$AH)||(this._$AH=[],this._$AR());let e=this._$AH,i,s=0;for(let n of t)s===e.length?e.push(i=new r(this.O(Xe()),this.O(Xe()),this,this.options)):i=e[s],i._$AI(n),s++;s<e.length&&(this._$AR(i&&i._$AB.nextSibling,s),e.length=s)}_$AR(t=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);t!==this._$AB;){let i=Ks(t).nextSibling;Ks(t).remove(),t=i}}setConnected(t){this._$AM===void 0&&(this._$Cv=t,this._$AP?.(t))}},ye=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,e,i,s,n){this.type=1,this._$AH=f,this._$AN=void 0,this.element=t,this.name=e,this._$AM=s,this.options=n,i.length>2||i[0]!==""||i[1]!==""?(this._$AH=Array(i.length-1).fill(new String),this.strings=i):this._$AH=f}_$AI(t,e=this,i,s){let n=this.strings,o=!1;if(n===void 0)t=be(this,t,e,0),o=!Qe(t)||t!==this._$AH&&t!==F,o&&(this._$AH=t);else{let a=t,l,d;for(t=n[0],l=0;l<n.length-1;l++)d=be(this,a[i+l],e,l),d===F&&(d=this._$AH[l]),o||=!Qe(d)||d!==this._$AH[l],d===f?t=f:t!==f&&(t+=(d??"")+n[l+1]),this._$AH[l]=d}o&&!s&&this.j(t)}j(t){t===f?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}},St=class extends ye{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===f?void 0:t}},Et=class extends ye{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==f)}},kt=class extends ye{constructor(t,e,i,s,n){super(t,e,i,s,n),this.type=5}_$AI(t,e=this){if((t=be(this,t,e,0)??f)===F)return;let i=this._$AH,s=t===f&&i!==f||t.capture!==i.capture||t.once!==i.once||t.passive!==i.passive,n=t!==f&&(i===f||s);s&&this.element.removeEventListener(this.name,this,i),n&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}},At=class{constructor(t,e,i){this.element=t,this.type=6,this._$AN=void 0,this._$AM=e,this.options=i}get _$AU(){return this._$AM._$AU}_$AI(t){be(this,t)}},nr={M:Si,P:ee,A:Ei,C:1,L:rr,R:Ct,D:tr,V:be,I:Te,H:ye,N:Et,U:kt,B:St,F:At},Po=Ci.litHtmlPolyfillSupport;Po?.(Ze,Te),(Ci.litHtmlVersions??=[]).push("3.3.3");var Ie=(r,t,e)=>{let i=e?.renderBefore??t,s=i._$litPart$;if(s===void 0){let n=e?.renderBefore??null;i._$litPart$=s=new Te(t.insertBefore(Xe(),n),n,void 0,e??{})}return s._$AI(r),s};var $i=globalThis,b=class extends Z{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){let e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=Ie(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return F}};b._$litElement$=!0,b.finalized=!0,$i.litElementHydrateSupport?.({LitElement:b});var Mo=$i.litElementPolyfillSupport;Mo?.({LitElement:b});($i.litElementVersions??=[]).push("4.2.2");var B={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},q=r=>(...t)=>({_$litDirective$:r,values:t}),le=class{constructor(t){}get _$AU(){return this._$AM._$AU}_$AT(t,e,i){this._$Ct=t,this._$AM=e,this._$Ci=i}_$AS(t,e){return this.update(t,e)}update(t,e){return this.render(...e)}};var{I:Ml}=nr;var $t=r=>r.strings===void 0;var Oo={},or=(r,t=Oo)=>r._$AH=t;var et=q(class extends le{constructor(r){if(super(r),r.type!==B.PROPERTY&&r.type!==B.ATTRIBUTE&&r.type!==B.BOOLEAN_ATTRIBUTE)throw Error("The `live` directive is not allowed on child or event bindings");if(!$t(r))throw Error("`live` bindings can only contain a single expression")}render(r){return r}update(r,[t]){if(t===F||t===f)return t;let e=r.element,i=r.name;if(r.type===B.PROPERTY){if(t===e[i])return F}else if(r.type===B.BOOLEAN_ATTRIBUTE){if(!!t===e.hasAttribute(i))return F}else if(r.type===B.ATTRIBUTE&&e.getAttribute(i)===t+"")return F;return or(r),t}});var ar=0,lr=0,Re=[],Ti=!1;function Do(){Ti=!1;let r=Re.length;for(let t=0;t<r;t++){let e=Re[t];if(e)try{e()}catch(i){setTimeout(()=>{throw i})}}Re.splice(0,r),lr+=r}var O={after(r){return{run(t){return window.setTimeout(t,r)},cancel(t){window.clearTimeout(t)}}},run(r,t){return window.setTimeout(r,t)},cancel(r){window.clearTimeout(r)}};var W={run(r){return window.requestAnimationFrame(r)},cancel(r){window.cancelAnimationFrame(r)}};var Tt={run(r){return window.requestIdleCallback?window.requestIdleCallback(r):window.setTimeout(r,16)},cancel(r){window.cancelIdleCallback?window.cancelIdleCallback(r):window.clearTimeout(r)}};var T={run(r){Ti||(Ti=!0,queueMicrotask(()=>Do())),Re.push(r);let t=ar;return ar+=1,t},cancel(r){let t=r-lr;if(t>=0){if(!Re[t])throw new Error(`invalid async handle: ${r}`);Re[t]=null}}};var tt=new Set,w=class r{static debounce(t,e,i){return t instanceof r?t._cancelAsync():t=new r,t.setConfig(e,i),t}constructor(){this._asyncModule=null,this._callback=null,this._timer=null}setConfig(t,e){this._asyncModule=t,this._callback=e,this._timer=this._asyncModule.run(()=>{this._timer=null,tt.delete(this),this._callback()})}cancel(){this.isActive()&&(this._cancelAsync(),tt.delete(this))}_cancelAsync(){this.isActive()&&(this._asyncModule.cancel(this._timer),this._timer=null)}flush(){this.isActive()&&(this.cancel(),this._callback())}isActive(){return this._timer!=null}};function It(r){tt.add(r)}function Lo(){let r=!!tt.size;return tt.forEach(t=>{try{t.flush()}catch(e){setTimeout(()=>{throw e})}}),r}var we=()=>{let r;do r=Lo();while(r)};var it=(r,t)=>{let e=r._$AN;if(e===void 0)return!1;for(let i of e)i._$AO?.(t,!1),it(i,t);return!0},Rt=r=>{let t,e;do{if((t=r._$AM)===void 0)break;e=t._$AN,e.delete(r),r=t}while(e?.size===0)},dr=r=>{for(let t;t=r._$AM;r=t){let e=t._$AN;if(e===void 0)t._$AN=e=new Set;else if(e.has(r))break;e.add(r),No(t)}};function zo(r){this._$AN!==void 0?(Rt(this),this._$AM=r,dr(this)):this._$AM=r}function Fo(r,t=!1,e=0){let i=this._$AH,s=this._$AN;if(s!==void 0&&s.size!==0)if(t)if(Array.isArray(i))for(let n=e;n<i.length;n++)it(i[n],!1),Rt(i[n]);else i!=null&&(it(i,!1),Rt(i));else it(this,r)}var No=r=>{r.type==B.CHILD&&(r._$AP??=Fo,r._$AQ??=zo)},Pt=class extends le{constructor(){super(...arguments),this._$AN=void 0}_$AT(t,e,i){super._$AT(t,e,i),dr(this),this.isConnected=t._$AU}_$AO(t,e=!0){t!==this.isConnected&&(this.isConnected=t,t?this.reconnected?.():this.disconnected?.()),e&&(it(this,t),Rt(this))}setValue(t){if($t(this._$Ct))this._$Ct._$AI(t,this);else{let e=[...this._$Ct._$AH];e[this._$Ci]=t,this._$Ct._$AI(e,this,0)}}disconnected(){}reconnected(){}};var cr=Symbol("valueNotInitialized"),Pe=class extends Pt{constructor(t){if(super(t),t.type!==B.ELEMENT)throw new Error(`\`${this.constructor.name}\` must be bound to an element.`);this.previousValue=cr}render(t,e){return f}update(t,[e,i]){return this.hasChanged(i)?(this.host=t.options&&t.options.host,this.element=t.element,this.renderer=e,this.previousValue===cr?this.addRenderer():this.runRenderer(),this.previousValue=Array.isArray(i)?[...i]:i,f):f}reconnected(){this.addRenderer()}disconnected(){this.removeRenderer()}addRenderer(){throw new Error("The `addRenderer` method must be implemented.")}runRenderer(){throw new Error("The `runRenderer` method must be implemented.")}removeRenderer(){throw new Error("The `removeRenderer` method must be implemented.")}renderRenderer(t,...e){let i=this.renderer.call(this.host,...e);Ie(i,t,{host:this.host})}hasChanged(t){return Array.isArray(t)?!Array.isArray(this.previousValue)||this.previousValue.length!==t.length?!0:t.some((e,i)=>e!==this.previousValue[i]):this.previousValue!==t}};var st=Symbol("contentUpdateDebouncer"),Ii=class extends Pe{addRenderer(){this.element.rowDetailsRenderer=(t,e,i)=>{this.renderRenderer(t,i.item,i,e)}}runRenderer(){this.element[st]=w.debounce(this.element[st],T,()=>{this.element.requestContentUpdate()})}removeRenderer(){this.element.rowDetailsRenderer=null}},od=q(Ii);var rt=class extends Pe{get rendererProperty(){throw new Error("The `rendererProperty` getter must be implemented.")}addRenderer(){this.element[this.rendererProperty]=(t,e)=>{this.renderRenderer(t,e)}}runRenderer(){let t=this.element._grid;t[st]=w.debounce(t[st],T,()=>{t.requestContentUpdate()})}removeRenderer(){this.element[this.rendererProperty]=null}},Ri=class extends rt{get rendererProperty(){return"renderer"}addRenderer(){this.element[this.rendererProperty]=(t,e,i)=>{this.renderRenderer(t,i.item,i,e)}}},Pi=class extends rt{get rendererProperty(){return"headerRenderer"}},Mi=class extends rt{get rendererProperty(){return"footerRenderer"}},hr=q(Ri),pd=q(Pi),fd=q(Mi);var Mt=q(class extends le{constructor(r){if(super(r),r.type!==B.ATTRIBUTE||r.name!=="class"||r.strings?.length>2)throw Error("`classMap()` can only be used in the `class` attribute and must be the only part in the attribute.")}render(r){return" "+Object.keys(r).filter(t=>r[t]).join(" ")+" "}update(r,[t]){if(this.st===void 0){this.st=new Set,r.strings!==void 0&&(this.nt=new Set(r.strings.join(" ").split(/\s/).filter(i=>i!=="")));for(let i in t)t[i]&&!this.nt?.has(i)&&this.st.add(i);return this.render(t)}let e=r.element.classList;for(let i of this.st)i in t||(e.remove(i),this.st.delete(i));for(let i in t){let s=!!t[i];s===this.st.has(i)||this.nt?.has(i)||(s?(e.add(i),this.st.add(i)):(e.remove(i),this.st.delete(i)))}return F}});var Ot=m`
  .sr-only {
    border: 0 !important;
    clip: rect(1px, 1px, 1px, 1px) !important;
    clip-path: inset(50%) !important;
    height: 1px !important;
    margin: -1px !important;
    overflow: hidden !important;
    padding: 0 !important;
    position: absolute !important;
    width: 1px !important;
    white-space: nowrap !important;
  }
`;window.Vaadin||={};window.Vaadin.featureFlags||={};function Bo(r){return r.replace(/-[a-z]/gu,t=>t[1].toUpperCase())}var te={};function x(r,t="25.2.9"){if(Object.defineProperty(r,"version",{get(){return t}}),r.experimental){let i=typeof r.experimental=="string"?r.experimental:`${Bo(r.is.split("-").slice(1).join("-"))}Component`;if(!window.Vaadin.featureFlags[i]&&!te[i]){te[i]=new Set,te[i].add(r),Object.defineProperty(window.Vaadin.featureFlags,i,{get(){return te[i].size===0},set(s){s&&te[i].size>0&&(te[i].forEach(n=>{customElements.define(n.is,n)}),te[i].clear())}});return}else if(te[i]){te[i].add(r);return}}let e=customElements.get(r.is);if(!e)customElements.define(r.is,r);else{let i=e.version;i&&r.version&&i===r.version?console.warn(`The component ${r.is} has been loaded twice`):console.error(`Tried to define ${r.is} version ${r.version} when version ${e.version} is already in use. Something will probably break.`)}}function ur(r){let t=[];for(;r;){if(r.nodeType===Node.DOCUMENT_NODE){t.push(r);break}if(r.nodeType===Node.DOCUMENT_FRAGMENT_NODE){t.push(r),r=r.host;continue}if(r.assignedSlot){r=r.assignedSlot;continue}r=r.parentNode}return t}function Oi(r,t){return t?t.closest?.(r)||Oi(r,t.getRootNode().host):null}function Dt(r){return r?new Set(r.split(" ")):new Set}function nt(r){return r?[...r].join(" "):""}function Di(r,t,e){let i=Dt(r.getAttribute(t));i.add(e),r.setAttribute(t,nt(i))}function pr(r,t,e){let i=Dt(r.getAttribute(t));if(i.delete(e),i.size===0){r.removeAttribute(t);return}r.setAttribute(t,nt(i))}function Lt(r){return r.nodeType===Node.TEXT_NODE&&r.textContent.trim()===""}var Vo=/\/\*[\*!]\s+vaadin-dev-mode:start([\s\S]*)vaadin-dev-mode:end\s+\*\*\//i,zt=window.Vaadin&&window.Vaadin.Flow&&window.Vaadin.Flow.clients;function Ho(){function r(){return!0}return fr(r)}function jo(){try{return Uo()?!0:qo()?zt?!Wo():!Ho():!1}catch{return!1}}function Uo(){return localStorage.getItem("vaadin.developmentmode.force")}function qo(){return["localhost","127.0.0.1"].indexOf(window.location.hostname)>=0}function Wo(){return!!(zt&&Object.keys(zt).map(t=>zt[t]).filter(t=>t.productionMode).length>0)}function fr(r,t){if(typeof r!="function")return;let e=Vo.exec(r.toString());if(e)try{r=new Function(e[1])}catch(i){console.log("vaadin-development-mode-detector: uncommentAndRun() failed",i)}return r(t)}window.Vaadin=window.Vaadin||{};var Li=function(r,t){if(window.Vaadin.developmentMode)return fr(r,t)};window.Vaadin.developmentMode===void 0&&(window.Vaadin.developmentMode=jo());function Go(){}var _r=function(){if(typeof Li=="function")return Li(Go)};var ie=[];function zi(r,t,e=r.getAttribute("dir")){t?r.setAttribute("dir",t):e!=null&&r.removeAttribute("dir")}function Fi(){return document.documentElement.getAttribute("dir")}function Ko(){let r=Fi();ie.forEach(t=>{zi(t,r)})}var Yo=new MutationObserver(Ko);Yo.observe(document.documentElement,{attributes:!0,attributeFilter:["dir"]});var P=r=>class extends r{static get properties(){return{dir:{type:String,value:"",reflectToAttribute:!0,converter:{fromAttribute:e=>e||"",toAttribute:e=>e===""?null:e}}}}get __isRTL(){return this.getAttribute("dir")==="rtl"}connectedCallback(){super.connectedCallback(),(!this.hasAttribute("dir")||this.__restoreSubscription)&&(this.__subscribe(),zi(this,Fi(),null))}attributeChangedCallback(e,i,s){if(super.attributeChangedCallback(e,i,s),e!=="dir")return;let n=Fi(),o=s===n&&ie.indexOf(this)===-1,a=!s&&i&&ie.indexOf(this)===-1;o||a?(this.__subscribe(),zi(this,n,s)):s!==n&&i===n&&this.__unsubscribe()}disconnectedCallback(){super.disconnectedCallback(),this.__restoreSubscription=ie.includes(this),this.__unsubscribe()}_valueToNodeAttribute(e,i,s){s==="dir"&&i===""&&!e.hasAttribute("dir")||super._valueToNodeAttribute(e,i,s)}_attributeToProperty(e,i,s){e==="dir"&&!i?this.dir="":super._attributeToProperty(e,i,s)}__subscribe(){ie.includes(this)||ie.push(this)}__unsubscribe(){ie.includes(this)&&ie.splice(ie.indexOf(this),1)}};window.Vaadin||(window.Vaadin={});window.Vaadin.registrations||(window.Vaadin.registrations=[]);window.Vaadin.developmentModeCallback||(window.Vaadin.developmentModeCallback={});window.Vaadin.developmentModeCallback["vaadin-usage-statistics"]=function(){_r()};var Ni,mr=new Set,M=r=>class extends P(r){static _ensureRegistrations(){let{is:e}=this;if(e&&!mr.has(e)){window.Vaadin.registrations.push(this),mr.add(e);let i=window.Vaadin.developmentModeCallback;i&&(Ni=w.debounce(Ni,Tt,()=>{i["vaadin-usage-statistics"]()}),It(Ni))}}constructor(){super(),document.doctype===null&&console.warn('Vaadin components require the "standards mode" declaration. Please add <!DOCTYPE html> to the HTML document.'),this.constructor._ensureRegistrations()}};var gr=new WeakMap;function Jo(r,t){let e=t;for(;e;){if(gr.get(e)===r)return!0;e=Object.getPrototypeOf(e)}return!1}function I(r){return t=>{if(Jo(r,t))return t;let e=r(t);return gr.set(e,r),e}}function xe(r,t){return r.split(".").reduce((e,i)=>e?e[i]:void 0,t)}function vr(r,t,e){let i=r.split("."),s=i.pop(),n=i.reduce((o,a)=>o[a],e);n[s]=t}var Bi={},Xo=/([A-Z])/gu;function br(r){return Bi[r]||(Bi[r]=r.replace(Xo,"-$1").toLowerCase()),Bi[r]}function yr(r){return r[0].toUpperCase()+r.substring(1)}function Vi(r){let[t,e]=r.split("("),i=e.replace(")","").split(",").map(s=>s.trim());return{method:t,observerProps:i}}function Hi(r,t){return Object.prototype.hasOwnProperty.call(r,t)||(r[t]=new Map(r[t])),r[t]}var Qo=r=>{class t extends r{static enabledWarnings=[];static createProperty(i,s){[String,Boolean,Number,Array].includes(s)&&(s={type:s}),s?.reflectToAttribute&&(s.reflect=!0),super.createProperty(i,s)}static getOrCreateMap(i){return Hi(this,i)}static finalize(){if(window.litIssuedWarnings&&(window.litIssuedWarnings.add("no-override-create-property"),window.litIssuedWarnings.add("no-override-get-property-descriptor")),super.finalize(),Array.isArray(this.observers)){let i=this.getOrCreateMap("__complexObservers");this.observers.forEach(s=>{let{method:n,observerProps:o}=Vi(s);i.set(n,o)})}}static addCheckedInitializer(i){super.addInitializer(s=>{s instanceof this&&i(s)})}static getPropertyDescriptor(i,s,n){let o=super.getPropertyDescriptor(i,s,n),a=o;if(this.getOrCreateMap("__propKeys").set(i,s),n.sync&&(a={get:o.get,set(l){let d=this[i];wt(l,d)&&(this[s]=l,this.requestUpdate(i,d,n),this.hasUpdated&&this.performUpdate())},configurable:!0,enumerable:!0}),n.readOnly){let l=a.set;this.addCheckedInitializer(d=>{d[`_set${yr(i)}`]=function(c){l.call(d,c)}}),a={get:a.get,set(){},configurable:!0,enumerable:!0}}if("value"in n&&this.addCheckedInitializer(l=>{let d=typeof n.value=="function"?n.value.call(l):n.value;n.readOnly?l[`_set${yr(i)}`](d):l[i]=d}),n.observer){let l=n.observer;this.getOrCreateMap("__observers").set(i,l),this.addCheckedInitializer(d=>{d[l]||console.warn(`observer method ${l} not defined`)})}if(n.notify){if(!this.__notifyProps)this.__notifyProps=new Set;else if(!this.hasOwnProperty("__notifyProps")){let l=this.__notifyProps;this.__notifyProps=new Set(l)}this.__notifyProps.add(i)}if(n.computed){let l=`__assignComputed${i}`,d=Vi(n.computed);this.prototype[l]=function(...c){this[i]=this[d.method](...c)},this.getOrCreateMap("__computedObservers").set(l,d.observerProps)}return n.attribute||(n.attribute=br(i)),a}static get polylitConfig(){return{asyncFirstRender:!1}}connectedCallback(){super.connectedCallback();let{polylitConfig:i}=this.constructor;!this.hasUpdated&&!i.asyncFirstRender&&this.performUpdate()}firstUpdated(){super.firstUpdated(),this.$||(this.$={}),this.renderRoot.querySelectorAll("[id]").forEach(i=>{this.$[i.id]=i})}ready(){}willUpdate(i){this.constructor.__computedObservers&&this.__runComplexObservers(i,this.constructor.__computedObservers)}updated(i){let s=this.__isReadyInvoked;this.__isReadyInvoked=!0,this.constructor.__observers&&this.__runObservers(i,this.constructor.__observers),this.constructor.__complexObservers&&this.__runComplexObservers(i,this.constructor.__complexObservers),this.__dynamicPropertyObservers&&this.__runDynamicObservers(i,this.__dynamicPropertyObservers),this.__dynamicMethodObservers&&this.__runComplexObservers(i,this.__dynamicMethodObservers),this.constructor.__notifyProps&&this.__runNotifyProps(i,this.constructor.__notifyProps),s||this.ready()}setProperties(i){Object.entries(i).forEach(([s,n])=>{let o=this.constructor.__propKeys.get(s),a=this[o];this[o]=n,this.requestUpdate(s,a)}),this.hasUpdated&&this.performUpdate()}_createMethodObserver(i){let s=Hi(this,"__dynamicMethodObservers"),{method:n,observerProps:o}=Vi(i);s.set(n,o)}_createPropertyObserver(i,s){Hi(this,"__dynamicPropertyObservers").set(s,i)}__runComplexObservers(i,s){s.forEach((n,o)=>{n.some(a=>i.has(a))&&(this[o]?this[o](...n.map(a=>this[a])):console.warn(`observer method ${o} not defined`))})}__runDynamicObservers(i,s){s.forEach((n,o)=>{i.has(n)&&this[o]&&this[o](this[n],i.get(n))})}__runObservers(i,s){i.forEach((n,o)=>{let a=s.get(o);a!==void 0&&this[a]&&this[a](this[o],n)})}__runNotifyProps(i,s){i.forEach((n,o)=>{s.has(o)&&this.dispatchEvent(new CustomEvent(`${br(o)}-changed`,{detail:{value:this[o]}}))})}_get(i,s){return xe(i,s)}_set(i,s,n){vr(i,s,n)}}return t},C=I(Qo);var G=class{constructor(t,e,i={}){this.target=t,this.callback=e,this.forceInitial=i.forceInitial,this._storedNodes=[],this._isSlot=t instanceof HTMLSlotElement,this._connected=!1,this._scheduled=!1,this._boundSchedule=()=>{this._schedule()},this.connect(),i.syncInitial?this.flush():this._schedule()}connect(){this.target.addEventListener("slotchange",this._boundSchedule),this._connected=!0}disconnect(){this.target.removeEventListener("slotchange",this._boundSchedule),this._connected=!1}_schedule(){this._scheduled||(this._scheduled=!0,queueMicrotask(()=>{this._scheduled&&this.flush()}))}flush(){this._connected&&(this._scheduled=!1,this._processNodes())}_collectNodes(){let t=this._isSlot?[this.target]:[...this.target.querySelectorAll("slot")];return[...new Set(t.flatMap(e=>e.assignedNodes({flatten:!0})))]}_groupNodesBySlot(t){let e=new Map;return t.forEach(i=>{let s=i.assignedSlot;e.set(s,e.get(s)??[]),e.get(s).push(i)}),e}_collectMovedNodes(t){let e=this._groupNodesBySlot(t),i=this._groupNodesBySlot(this._storedNodes),s=[];return e.forEach((n,o)=>{let a=i.get(o)||[];new Set(a).difference(new Set(n)).size>0||a.forEach((l,d)=>{n.indexOf(l)!==d&&s.push(l)})}),s}_processNodes(){let t=this._collectNodes(),e=t.filter(n=>!this._storedNodes.includes(n)),i=this._storedNodes.filter(n=>!t.includes(n)),s=this._collectMovedNodes(t);(e.length||i.length||s.length||this.forceInitial)&&this.callback({addedNodes:e,currentNodes:t,movedNodes:s,removedNodes:i}),this.forceInitial&&(this.forceInitial=!1),this._storedNodes=t}};function Ft(r){try{CSS.registerProperty(r)}catch(t){if(t instanceof DOMException&&t.name==="InvalidModificationError")console.warn(`The CSS property ${r.name} has already been registered.`);else throw t}}var wr=(r,...t)=>{let e=document.createElement("style");e.id=r,e.textContent=t.map(i=>i.toString()).join(`
`),document.head.insertAdjacentElement("afterbegin",e)};var Nt=class r extends EventTarget{#t;#s=new Set;#e;#i=!1;constructor(t){super(),this.#t=t,this.#e=new CSSStyleSheet}#n(t){let{propertyName:e}=t;this.#s.has(e)&&this.dispatchEvent(new CustomEvent("property-changed",{detail:{propertyName:e}}))}observe(t){this.connect(),!this.#s.has(t)&&(this.#s.add(t),this.#e.replaceSync(`
      :root::before, :host::before {
        content: '' !important;
        position: absolute !important;
        top: -9999px !important;
        left: -9999px !important;
        visibility: hidden !important;
        transition: 1ms allow-discrete step-end !important;
        transition-property: ${[...this.#s].join(", ")} !important;
      }
    `))}connect(){this.#i||(this.#t.adoptedStyleSheets.unshift(this.#e),this.#r.addEventListener("transitionstart",t=>this.#n(t)),this.#r.addEventListener("transitionend",t=>this.#n(t)),this.#i=!0)}disconnect(){this.#s.clear(),this.#t.adoptedStyleSheets=this.#t.adoptedStyleSheets.filter(t=>t!==this.#e),this.#r.removeEventListener("transitionstart",this.#n),this.#r.removeEventListener("transitionend",this.#n),this.#i=!1}get#r(){return this.#t.documentElement??this.#t.host}static for(t){return t.__cssPropertyObserver||=new r(t),t.__cssPropertyObserver}};function Zo(r){let{baseStyles:t,themeStyles:e,elementStyles:i,lumoInjector:s}=r.constructor,n=r.__lumoStyleSheet;return n?[...s.includeBaseStyles?t??i:[],n,...e??[]]:i}function ji(r){bt(r.shadowRoot,Zo(r))}function Ui(r,t){r.__lumoStyleSheet=t,ji(r)}function Bt(r){r.__lumoStyleSheet=void 0,ji(r)}var xr=new Set;function qi(r){xr.has(r)||(xr.add(r),console.warn(r))}var Cr=new WeakMap;function Sr(r){try{return r.media.mediaText}catch{return qi('[LumoInjector] Browser denied to access property "mediaText" for some CSS rules, so they were skipped.'),""}}function ea(r){try{return r.cssRules}catch{return qi('[LumoInjector] Browser denied to access property "cssRules" for some CSS stylesheets, so they were skipped.'),[]}}function Er(r,t={tags:new Map,modules:new Map}){for(let e of ea(r)){if(e instanceof CSSImportRule){let i=Sr(e);i.startsWith("lumo_")?t.modules.set(i,[...e.styleSheet.cssRules]):Er(e.styleSheet,t);continue}if(e instanceof CSSMediaRule){let i=Sr(e);i.startsWith("lumo_")&&t.modules.set(i,[...e.cssRules]);continue}if(e instanceof CSSStyleRule&&e.cssText.includes("-inject")){for(let i of e.style){let s=i.match(/^--_lumo-(.*)-inject-modules$/u)?.[1];if(!s)continue;let n=e.style.getPropertyValue(i);t.tags.set(s,n.split(",").map(o=>o.trim().replace(/'|"/gu,"")))}continue}}return t}function kr(r){let t=new Map,e=new Map;for(let i of r){let s=Cr.get(i);s||(s=Er(i),Cr.set(i,s)),t=new Map([...t,...s.tags]),e=new Map([...e,...s.modules])}return{tags:t,modules:e}}function Wi(r){return`--_lumo-${r.is}-inject`}var Vt=class{#t;#s;#e=new Map;#i=new Map;constructor(t=document){this.#t=t,this.handlePropertyChange=this.handlePropertyChange.bind(this),this.#s=Nt.for(t),this.#s.addEventListener("property-changed",this.handlePropertyChange)}disconnect(){this.#s.removeEventListener("property-changed",this.handlePropertyChange),this.#e.clear(),this.#i.values().forEach(t=>t.forEach(Bt))}forceUpdate(){for(let t of this.#e.keys())this.#r(t)}componentConnected(t){let{lumoInjector:e}=t.constructor,{is:i}=e;this.#i.set(i,this.#i.get(i)??new Set),this.#i.get(i).add(t);let s=this.#e.get(i);if(s){s.cssRules.length>0&&Ui(t,s);return}this.#n(i);let n=Wi(e);this.#s.observe(n)}componentDisconnected(t){let{is:e}=t.constructor.lumoInjector;this.#i.get(e)?.delete(t),Bt(t)}handlePropertyChange(t){let{propertyName:e}=t.detail,i=e.match(/^--_lumo-(.*)-inject$/u)?.[1];i&&this.#r(i)}#n(t){this.#e.set(t,new CSSStyleSheet),this.#r(t)}#r(t){let{tags:e,modules:i}=kr(this.#o),s=(e.get(t)??[]).flatMap(o=>i.get(o)??[]).map(o=>o.cssText).join(`
`),n=this.#e.get(t);n.replaceSync(s),this.#i.get(t)?.forEach(o=>{s?Ui(o,n):Bt(o)})}get#o(){let t=new Set;for(let e of[this.#t,document])t=t.union(new Set(e.styleSheets)),t=t.union(new Set(e.adoptedStyleSheets));return[...t]}};var Ar=new Set;function $r(r){let t=r.getRootNode();return t.host&&t.host.constructor.version?$r(t.host):t}var k=r=>class extends r{static finalize(){super.finalize();let e=Wi(this.lumoInjector);this.is&&!Ar.has(e)&&(Ar.add(e),Ft({name:e,syntax:"<number>",inherits:!0,initialValue:"0"}))}static get lumoInjector(){return{is:this.is,includeBaseStyles:!1}}connectedCallback(){super.connectedCallback();let e=$r(this);e.__lumoInjectorDisabled||this.isConnected&&(e.__lumoInjector||=new Vt(e),this.__lumoInjector=e.__lumoInjector,this.__lumoInjector.componentConnected(this))}disconnectedCallback(){super.disconnectedCallback(),this.__lumoInjector&&(this.__lumoInjector.componentDisconnected(this),this.__lumoInjector=void 0)}};var Ht=r=>class extends r{static get properties(){return{_theme:{type:String,readOnly:!0}}}static get observedAttributes(){return[...super.observedAttributes,"theme"]}attributeChangedCallback(e,i,s){super.attributeChangedCallback(e,i,s),e==="theme"&&this._set_theme(s)}};var Gi=[],ta=new Set,ia=new Set;function sa(r){return r&&Object.prototype.hasOwnProperty.call(r,"__themes")}function ra(r,t){return(r||"").split(" ").some(e=>new RegExp(`^${e.split("*").join(".*")}$`,"u").test(t))}function na(r){return r.map(t=>t.cssText).join(`
`)}var oa="vaadin-themable-mixin-style";function aa(r,t){let e=document.createElement("style");e.id=oa,e.textContent=na(r),t.content.appendChild(e)}function la(r=""){let t=0;return r.startsWith("lumo-")||r.startsWith("material-")?t=1:r.startsWith("vaadin-")&&(t=2),t}function Tr(r){let t=[];return r.include&&[].concat(r.include).forEach(e=>{let i=Gi.find(s=>s.moduleId===e);i?t.push(...Tr(i),...i.styles):console.warn(`Included moduleId ${e} not found in style registry`)},r.styles),t}function da(r){let t=`${r}-default-theme`,e=Gi.filter(i=>i.moduleId!==t&&ra(i.themeFor,r)).map(i=>({...i,styles:[...Tr(i),...i.styles],includePriority:la(i.moduleId)})).sort((i,s)=>s.includePriority-i.includePriority);return e.length>0?e:Gi.filter(i=>i.moduleId===t)}var A=r=>class extends Ht(r){constructor(){super(),ta.add(new WeakRef(this))}static finalize(){if(super.finalize(),this.is&&ia.add(this.is),this.elementStyles)return;let e=this.prototype._template;!e||sa(this)||aa(this.getStylesForThis(),e)}static finalizeStyles(e){return this.baseStyles=e?[e].flat(1/0):[],this.themeStyles=this.getStylesForThis(),[...this.baseStyles,...this.themeStyles]}static getStylesForThis(){let e=r.__themes||[],i=Object.getPrototypeOf(this.prototype),s=(i?i.constructor.__themes:[])||[];this.__themes=[...e,...s,...da(this.is)];let n=this.__themes.flatMap(o=>o.styles);return n.filter((o,a)=>a===n.lastIndexOf(o))}};["--vaadin-text-color","--vaadin-text-color-disabled","--vaadin-text-color-secondary","--vaadin-border-color","--vaadin-border-color-secondary","--vaadin-background-color"].forEach(r=>{Ft({name:r,syntax:"<color>",inherits:!0,initialValue:"transparent"})});wr("vaadin-base",m`
    @layer vaadin.base {
      html {
        /* Background color */
        --vaadin-background-color: light-dark(#fff, #222);

        /* Container colors */
        --vaadin-background-container: color-mix(in oklab, var(--vaadin-text-color) 5%, var(--vaadin-background-color));
        --vaadin-background-container-strong: color-mix(
          in oklab,
          var(--vaadin-text-color) 10%,
          var(--vaadin-background-color)
        );

        /* Border colors */
        --vaadin-border-color-secondary: color-mix(in oklab, var(--vaadin-text-color) 24%, transparent);
        --vaadin-border-color: color-mix(in oklab, var(--vaadin-text-color) 48%, transparent); /* Above 3:1 contrast */

        /* Text colors */
        /* Above 3:1 contrast */
        --vaadin-text-color-disabled: color-mix(in oklab, var(--vaadin-text-color) 48%, transparent);
        /* Above 4.5:1 contrast */
        --vaadin-text-color-secondary: color-mix(in oklab, var(--vaadin-text-color) 68%, transparent);
        /* Above 7:1 contrast */
        --vaadin-text-color: light-dark(#1f1f1f, white);

        /* Padding */
        --vaadin-padding-xs: 6px;
        --vaadin-padding-s: 8px;
        --vaadin-padding-m: 12px;
        --vaadin-padding-l: 16px;
        --vaadin-padding-xl: 24px;
        --vaadin-padding-block-container: var(--vaadin-padding-xs);
        --vaadin-padding-inline-container: var(--vaadin-padding-s);

        /* Gap/spacing */
        --vaadin-gap-xs: 6px;
        --vaadin-gap-s: 8px;
        --vaadin-gap-m: 12px;
        --vaadin-gap-l: 16px;
        --vaadin-gap-xl: 24px;

        /* Border radius */
        --vaadin-radius-s: 3px;
        --vaadin-radius-m: 6px;
        --vaadin-radius-l: 12px;

        /* Focus outline */
        --vaadin-focus-ring-width: 2px;
        --vaadin-focus-ring-color: var(--vaadin-text-color);

        /* Icons, used as mask-image */
        --_vaadin-icon-arrow-up: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 7-7 7 7"/><path d="M12 19V5"/></svg>');
        --_vaadin-icon-calendar: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/></svg>');
        --_vaadin-icon-checkmark: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="m4.5 12.75 6 6 9-13.5" /></svg>');
        --_vaadin-icon-chevron-down: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>');
        --_vaadin-icon-chevron-right: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>');
        --_vaadin-icon-clock: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6v6l4 2"/><circle cx="12" cy="12" r="10"/></svg>');
        --_vaadin-icon-cross: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18 18 6M6 6l12 12" /></svg>');
        --_vaadin-icon-drag: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"><path d="M11 7c0 .82843-.6716 1.5-1.5 1.5C8.67157 8.5 8 7.82843 8 7s.67157-1.5 1.5-1.5c.8284 0 1.5.67157 1.5 1.5Zm0 5c0 .8284-.6716 1.5-1.5 1.5-.82843 0-1.5-.6716-1.5-1.5s.67157-1.5 1.5-1.5c.8284 0 1.5.6716 1.5 1.5Zm0 5c0 .8284-.6716 1.5-1.5 1.5-.82843 0-1.5-.6716-1.5-1.5s.67157-1.5 1.5-1.5c.8284 0 1.5.6716 1.5 1.5Zm5-10c0 .82843-.6716 1.5-1.5 1.5S13 7.82843 13 7s.6716-1.5 1.5-1.5S16 6.17157 16 7Zm0 5c0 .8284-.6716 1.5-1.5 1.5S13 12.8284 13 12s.6716-1.5 1.5-1.5 1.5.6716 1.5 1.5Zm0 5c0 .8284-.6716 1.5-1.5 1.5S13 17.8284 13 17s.6716-1.5 1.5-1.5 1.5.6716 1.5 1.5Z" fill="currentColor"/></svg>');
        --_vaadin-icon-ellipsis: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/></svg>');
        --_vaadin-icon-eye: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" /><path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" /></svg>');
        --_vaadin-icon-eye-slash: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M3.98 8.223A10.477 10.477 0 0 0 1.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.451 10.451 0 0 1 12 4.5c4.756 0 8.773 3.162 10.065 7.498a10.522 10.522 0 0 1-4.293 5.774M6.228 6.228 3 3m3.228 3.228 3.65 3.65m7.894 7.894L21 21m-3.228-3.228-3.65-3.65m0 0a3 3 0 1 0-4.243-4.243m4.242 4.242L9.88 9.88" /></svg>');
        --_vaadin-icon-file: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/></svg>');
        --_vaadin-icon-fullscreen: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M3.75 3.75v4.5m0-4.5h4.5m-4.5 0L9 9M3.75 20.25v-4.5m0 4.5h4.5m-4.5 0L9 15M20.25 3.75h-4.5m4.5 0v4.5m0-4.5L15 9m5.25 11.25h-4.5m4.5 0v-4.5m0 4.5L15 15" /></svg>');
        --_vaadin-icon-image: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>');
        --_vaadin-icon-link: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>');
        --_vaadin-icon-menu: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" /></svg>');
        --_vaadin-icon-minus: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/></svg>');
        --_vaadin-icon-paper-airplane: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M6 12 3.269 3.125A59.769 59.769 0 0 1 21.485 12 59.768 59.768 0 0 1 3.27 20.875L5.999 12Zm0 0h7.5" /></svg>');
        --_vaadin-icon-pen: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/><path d="m15 5 4 4"/></svg>');
        --_vaadin-icon-play: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M5.25 5.653c0-.856.917-1.398 1.667-.986l11.54 6.347a1.125 1.125 0 0 1 0 1.972l-11.54 6.347a1.125 1.125 0 0 1-1.667-.986V5.653Z" /></svg>');
        --_vaadin-icon-plus: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>');
        --_vaadin-icon-redo: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 7v6h-6"/><path d="M3 17a9 9 0 0 1 9-9 9 9 0 0 1 6 2.3l3 2.7"/></svg>');
        --_vaadin-icon-refresh: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"><path d="M22 10C22 10 19.995 7.26822 18.3662 5.63824C16.7373 4.00827 14.4864 3 12 3C7.02944 3 3 7.02944 3 12C3 16.9706 7.02944 21 12 21C16.1031 21 19.5649 18.2543 20.6482 14.5M22 10V4M22 10H16" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>');
        --_vaadin-icon-resize: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><path fill-rule="evenodd" clip-rule="evenodd" d="M18.5303 7.46967c.2929.29289.2929.76777 0 1.06066L8.53033 18.5304c-.29289.2929-.76777.2929-1.06066 0s-.29289-.7678 0-1.0607L17.4697 7.46967c.2929-.29289.7677-.29289 1.0606 0Zm0 4.50003c.2929.2929.2929.7678 0 1.0607l-5.5 5.5c-.2929.2928-.7677.2928-1.0606 0-.2929-.2929-.2929-.7678 0-1.0607l5.4999-5.5c.2929-.2929.7678-.2929 1.0607 0Zm0 4.5c.2929.2928.2929.7677 0 1.0606l-1 1.0001c-.2929.2928-.7677.2929-1.0606 0-.2929-.2929-.2929-.7678 0-1.0607l1-1c.2929-.2929.7677-.2929 1.0606 0Z" fill="currentColor"/></svg>');
        --_vaadin-icon-slash: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"><rect x="13.7812" y="4.22583" width="1.5" height="16" rx="0.75" transform="rotate(20 13.7812 4.22583)" fill="currentColor"/></svg>');
        --_vaadin-icon-sort: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="8" height="12" viewBox="0 0 8 12" fill="none"><path d="M7.49854 6.99951C7.92795 6.99951 8.15791 7.50528 7.87549 7.82861L4.37646 11.8296C4.17728 12.0571 3.82272 12.0571 3.62354 11.8296L0.125488 7.82861C-0.157248 7.50531 0.0719873 6.99956 0.501465 6.99951H7.49854ZM3.62354 0.17041C3.82275 -0.0573875 4.17725 -0.0573848 4.37646 0.17041L7.87549 4.17041C8.15825 4.49373 7.92806 5.00049 7.49854 5.00049L0.501465 4.99951C0.0719873 4.99946 -0.157248 4.49371 0.125488 4.17041L3.62354 0.17041Z" fill="black"/></svg>');
        --_vaadin-icon-undo: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"/></svg>');
        --_vaadin-icon-upload: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="m17 8-5-5-5 5"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/></svg>');
        --_vaadin-icon-user: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>');
        --_vaadin-icon-warn: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>');

        /* Cursors for interactive elements */
        --vaadin-clickable-cursor: pointer;
        --vaadin-disabled-cursor: not-allowed;

        /* Use units so that the values can be used in calc() */
        --safe-area-inset-top: env(safe-area-inset-top, 0px);
        --safe-area-inset-right: env(safe-area-inset-right, 0px);
        --safe-area-inset-bottom: env(safe-area-inset-bottom, 0px);
        --safe-area-inset-left: env(safe-area-inset-left, 0px);
        --safe-area-inset-inline-start: var(--safe-area-inset-left);
        --safe-area-inset-inline-end: var(--safe-area-inset-right);

        &:dir(rtl) {
          --safe-area-inset-inline-start: var(--safe-area-inset-right);
          --safe-area-inset-inline-end: var(--safe-area-inset-left);
        }
      }

      @supports not (color: hsl(0 0 0)) {
        html {
          --_vaadin-safari-17-deg: 1deg;
        }
      }

      @media (forced-colors: active) {
        html {
          --vaadin-background-color: Canvas;
          --vaadin-border-color: CanvasText;
          --vaadin-border-color-secondary: CanvasText;
          --vaadin-text-color-disabled: CanvasText;
          --vaadin-text-color-secondary: CanvasText;
          --vaadin-text-color: CanvasText;
          --vaadin-icon-color: CanvasText;
          --vaadin-focus-ring-color: Highlight;
        }
      }
    }
  `);var Ir=m`
  :host {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    vertical-align: baseline;
    box-sizing: border-box;
    gap: var(--vaadin-badge-gap, 0.25em);
    padding: var(--vaadin-badge-padding, 0 calc(0.5lh - 0.25em));
    font-size: var(--vaadin-badge-font-size, 0.875rem);
    font-family: var(--vaadin-badge-font-family, inherit);
    font-weight: var(--vaadin-badge-font-weight, 500);
    line-height: var(--vaadin-badge-line-height, 1lh);
    color: var(--vaadin-badge-text-color, var(--vaadin-text-color));
    background: var(--vaadin-badge-background, transparent);
    border: var(--vaadin-badge-border-width, 1px) solid var(--vaadin-badge-border-color, var(--vaadin-border-color));
    border-radius: var(--vaadin-badge-border-radius, 100vh);
    min-width: calc(1lh + var(--vaadin-badge-border-width, 1px) * 2);
    white-space: nowrap;
    --vaadin-icon-size: 1em;
    /* prevent from stretching */
    height: round(1lh + var(--vaadin-badge-border-width, 1px) * 2, 0.125rem);
    flex: none;
    /* Only reserve 1lh of space (treat border as an outline) */
    margin: calc(var(--vaadin-badge-border-width, 1px) * -1);
  }

  :host([hidden]) {
    display: none !important;
  }

  [part='content'] {
    overflow: hidden;
    text-overflow: ellipsis;
  }

  :host(:not([has-icon])) [part='icon'],
  :host(:not([has-content])) [part='content'],
  :host(:not([has-number])) [part='number'] {
    display: none;
  }

  :host(:is([theme~='filled'], [theme~='dot'])) {
    background: var(--vaadin-text-color);
    color: var(--vaadin-background-color);
  }

  :host([theme~='icon-only']),
  :host([has-icon]:not([has-content], [has-number])) {
    padding: 0;
  }

  :host([theme~='icon-only']),
  :host([theme~='number-only']) {
    gap: 0;
  }

  :host([theme~='dot']) {
    min-width: 0;
    width: round(0.5em, 0.125rem);
    height: round(0.5em, 0.125rem);
    padding: 0;
    margin: 0;
  }

  @media (forced-colors: active) {
    :host {
      border: 1px solid !important;
    }
  }
`;var Ki=class extends M(A(C(k(b)))){static get is(){return"vaadin-badge"}static get styles(){return[Ir,Ot]}static get lumoInjector(){return{...super.lumoInjector,includeBaseStyles:!0}}static get properties(){return{number:{type:Number}}}render(){let t=(this._theme||"").split(" "),e=t.includes("icon-only"),i=t.includes("number-only"),s=t.includes("dot");return h`
      <div part="icon" class="${Mt({"sr-only":i||s})}">
        <slot name="icon"></slot>
      </div>
      <div part="number" class="${Mt({"sr-only":e||s})}">${this.number}</div>
      <div part="content" class="${Mt({"sr-only":i||e||s})}">
        <slot></slot>
      </div>
    `}willUpdate(t){super.willUpdate(t),t.has("number")&&this.toggleAttribute("has-number",this.number!=null)}firstUpdated(){super.firstUpdated();let t=this.shadowRoot.querySelector("slot:not([name])");this.__slotObserver=new G(t,({currentNodes:i})=>{this.toggleAttribute("has-content",i.filter(s=>!Lt(s)).length>0)},{syncInitial:!0});let e=this.shadowRoot.querySelector('slot[name="icon"]');this.__iconSlotObserver=new G(e,({currentNodes:i})=>{this.toggleAttribute("has-icon",i.length>0)},{syncInitial:!0})}};x(Ki);var ca=0;function jt(){return ca++}var D=class extends EventTarget{static generateId(t,e="default"){return`${e}-${t.localName}-${jt()}`}constructor(t,e,i,s={}){super();let{initializer:n,multiple:o,observe:a,useUniqueId:l,uniqueIdPrefix:d}=s;this.host=t,this.slotName=e,this.tagName=i,this.observe=typeof a=="boolean"?a:!0,this.multiple=typeof o=="boolean"?o:!1,this.slotInitializer=n,o&&(this.nodes=[]),l&&(this.defaultId=this.constructor.generateId(t,d||e))}hostConnected(){this.initialized||(this.multiple?this.initMultiple():this.initSingle(),this.observe&&this.observeSlot(),this.initialized=!0)}initSingle(){let t=this.getSlotChild();t?(this.node=t,this.initAddedNode(t)):(t=this.attachDefaultNode(),this.initNode(t))}initMultiple(){let t=this.getSlotChildren();if(t.length===0){let e=this.attachDefaultNode();e&&(this.nodes=[e],this.initNode(e))}else this.nodes=t,t.forEach(e=>{this.initAddedNode(e)})}attachDefaultNode(){let{host:t,slotName:e,tagName:i}=this,s=this.defaultNode;return!s&&i&&(s=document.createElement(i),s instanceof Element&&(e!==""&&s.setAttribute("slot",e),this.defaultNode=s)),s&&(this.node=s,t.appendChild(s)),s}getSlotChildren(){let{slotName:t}=this;return Array.from(this.host.childNodes).filter(e=>e.nodeType===Node.ELEMENT_NODE&&e.hasAttribute("data-slot-ignore")?!1:e.nodeType===Node.ELEMENT_NODE&&e.slot===t||e.nodeType===Node.TEXT_NODE&&e.textContent.trim()&&t==="")}getSlotChild(){return this.getSlotChildren()[0]}initNode(t){let{slotInitializer:e}=this;e&&e(t,this.host)}initCustomNode(t){}teardownNode(t){}initAddedNode(t){t!==this.defaultNode&&(this.initCustomNode(t),this.initNode(t))}observeSlot(){let{slotName:t}=this,e=t===""?"slot:not([name])":`slot[name=${t}]`,i=this.host.shadowRoot.querySelector(e);this.__slotObserver=new G(i,({addedNodes:s,removedNodes:n})=>{let o=this.multiple?this.nodes:[this.node],a=s.filter(l=>!Lt(l)&&!o.includes(l)&&!(l.nodeType===Node.ELEMENT_NODE&&l.hasAttribute("data-slot-ignore")));n.length&&(this.nodes=o.filter(l=>!n.includes(l)),n.forEach(l=>{this.teardownNode(l)})),a?.length>0&&(this.multiple?(this.defaultNode&&this.defaultNode.remove(),this.nodes=[...o,...a].filter(l=>l!==this.defaultNode),a.forEach(l=>{this.initAddedNode(l)})):(this.node&&this.node.remove(),this.node=a[0],this.initAddedNode(this.node)))})}};var N=class extends D{constructor(t){super(t,"tooltip"),this.setTarget(t),this.__onContentChange=this.__onContentChange.bind(this)}initCustomNode(t){t.target=this.target,this.ariaTarget!==void 0&&(t.ariaTarget=this.ariaTarget),this.context!==void 0&&(t.context=this.context),this.manual!==void 0&&(t.manual=this.manual),this.position!==void 0&&(t._position=this.position),this.shouldShow!==void 0&&(t.shouldShow=this.shouldShow),this.manual||this.host.setAttribute("has-tooltip",""),this.__notifyChange(t),t.addEventListener("content-changed",this.__onContentChange)}teardownNode(t){this.manual||this.host.removeAttribute("has-tooltip"),t.removeEventListener("content-changed",this.__onContentChange),this.__notifyChange(null)}setAriaTarget(t){this.ariaTarget=t;let e=this.node;e&&(e.ariaTarget=t)}setContext(t){this.context=t;let e=this.node;e&&(e.context=t)}setManual(t){this.manual=t;let e=this.node;e&&(e.manual=t)}setPosition(t){this.position=t;let e=this.node;e&&(e._position=t)}setShouldShow(t){this.shouldShow=t;let e=this.node;e&&(e.shouldShow=t)}setTarget(t){this.target=t;let e=this.node;e&&(e.target=t)}open(t){let e=this.node;e?.isConnected&&e._stateController.open(t)}close(t){let e=this.node;e&&e._stateController.close(t)}__onContentChange(t){this.__notifyChange(t.target)}__notifyChange(t){this.dispatchEvent(new CustomEvent("tooltip-changed",{detail:{node:t}}))}};var Rr=m`
  :host {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    text-align: center;
    gap: var(--vaadin-button-gap, 0 var(--vaadin-gap-s));
    white-space: var(--vaadin-button-label-wrap, normal);
    -webkit-tap-highlight-color: transparent;
    -webkit-user-select: none;
    user-select: none;
    cursor: var(--vaadin-clickable-cursor);
    box-sizing: border-box;
    flex-shrink: 0;
    height: var(--vaadin-button-height, fit-content);
    margin: var(--vaadin-button-margin, 0);
    padding: var(--vaadin-button-padding, var(--vaadin-padding-block-container) var(--vaadin-padding-inline-container));
    font-family: var(--vaadin-button-font-family, inherit);
    font-size: var(--vaadin-button-font-size, inherit);
    line-height: var(--vaadin-button-line-height, inherit);
    font-weight: var(--vaadin-button-font-weight, 500);
    color: var(--vaadin-button-text-color, var(--vaadin-text-color));
    background: var(--vaadin-button-background, var(--vaadin-background-container));
    background-origin: border-box;
    border: var(--vaadin-button-border-width, 1px) solid
      var(--vaadin-button-border-color, var(--vaadin-border-color-secondary));
    border-radius: var(--vaadin-button-border-radius, var(--vaadin-radius-m));
    touch-action: manipulation;
  }

  :host([hidden]) {
    display: none !important;
  }

  .vaadin-button-container,
  [part='prefix'],
  [part='suffix'] {
    display: contents;
  }

  [part='label'] {
    overflow: hidden;
    text-overflow: ellipsis;
  }

  :host(:is([focus-ring], :focus-visible)) {
    outline: var(--vaadin-focus-ring-width) solid var(--vaadin-focus-ring-color);
    outline-offset: 1px;
  }

  :host([theme~='primary']) {
    --vaadin-button-background: var(--vaadin-text-color);
    --vaadin-button-text-color: var(--vaadin-background-color);
    --vaadin-button-border-color: transparent;
  }

  :host([theme~='tertiary']) {
    background: transparent;
    border-color: transparent;
  }

  :host([disabled]) {
    pointer-events: var(--_vaadin-button-disabled-pointer-events, none);
    cursor: var(--vaadin-disabled-cursor);
    opacity: 0.5;
  }

  :host([disabled][theme~='primary']) {
    --vaadin-button-text-color: var(--vaadin-background-container-strong);
    --vaadin-button-background: var(--vaadin-text-color-disabled);
  }

  @media (forced-colors: active) {
    :host {
      --vaadin-button-border-width: 1px;
      --vaadin-button-background: ButtonFace;
      --vaadin-button-text-color: ButtonText;
    }

    :host([theme~='primary']) {
      forced-color-adjust: none;
      --vaadin-button-background: CanvasText;
      --vaadin-button-text-color: Canvas;
      --vaadin-icon-color: Canvas;
    }

    ::slotted(*) {
      forced-color-adjust: auto;
    }

    :host([disabled]) {
      --vaadin-button-background: transparent !important;
      --vaadin-button-border-color: GrayText !important;
      --vaadin-button-text-color: GrayText !important;
      opacity: 1;
    }
  }
`;var ha=!1,ua=r=>r,Zi=typeof document.head.style.touchAction=="string",Xi="__polymerGestures",Yi="__polymerGesturesHandled",Qi="__polymerGesturesTouchAction",Pr=25,Mr=5,pa=2,fa=["mousedown","mousemove","mouseup","click"],_a=[0,1,4,2],ma=(function(){try{return new MouseEvent("test",{buttons:1}).buttons===1}catch{return!1}})();function es(r){return fa.indexOf(r)>-1}var Lr=!1;(function(){try{let r=Object.defineProperty({},"passive",{get(){Lr=!0}});window.addEventListener("test",null,r),window.removeEventListener("test",null,r)}catch{}})();function ga(r){if(!(es(r)||r==="touchend")&&Zi&&Lr&&ha)return{passive:!0}}var va=navigator.userAgent.match(/iP(?:[oa]d|hone)|Android/u),ba={button:!0,command:!0,fieldset:!0,input:!0,keygen:!0,optgroup:!0,option:!0,select:!0,textarea:!0};function Se(r){let t=r.type;if(!es(t))return!1;if(t==="mousemove"){let i=r.buttons??1;return r instanceof window.MouseEvent&&!ma&&(i=_a[r.which]||0),!!(i&1)}return(r.button??0)===0}function ya(r){if(r.type==="click"){if(r.detail===0)return!0;let t=de(r);if(!t.nodeType||t.nodeType!==Node.ELEMENT_NODE)return!0;let e=t.getBoundingClientRect(),i=r.pageX,s=r.pageY;return!(i>=e.left&&i<=e.right&&s>=e.top&&s<=e.bottom)}return!1}var se={mouse:{target:null,mouseIgnoreJob:null},touch:{x:0,y:0,id:-1,scrollDecided:!1}};function wa(r){let t="auto",e=Fr(r);for(let i=0,s;i<e.length;i++)if(s=e[i],s[Qi]){t=s[Qi];break}return t}function zr(r,t,e){r.movefn=t,r.upfn=e,document.addEventListener("mousemove",t),document.addEventListener("mouseup",e)}function Me(r){document.removeEventListener("mousemove",r.movefn),document.removeEventListener("mouseup",r.upfn),r.movefn=null,r.upfn=null}var Fr=window.ShadyDOM&&window.ShadyDOM.noPatch?window.ShadyDOM.composedPath:r=>r.composedPath&&r.composedPath()||[],ts={},Ce=[];function xa(r,t){let e=document.elementFromPoint(r,t),i=e;for(;i?.shadowRoot&&!window.ShadyDOM;){let s=i;if(i=i.shadowRoot.elementFromPoint(r,t),s===i)break;i&&(e=i)}return e}function de(r){let t=Fr(r);return t.length>0?t[0]:r.target}function Ca(r){let t=r.type,i=r.currentTarget[Xi];if(!i)return;let s=i[t];if(!s)return;if(!r[Yi]&&(r[Yi]={},t.startsWith("touch"))){let o=r.changedTouches[0];if(t==="touchstart"&&r.touches.length===1&&(se.touch.id=o.identifier),se.touch.id!==o.identifier)return;Zi||(t==="touchstart"||t==="touchmove")&&Sa(r)}let n=r[Yi];if(!n.skip){for(let o=0,a;o<Ce.length;o++)a=Ce[o],s[a.name]&&!n[a.name]&&a.flow&&a.flow.start.indexOf(r.type)>-1&&a.reset&&a.reset();for(let o=0,a;o<Ce.length;o++)a=Ce[o],s[a.name]&&!n[a.name]&&(n[a.name]=!0,a[t](r))}}function Sa(r){let t=r.changedTouches[0],e=r.type;if(e==="touchstart")se.touch.x=t.clientX,se.touch.y=t.clientY,se.touch.scrollDecided=!1;else if(e==="touchmove"){if(se.touch.scrollDecided)return;se.touch.scrollDecided=!0;let i=wa(r),s=!1,n=Math.abs(se.touch.x-t.clientX),o=Math.abs(se.touch.y-t.clientY);r.cancelable&&(i==="none"?s=!0:i==="pan-x"?s=o>n:i==="pan-y"&&(s=n>o)),s?r.preventDefault():Ut("track")}}function Ee(r,t,e){return ts[t]?(Ea(r,t,e),!0):!1}function Ea(r,t,e){let i=ts[t],s=i.deps,n=i.name,o=r[Xi];o||(r[Xi]=o={});for(let a=0,l,d;a<s.length;a++)l=s[a],!(va&&es(l)&&l!=="click")&&(d=o[l],d||(o[l]=d={_count:0}),d._count===0&&r.addEventListener(l,Ca,ga(l)),d[n]=(d[n]||0)+1,d._count=(d._count||0)+1);r.addEventListener(t,e),i.touchAction&&qt(r,i.touchAction)}function is(r){Ce.push(r),r.emits.forEach(t=>{ts[t]=r})}function ka(r){for(let t=0,e;t<Ce.length;t++){e=Ce[t];for(let i=0,s;i<e.emits.length;i++)if(s=e.emits[i],s===r)return e}return null}function qt(r,t){Zi&&r instanceof HTMLElement&&T.run(()=>{r.style.touchAction=t}),r[Qi]=t}function ss(r,t,e){let i=new Event(t,{bubbles:!0,cancelable:!0,composed:!0});if(i.detail=e,ua(r).dispatchEvent(i),i.defaultPrevented){let s=e.preventer||e.sourceEvent;s?.preventDefault&&s.preventDefault()}}function Ut(r){let t=ka(r);t.info&&(t.info.prevent=!0)}is({name:"downup",deps:["mousedown","touchstart","touchend"],flow:{start:["mousedown","touchstart"],end:["mouseup","touchend"]},emits:["down","up"],info:{movefn:null,upfn:null},reset(){Me(this.info)},mousedown(r){if(!Se(r))return;let t=de(r),e=this,i=n=>{Se(n)||(ot("up",t,n),Me(e.info))},s=n=>{Se(n)&&ot("up",t,n),Me(e.info)};zr(this.info,i,s),ot("down",t,r)},touchstart(r){ot("down",de(r),r.changedTouches[0],r)},touchend(r){ot("up",de(r),r.changedTouches[0],r)}});function ot(r,t,e,i){t&&ss(t,r,{x:e.clientX,y:e.clientY,sourceEvent:e,preventer:i,prevent(s){return Ut(s)}})}is({name:"track",touchAction:"none",deps:["mousedown","touchstart","touchmove","touchend"],flow:{start:["mousedown","touchstart"],end:["mouseup","touchend"]},emits:["track"],info:{x:0,y:0,state:"start",started:!1,moves:[],addMove(r){this.moves.length>pa&&this.moves.shift(),this.moves.push(r)},movefn:null,upfn:null,prevent:!1},reset(){this.info.state="start",this.info.started=!1,this.info.moves=[],this.info.x=0,this.info.y=0,this.info.prevent=!1,Me(this.info)},mousedown(r){if(!Se(r))return;let t=de(r),e=this,i=n=>{let o=n.clientX,a=n.clientY;Or(e.info,o,a)&&(e.info.state=e.info.started?n.type==="mouseup"?"end":"track":"start",e.info.state==="start"&&Ut("tap"),e.info.addMove({x:o,y:a}),Se(n)||(e.info.state="end",Me(e.info)),t&&Ji(e.info,t,n),e.info.started=!0)},s=n=>{e.info.started&&i(n),Me(e.info)};zr(this.info,i,s),this.info.x=r.clientX,this.info.y=r.clientY},touchstart(r){let t=r.changedTouches[0];this.info.x=t.clientX,this.info.y=t.clientY},touchmove(r){let t=de(r),e=r.changedTouches[0],i=e.clientX,s=e.clientY;Or(this.info,i,s)&&(this.info.state==="start"&&Ut("tap"),this.info.addMove({x:i,y:s}),Ji(this.info,t,e),this.info.state="track",this.info.started=!0)},touchend(r){let t=de(r),e=r.changedTouches[0];this.info.started&&(this.info.state="end",this.info.addMove({x:e.clientX,y:e.clientY}),Ji(this.info,t,e))}});function Or(r,t,e){if(r.prevent)return!1;if(r.started)return!0;let i=Math.abs(r.x-t),s=Math.abs(r.y-e);return i>=Mr||s>=Mr}function Ji(r,t,e){if(!t)return;let i=r.moves[r.moves.length-2],s=r.moves[r.moves.length-1],n=s.x-r.x,o=s.y-r.y,a,l=0;i&&(a=s.x-i.x,l=s.y-i.y),ss(t,"track",{state:r.state,x:e.clientX,y:e.clientY,dx:n,dy:o,ddx:a,ddy:l,sourceEvent:e,hover(){return xa(e.clientX,e.clientY)}})}is({name:"tap",deps:["mousedown","click","touchstart","touchend"],flow:{start:["mousedown","touchstart"],end:["click","touchend"]},emits:["tap"],info:{x:NaN,y:NaN,prevent:!1},reset(){this.info.x=NaN,this.info.y=NaN,this.info.prevent=!1},mousedown(r){Se(r)&&(this.info.x=r.clientX,this.info.y=r.clientY)},click(r){Se(r)&&Dr(this.info,r)},touchstart(r){let t=r.changedTouches[0];this.info.x=t.clientX,this.info.y=t.clientY},touchend(r){Dr(this.info,r.changedTouches[0],r)}});function Dr(r,t,e){let i=Math.abs(t.clientX-r.x),s=Math.abs(t.clientY-r.y),n=de(e||t);!n||ba[n.localName]&&n.hasAttribute("disabled")||(isNaN(i)||isNaN(s)||i<=Pr&&s<=Pr||ya(t))&&(r.prevent||ss(n,"tap",{x:t.clientX,y:t.clientY,sourceEvent:t,preventer:e}))}var Aa=r=>class extends r{static get properties(){return{disabled:{type:Boolean,value:!1,observer:"_disabledChanged",reflectToAttribute:!0,sync:!0}}}_disabledChanged(e){this._setAriaDisabled(e)}_setAriaDisabled(e){e?this.setAttribute("aria-disabled","true"):this.removeAttribute("aria-disabled")}click(){this.disabled||super.click()}},Oe=I(Aa);var $a=r=>class extends r{ready(){super.ready(),this.addEventListener("keydown",e=>{this._onKeyDown(e)}),this.addEventListener("keyup",e=>{this._onKeyUp(e)})}_onKeyDown(e){switch(e.key){case"Enter":this._onEnter(e);break;case"Escape":this._onEscape(e);break;default:break}}_onKeyUp(e){}_onEnter(e){}_onEscape(e){}},J=I($a);var De=r=>class extends Oe(J(r)){get _activeKeys(){return[" "]}ready(){super.ready(),Ee(this,"down",e=>{this._shouldSetActive(e)&&this._setActive(!0)}),Ee(this,"up",()=>{this._setActive(!1)})}disconnectedCallback(){super.disconnectedCallback(),this._setActive(!1)}_shouldSetActive(e){return!this.disabled}_onKeyDown(e){super._onKeyDown(e),this._shouldSetActive(e)&&this._activeKeys.includes(e.key)&&(this._setActive(!0),document.addEventListener("keyup",i=>{this._activeKeys.includes(i.key)&&this._setActive(!1)},{once:!0}))}_setActive(e){this.toggleAttribute("active",e)}};var ns=!1;window.addEventListener("keydown",()=>{ns=!0},{capture:!0});window.addEventListener("mousedown",()=>{ns=!1},{capture:!0});function at(){let r=document.activeElement||document.body;for(;r.shadowRoot&&r.shadowRoot.activeElement;)r=r.shadowRoot.activeElement;return r}function X(){return ns}function Nr(r){let t=r.style;if(t.visibility==="hidden"||t.display==="none")return!0;let e=window.getComputedStyle(r);return e.visibility==="hidden"||e.display==="none"}function Ta(r,t){let e=Math.max(r.tabIndex,0),i=Math.max(t.tabIndex,0);return e===0||i===0?i>e:e>i}function Ia(r,t){let e=[];for(;r.length>0&&t.length>0;)Ta(r[0],t[0])?e.push(t.shift()):e.push(r.shift());return e.concat(r,t)}function rs(r){let t=r.length;if(t<2)return r;let e=Math.ceil(t/2),i=rs(r.slice(0,e)),s=rs(r.slice(e));return Ia(i,s)}function re(r){return r.checkVisibility?!r.checkVisibility({visibilityProperty:!0}):r.offsetParent===null&&r.clientWidth===0&&r.clientHeight===0?!0:Nr(r)}function os(r){return r.matches('[tabindex="-1"]')?!1:r.matches("input, select, textarea, button, object")?r.matches(":not([disabled])"):r.matches("a[href], area[href], iframe, [tabindex], [contentEditable]")}function Le(r){return r.getRootNode().activeElement===r}function Ra(r){if(!os(r))return-1;let t=r.getAttribute("tabindex")||0;return Number(t)}function Br(r,t){if(r.nodeType!==Node.ELEMENT_NODE||Nr(r))return!1;let e=r,i=Ra(e),s=i>0;i>=0&&t.push(e);let n=[];return e.localName==="slot"?n=e.assignedNodes({flatten:!0}):n=(e.shadowRoot||e).children,[...n].forEach(o=>{s=Br(o,t)||s}),s}function Vr(r){let t=[];return Br(r,t)?rs(t):t}var Pa=r=>class extends r{get _keyboardActive(){return X()}ready(){this.addEventListener("focusin",e=>{this._shouldSetFocus(e)&&this._setFocused(!0)}),this.addEventListener("focusout",e=>{this._shouldRemoveFocus(e)&&this._setFocused(!1)}),super.ready()}disconnectedCallback(){super.disconnectedCallback(),this.hasAttribute("focused")&&this._setFocused(!1)}focus(e){super.focus(e),e?.focusVisible!==!1&&this.setAttribute("focus-ring","")}_setFocused(e){this.toggleAttribute("focused",e),this.toggleAttribute("focus-ring",e&&this._keyboardActive)}_shouldSetFocus(e){return!0}_shouldRemoveFocus(e){return!0}},ze=I(Pa);var Fe=r=>class extends Oe(r){static get properties(){return{tabindex:{type:Number,reflectToAttribute:!0,observer:"_tabindexChanged",sync:!0},_lastTabIndex:{type:Number}}}_disabledChanged(e,i){super._disabledChanged(e,i),!this.__shouldAllowFocusWhenDisabled()&&(e?(this.tabindex!==void 0&&(this._lastTabIndex=this.tabindex),this.setAttribute("tabindex","-1")):i&&(this._lastTabIndex!==void 0?this.setAttribute("tabindex",this._lastTabIndex):this.tabindex=void 0))}_tabindexChanged(e){this.__shouldAllowFocusWhenDisabled()||this.disabled&&e!==-1&&(this._lastTabIndex=e,this.setAttribute("tabindex","-1"))}focus(e){(!this.disabled||this.__shouldAllowFocusWhenDisabled())&&super.focus(e)}__shouldAllowFocusWhenDisabled(){return!1}};var Ma=["mousedown","mouseup","click","dblclick","keypress","keydown","keyup"],Ne=r=>class extends De(Fe(ze(r))){constructor(){super(),this.__onInteractionEvent=this.__onInteractionEvent.bind(this),Ma.forEach(e=>{this.addEventListener(e,this.__onInteractionEvent,!0)}),this.tabindex=0}get _activeKeys(){return["Enter"," "]}ready(){super.ready(),this.hasAttribute("role")||this.setAttribute("role","button"),this.__shouldAllowFocusWhenDisabled()&&this.style.setProperty("--_vaadin-button-disabled-pointer-events","auto")}_onKeyDown(e){super._onKeyDown(e),!(e.altKey||e.shiftKey||e.ctrlKey||e.metaKey)&&this._activeKeys.includes(e.key)&&(e.preventDefault(),this.click())}__onInteractionEvent(e){this.__shouldSuppressInteractionEvent(e)&&e.stopImmediatePropagation()}__shouldSuppressInteractionEvent(e){return this.disabled}};var as=class extends Ne(M(A(C(k(b))))){static get is(){return"vaadin-button"}static get styles(){return Rr}static get properties(){return{disabled:{type:Boolean,value:!1,observer:"_disabledChanged",reflectToAttribute:!0,sync:!0}}}render(){return h`
      <div class="vaadin-button-container">
        <span part="prefix" aria-hidden="true">
          <slot name="prefix"></slot>
        </span>
        <span part="label">
          <slot></slot>
        </span>
        <span part="suffix" aria-hidden="true">
          <slot name="suffix"></slot>
        </span>

        <slot name="tooltip"></slot>
      </div>
    `}ready(){super.ready(),this._tooltipController=new N(this),this.addController(this._tooltipController)}__shouldAllowFocusWhenDisabled(){return window.Vaadin.featureFlags.accessibleDisabledButtons}};x(as);var Hr=(r,t=r)=>m`
  :host {
    align-items: baseline;
    column-gap: var(--vaadin-${v(t)}-gap, var(--vaadin-gap-s));
    grid-template: none;
    grid-template-columns: auto 1fr;
    grid-template-rows: repeat(auto-fill, minmax(0, max-content));
    -webkit-tap-highlight-color: transparent;
    --_cursor: var(--vaadin-clickable-cursor);
  }

  :host([disabled]) {
    --_cursor: var(--vaadin-disabled-cursor);
  }

  :host(:not([has-label])) {
    column-gap: 0;
  }

  [part='${v(r)}'],
  ::slotted(input),
  [part='label'],
  ::slotted(label) {
    grid-row: 1;
  }

  [part='label'],
  ::slotted(label) {
    font-size: var(--vaadin-${v(t)}-label-font-size, var(--vaadin-input-field-label-font-size, inherit));
    line-height: var(--vaadin-${v(t)}-label-line-height, var(--vaadin-input-field-label-line-height, inherit));
    font-weight: var(--vaadin-${v(t)}-label-font-weight, var(--vaadin-input-field-label-font-weight, 500));
    color: var(--vaadin-${v(t)}-label-color, var(--vaadin-input-field-label-color, var(--vaadin-text-color)));
    word-break: break-word;
    cursor: var(--_cursor);
  }

  [part='${v(r)}'],
  ::slotted(input) {
    grid-column: 1;
  }

  [part='label'],
  [part='helper-text'],
  [part='error-message'] {
    margin-bottom: 0;
    grid-column: 2;
    width: auto;
    min-width: auto;
  }

  [part='helper-text'],
  [part='error-message'] {
    margin-top: var(--_gap-s);
    grid-row: auto;
  }

  /* Baseline vertical alignment */
  :host::before {
    grid-row: 1;
    margin: 0;
    padding: 0;
    border: 0;
  }

  /* visually hidden */
  ::slotted(input) {
    cursor: inherit;
    align-self: stretch;
    appearance: none;
    cursor: var(--_cursor);
    /* Ensure minimum click target (WCAG) */
    margin: min(0px, (24px - 100%) / -2) !important;
    /* Extend the input to cover the gap between the checkbox/radio and label */
    margin-inline-end: calc(min(0px, (24px - 100%) / -2) - var(--vaadin-${v(t)}-gap, var(--vaadin-gap-s))) !important;
  }

  /* Control container (checkbox, radio button) */
  [part='${v(r)}'] {
    background: var(--vaadin-${v(t)}-background, var(--vaadin-background-color));
    border-color: var(--vaadin-${v(t)}-border-color, var(--vaadin-input-field-border-color, var(--vaadin-border-color)));
    border-radius: var(--vaadin-${v(t)}-border-radius, var(--vaadin-radius-s));
    border-style: var(--_border-style, solid);
    --_border-width: var(--vaadin-${v(t)}-border-width, var(--vaadin-input-field-border-width, 1px));
    border-width: var(--_border-width);
    box-sizing: border-box;
    --_color: var(--vaadin-${v(t)}-marker-color, var(--vaadin-${v(t)}-background, var(--vaadin-background-color)));
    color: var(--_color);
    height: var(--vaadin-${v(t)}-size, 1lh);
    width: var(--vaadin-${v(t)}-size, 1lh);
    position: relative;
    cursor: var(--_cursor);
    display: flex;
    align-items: center;
    justify-content: center;
  }

  :host(:is([checked], [indeterminate])) {
    --vaadin-${v(t)}-background: var(--vaadin-text-color);
    --vaadin-${v(t)}-border-color: transparent;
  }

  :host([disabled]) {
    --vaadin-${v(t)}-background: var(--vaadin-input-field-disabled-background, var(--vaadin-background-container-strong));
    --vaadin-${v(t)}-border-color: transparent;
    --vaadin-${v(t)}-marker-color: var(--vaadin-text-color-disabled);
  }

  /* Focus ring */
  :host([focus-ring]) [part='${v(r)}'] {
    outline: var(--vaadin-focus-ring-width) solid var(--vaadin-focus-ring-color);
    outline-offset: calc(var(--_border-width) * -1);
  }

  :host([focus-ring]:is([checked], [indeterminate])) [part='${v(r)}'] {
    outline-offset: 1px;
  }

  :host([readonly][focus-ring]) [part='${v(r)}'] {
    --vaadin-${v(t)}-border-color: transparent;
    outline-offset: calc(var(--_border-width) * -1);
    outline-style: dashed;
  }

  /* Checked indicator (checkmark, dot) */
  [part='${v(r)}']::after {
    content: '\\2003' / '';
    background: currentColor;
    border-radius: inherit;
    display: flex;
    align-items: center;
    --_filter: var(--vaadin-${v(t)}-marker-color, saturate(0) invert(1) hue-rotate(180deg) contrast(100) brightness(100));
    filter: var(--_filter);
  }

  :host(:not([checked], [indeterminate])) [part='${v(r)}']::after {
    opacity: 0;
  }

  @media (forced-colors: active) {
    :host(:is([checked], [indeterminate])) {
      --vaadin-${v(t)}-border-color: CanvasText !important;
    }

    :host(:is([checked], [indeterminate])) [part='${v(r)}'] {
      background: SelectedItem !important;
    }

    :host(:is([checked], [indeterminate])) [part='${v(r)}']::after {
      background: SelectedItemText !important;
    }

    :host([readonly]) [part='${v(r)}']::after {
      background: CanvasText !important;
    }

    :host([disabled]) {
      --vaadin-${v(t)}-border-color: GrayText !important;
    }

    :host([disabled]) [part='${v(r)}']::after {
      background: GrayText !important;
    }
  }
`;var Wt=m`
  :host {
    --_helper-below-field: initial;
    --_helper-above-field: ;
    --_no-label: initial;
    --_has-label: ;
    --_no-helper: initial;
    --_has-helper: ;
    --_no-error: initial;
    --_has-error: ;
    --_gap: var(--vaadin-input-field-container-gap, var(--vaadin-gap-xs));
    --_gap-s: round(var(--_gap) / 3, 2px);
    display: inline-grid;
    grid-template:
      'label' auto var(--_helper-above-field, 'helper' auto) 'baseline' 0 'input' 1fr var(
        --_helper-below-field,
        'helper' auto
      )
      'error' auto / 100%;
    height: fit-content;
    outline: none;
    cursor: default;
    -webkit-tap-highlight-color: transparent;
  }

  :host([has-label]) {
    --_has-label: initial;
    --_no-label: ;
  }

  :host([has-helper]) {
    --_has-helper: initial;
    --_no-helper: ;
  }

  :host([has-error-message]) {
    --_has-error: initial;
    --_no-error: ;
  }

  :host([hidden]) {
    display: none !important;
  }

  :host(:not([has-label])) [part='label'],
  :host(:not([has-helper])) [part='helper-text'],
  :host(:not([has-error-message])) [part='error-message'] {
    display: none;
  }

  /* Baseline alignment guide */
  :host::before {
    content: '\\2003' / '';
    grid-column: 1;
    grid-row: var(--_has-label, label / baseline) var(--_no-label, label / input);
    align-self: var(--_has-label, end) var(--_no-label, start);
    font-size: var(--vaadin-input-field-value-font-size, inherit);
    line-height: var(--vaadin-input-field-value-line-height, inherit);
    padding: var(
      --vaadin-input-field-padding,
      var(--vaadin-padding-block-container) var(--vaadin-padding-inline-container)
    );
    border: var(--vaadin-input-field-border-width, 1px) solid transparent;
    pointer-events: none;
    margin-bottom: var(--_no-label, 0)
      var(
        --_has-label,
        calc(
          var(
              --vaadin-field-baseline-input-height,
              (1lh + var(--vaadin-padding-block-container) * 2 + var(--vaadin-input-field-border-width, 1px) * 2)
            ) *
            -1
        )
      );
  }

  [class$='container'] {
    display: contents;
  }

  [part] {
    grid-column: 1;
  }

  [part='label'] {
    font-size: var(--vaadin-input-field-label-font-size, inherit);
    line-height: var(--vaadin-input-field-label-line-height, inherit);
    font-weight: var(--vaadin-input-field-label-font-weight, 500);
    color: var(--vaadin-input-field-label-color, var(--vaadin-text-color));
    word-break: break-word;
    position: relative;
    grid-area: label;
    margin-bottom: var(--_helper-below-field, var(--_gap)) var(--_helper-above-field, var(--_no-helper, var(--_gap)));
  }

  ::slotted(label) {
    cursor: inherit;
  }

  :host([disabled]) [part='label'],
  :host([disabled]) ::slotted(label) {
    opacity: 0.5;
  }

  :host([disabled]) [part='label'] ::slotted(label) {
    opacity: 1;
  }

  :host([required]) [part='label'] {
    padding-inline-end: 1em;
  }

  [part='required-indicator'] {
    display: inline-block;
    position: absolute;
    width: 1em;
    text-align: center;
    color: var(--vaadin-input-field-required-indicator-color, var(--vaadin-text-color-secondary));
  }

  [part='required-indicator']::after {
    content: var(--vaadin-input-field-required-indicator, '*');
  }

  :host(:not([required])) [part='required-indicator'] {
    display: none;
  }

  [part='label'],
  [part='helper-text'],
  [part='error-message'] {
    width: min-content;
    min-width: 100%;
    box-sizing: border-box;
  }

  [part='input-field'],
  [part='group-field'],
  [part='input-fields'] {
    grid-area: input;
  }

  [part='input-field'] {
    width: var(--vaadin-field-default-width, 12em);
    max-width: 100%;
    min-width: 100%;
  }

  :host([readonly]) [part='input-field'] {
    cursor: default;
  }

  :host([disabled]) [part='input-field'] {
    cursor: var(--vaadin-disabled-cursor);
  }

  [part='helper-text'] {
    font-size: var(--vaadin-input-field-helper-font-size, inherit);
    line-height: var(--vaadin-input-field-helper-line-height, inherit);
    font-weight: var(--vaadin-input-field-helper-font-weight, 400);
    color: var(--vaadin-input-field-helper-color, var(--vaadin-text-color-secondary));
    grid-area: helper;
    margin-top: var(--_helper-above-field, var(--_gap-s)) var(--_helper-below-field, var(--_gap));
    margin-bottom: var(--_helper-above-field, var(--_gap));
  }

  [part='error-message'] {
    font-size: var(--vaadin-input-field-error-font-size, inherit);
    line-height: var(--vaadin-input-field-error-line-height, inherit);
    font-weight: var(--vaadin-input-field-error-font-weight, 400);
    color: var(--vaadin-input-field-error-color, var(--vaadin-text-color));
    display: flex;
    gap: var(--vaadin-gap-xs);
    grid-area: error;
    margin-top: var(--_has-helper, var(--_helper-below-field, var(--_gap-s)) var(--_helper-above-field, var(--_gap)))
      var(--_no-helper, var(--_gap));
  }

  [part='error-message']::before {
    content: '';
    display: inline-block;
    flex: none;
    width: var(--vaadin-icon-size, 1lh);
    height: var(--vaadin-icon-size, 1lh);
    mask: var(--_vaadin-icon-warn) 50% / var(--vaadin-icon-visual-size, 100%) no-repeat;
    background: currentColor;
  }

  :host([theme~='helper-above-field']) {
    --_helper-above-field: initial;
    --_helper-below-field: ;
  }

  @media (forced-colors: active) {
    [part='error-message']::before {
      background: CanvasText;
    }
  }
`;var Oa=m`
  [part='checkbox'] {
    color: var(--vaadin-checkbox-checkmark-color, var(--_color));
  }

  [part='checkbox']::after {
    inset: 0;
    mask: var(--_vaadin-icon-checkmark) 50% /
      var(--vaadin-checkbox-checkmark-size, var(--vaadin-checkbox-marker-size, 100%)) no-repeat;
    filter: var(--vaadin-checkbox-checkmark-color, var(--_filter));
  }

  :host([readonly]) {
    --vaadin-checkbox-background: transparent;
    --vaadin-checkbox-border-color: var(--vaadin-border-color);
    --vaadin-checkbox-marker-color: var(--vaadin-text-color);
    --_border-style: dashed;
  }

  :host([indeterminate]) [part='checkbox']::after {
    mask-image: var(--_vaadin-icon-minus);
  }
`,jr=[Wt,Hr("checkbox"),Oa];var Da=r=>class extends ze(Fe(r)){static get properties(){return{autofocus:{type:Boolean},focusElement:{type:Object,readOnly:!0,observer:"_focusElementChanged",sync:!0},_lastTabIndex:{value:0}}}constructor(){super(),this._boundOnBlur=this._onBlur.bind(this),this._boundOnFocus=this._onFocus.bind(this)}ready(){super.ready(),this.autofocus&&!this.disabled&&requestAnimationFrame(()=>{this.focus()})}focus(e){this.focusElement&&!this.disabled&&(this.focusElement.focus(),e?.focusVisible!==!1&&this.setAttribute("focus-ring",""))}blur(){this.focusElement&&this.focusElement.blur()}click(){this.focusElement&&!this.disabled&&this.focusElement.click()}_focusElementChanged(e,i){e?(e.disabled=this.disabled,this._addFocusListeners(e),this.__forwardTabIndex(this.tabindex)):i&&this._removeFocusListeners(i)}_addFocusListeners(e){e.addEventListener("blur",this._boundOnBlur),e.addEventListener("focus",this._boundOnFocus)}_removeFocusListeners(e){e.removeEventListener("blur",this._boundOnBlur),e.removeEventListener("focus",this._boundOnFocus)}_onFocus(e){e.stopPropagation(),this.dispatchEvent(new Event("focus"))}_onBlur(e){e.stopPropagation(),this.dispatchEvent(new Event("blur"))}_shouldSetFocus(e){return e.target===this.focusElement}_shouldRemoveFocus(e){return e.target===this.focusElement}_disabledChanged(e,i){super._disabledChanged(e,i),this.focusElement&&(this.focusElement.disabled=e),e&&this.blur()}_tabindexChanged(e){this.__forwardTabIndex(e)}__forwardTabIndex(e){e!==void 0&&this.focusElement&&(this.focusElement.tabIndex=e,e!==-1&&(this.tabindex=void 0)),this.disabled&&e&&(e!==-1&&(this._lastTabIndex=e),this.tabindex=void 0),e===void 0&&this.hasAttribute("tabindex")&&this.removeAttribute("tabindex")}},ce=I(Da);var ls=new WeakMap;function La(r){return ls.has(r)||ls.set(r,new Set),ls.get(r)}function za(r,t){let e=document.createElement("style");e.textContent=r,t===document?document.head.appendChild(e):t.insertBefore(e,t.firstChild)}var Fa=r=>class extends r{get slotStyles(){return[]}connectedCallback(){super.connectedCallback(),this.__applySlotStyles()}__applySlotStyles(){let e=this.getRootNode(),i=La(e);this.slotStyles.forEach(s=>{i.has(s)||(za(s,e),i.add(s))})}},Gt=I(Fa);var Na=r=>class extends r{static get properties(){return{stateTarget:{type:Object,observer:"_stateTargetChanged"}}}static get delegateAttrs(){return[]}static get delegateProps(){return[]}ready(){super.ready(),this._createDelegateAttrsObserver(),this._createDelegatePropsObserver()}_stateTargetChanged(e){e&&(this._ensureAttrsDelegated(),this._ensurePropsDelegated())}_createDelegateAttrsObserver(){this._createMethodObserver(`_delegateAttrsChanged(${this.constructor.delegateAttrs.join(", ")})`)}_createDelegatePropsObserver(){this._createMethodObserver(`_delegatePropsChanged(${this.constructor.delegateProps.join(", ")})`)}_ensureAttrsDelegated(){this.constructor.delegateAttrs.forEach(e=>{this._delegateAttribute(e,this[e])})}_ensurePropsDelegated(){this.constructor.delegateProps.forEach(e=>{this._delegateProperty(e,this[e])})}_delegateAttrsChanged(...e){this.constructor.delegateAttrs.forEach((i,s)=>{this._delegateAttribute(i,e[s])})}_delegatePropsChanged(...e){this.constructor.delegateProps.forEach((i,s)=>{this._delegateProperty(i,e[s])})}_delegateAttribute(e,i){this.stateTarget&&(e==="invalid"&&this._delegateAttribute("aria-invalid",i?"true":!1),typeof i=="boolean"?this.stateTarget.toggleAttribute(e,i):i?this.stateTarget.setAttribute(e,i):this.stateTarget.removeAttribute(e))}_delegateProperty(e,i){this.stateTarget&&(this.stateTarget[e]=i)}},he=I(Na);var Ba=r=>class extends r{static get properties(){return{inputElement:{type:Object,readOnly:!0,observer:"_inputElementChanged",sync:!0},type:{type:String,readOnly:!0},value:{type:String,value:"",observer:"_valueChanged",notify:!0,sync:!0}}}constructor(){super(),this._boundOnInput=this._onInput.bind(this),this._boundOnChange=this._onChange.bind(this)}get _hasValue(){return this.value!=null&&this.value!==""}get _inputElementValueProperty(){return"value"}get _inputElementValue(){return this.inputElement?this.inputElement[this._inputElementValueProperty]:void 0}set _inputElementValue(e){this.inputElement&&(this.inputElement[this._inputElementValueProperty]=e)}clear(){this.value="",this._inputElementValue=""}_addInputListeners(e){e.addEventListener("input",this._boundOnInput),e.addEventListener("change",this._boundOnChange)}_removeInputListeners(e){e.removeEventListener("input",this._boundOnInput),e.removeEventListener("change",this._boundOnChange)}_forwardInputValue(e){this.inputElement&&(this._inputElementValue=e??"")}_inputElementChanged(e,i){e?this._addInputListeners(e):i&&this._removeInputListeners(i)}_onInput(e){let i=e.composedPath()[0];this.__userInput=e.isTrusted,this.value=i.value,this.__userInput=!1}_onChange(e){}_toggleHasValue(e){this.toggleAttribute("has-value",e)}_valueChanged(e,i){this._toggleHasValue(this._hasValue),!(e===""&&i===void 0)&&(this.__userInput||this._forwardInputValue(e))}},Be=I(Ba);var Ur=r=>class extends he(Oe(Be(r))){static get properties(){return{checked:{type:Boolean,value:!1,notify:!0,reflectToAttribute:!0,sync:!0}}}static get delegateProps(){return[...super.delegateProps,"checked"]}_onChange(e){let i=e.target;this._toggleChecked(i.checked)}_toggleChecked(e){this.checked=e}};var ds=new Map;function cs(r){return ds.has(r)||ds.set(r,new WeakMap),ds.get(r)}function qr(r,t){r&&r.removeAttribute(t)}function Wr(r,t){if(!r||!t)return;let e=cs(t);if(e.has(r))return;let i=Dt(r.getAttribute(t));e.set(r,new Set(i))}function Gr(r,t){if(!r||!t)return;let e=cs(t),i=e.get(r);!i||i.size===0?r.removeAttribute(t):Di(r,t,nt(i)),e.delete(r)}function ue(r,t,e={newId:null,oldId:null,fromUser:!1}){if(!r||!t)return;let{newId:i,oldId:s,fromUser:n}=e,o=cs(t),a=o.get(r);if(!n&&a){s&&a.delete(s),i&&a.add(i);return}n&&(a?i||o.delete(r):Wr(r,t),qr(r,t)),pr(r,t,s);let l=i||nt(a);l&&Di(r,t,l)}function Kr(r,t){Wr(r,t),qr(r,t)}var Kt=class{constructor(t){this.host=t,this.__required=!1}setTarget(t){this.__target=t,this.__setAriaRequiredAttribute(this.__required),this.__setLabelIdToAriaAttribute(this.__labelId,this.__labelId),this.__labelIdFromUser!=null&&this.__setLabelIdToAriaAttribute(this.__labelIdFromUser,this.__labelIdFromUser,!0),this.__setErrorIdToAriaAttribute(this.__errorId),this.__setHelperIdToAriaAttribute(this.__helperId),this.setAriaLabel(this.__label)}setRequired(t){this.__setAriaRequiredAttribute(t),this.__required=t}setAriaLabel(t){this.__setAriaLabelToAttribute(t),this.__label=t}setLabelId(t,e=!1){let i=e?this.__labelIdFromUser:this.__labelId;this.__setLabelIdToAriaAttribute(t,i,e),e?this.__labelIdFromUser=t:this.__labelId=t}setErrorId(t){this.__setErrorIdToAriaAttribute(t,this.__errorId),this.__errorId=t}setHelperId(t){this.__setHelperIdToAriaAttribute(t,this.__helperId),this.__helperId=t}__setAriaLabelToAttribute(t){this.__target&&(t?(Kr(this.__target,"aria-labelledby"),this.__target.setAttribute("aria-label",t)):this.__label&&(Gr(this.__target,"aria-labelledby"),this.__target.removeAttribute("aria-label")))}__setLabelIdToAriaAttribute(t,e,i){ue(this.__target,"aria-labelledby",{newId:t,oldId:e,fromUser:i})}__setErrorIdToAriaAttribute(t,e){ue(this.__target,"aria-describedby",{newId:t,oldId:e,fromUser:!1})}__setHelperIdToAriaAttribute(t,e){ue(this.__target,"aria-describedby",{newId:t,oldId:e,fromUser:!1})}__setAriaRequiredAttribute(t){this.__target&&(["input","textarea"].includes(this.__target.localName)||(t?this.__target.setAttribute("aria-required","true"):this.__target.removeAttribute("aria-required")))}};var K=document.createElement("div");K.style.position="fixed";K.style.clip="rect(0px, 0px, 0px, 0px)";K.setAttribute("aria-live","polite");document.body.appendChild(K);var Yt;function Yr(r,t={}){let e=t.mode||"polite",i=t.timeout??150;e==="alert"?(K.removeAttribute("aria-live"),K.removeAttribute("role"),Yt=w.debounce(Yt,W,()=>{K.setAttribute("role","alert")})):(Yt&&Yt.cancel(),K.removeAttribute("role"),K.setAttribute("aria-live",e)),K.textContent="",setTimeout(()=>{K.textContent=r},i)}var U=class extends D{constructor(t,e,i,s={}){super(t,e,i,{...s,useUniqueId:!0})}initCustomNode(t){this.__updateNodeId(t),this.__notifyChange(t)}teardownNode(t){let e=this.getSlotChild();e&&e!==this.defaultNode?this.__notifyChange(e):(this.restoreDefaultNode(),this.updateDefaultNode(this.node))}attachDefaultNode(){let t=super.attachDefaultNode();return t&&this.__updateNodeId(t),t}restoreDefaultNode(){}updateDefaultNode(t){this.__notifyChange(t)}observeNode(t){this.__nodeObserver&&this.__nodeObserver.disconnect(),this.__nodeObserver=new MutationObserver(e=>{e.forEach(i=>{let s=i.target,n=s===this.node;i.type==="attributes"?n&&this.__updateNodeId(s):(n||s.parentElement===this.node)&&this.__notifyChange(this.node)})}),this.__nodeObserver.observe(t,{attributes:!0,attributeFilter:["id"],childList:!0,subtree:!0,characterData:!0})}__hasContent(t){return t?t.nodeType===Node.ELEMENT_NODE&&(customElements.get(t.localName)||t.children.length>0)||t.textContent&&t.textContent.trim()!=="":!1}__notifyChange(t){this.dispatchEvent(new CustomEvent("slot-content-changed",{detail:{hasContent:this.__hasContent(t),node:t}}))}__updateNodeId(t){let e=!this.nodes||t===this.nodes[0];t.nodeType===Node.ELEMENT_NODE&&(!this.multiple||e)&&!t.id&&(t.id=this.defaultId)}};var Jt=class extends U{constructor(t){super(t,"error-message","div")}setErrorMessage(t){this.errorMessage=t,this.updateDefaultNode(this.node)}setInvalid(t){this.invalid=t,this.updateDefaultNode(this.node)}initAddedNode(t){t!==this.defaultNode&&this.initCustomNode(t)}initNode(t){this.updateDefaultNode(t)}initCustomNode(t){t.textContent&&!this.errorMessage&&(this.errorMessage=t.textContent.trim()),super.initCustomNode(t)}restoreDefaultNode(){this.attachDefaultNode()}updateDefaultNode(t){let{errorMessage:e,invalid:i}=this,s=!!(i&&e&&e.trim()!=="");t&&(t.textContent=s?e:"",t.hidden=!s,s&&Yr(e,{mode:"assertive"})),super.updateDefaultNode(t)}};var Xt=class extends U{constructor(t){super(t,"helper",null)}setHelperText(t){this.helperText=t,this.getSlotChild()||this.restoreDefaultNode(),this.node===this.defaultNode&&this.updateDefaultNode(this.node)}restoreDefaultNode(){let{helperText:t}=this;if(t&&t.trim()!==""){this.tagName="div";let e=this.attachDefaultNode();this.observeNode(e)}}updateDefaultNode(t){t&&(t.textContent=this.helperText),super.updateDefaultNode(t)}initCustomNode(t){super.initCustomNode(t),this.observeNode(t)}};var Ve=class extends U{constructor(t){super(t,"label","label")}setLabel(t){this.label=t,this.getSlotChild()||this.restoreDefaultNode(),this.node===this.defaultNode&&this.updateDefaultNode(this.node)}restoreDefaultNode(){let{label:t}=this;if(t&&t.trim()!==""){let e=this.attachDefaultNode();this.observeNode(e)}}updateDefaultNode(t){t&&(t.textContent=this.label),super.updateDefaultNode(t)}initCustomNode(t){super.initCustomNode(t),this.observeNode(t)}};var Jr=r=>class extends r{static get properties(){return{label:{type:String,observer:"_labelChanged"}}}constructor(){super(),this._labelController=new Ve(this),this._labelController.addEventListener("slot-content-changed",e=>{this.toggleAttribute("has-label",e.detail.hasContent)})}get _labelId(){return this._labelNode?.id}get _labelNode(){return this._labelController.node}ready(){super.ready(),this.addController(this._labelController)}_labelChanged(e){this._labelController.setLabel(e)}};var Va=r=>class extends r{static get properties(){return{invalid:{type:Boolean,reflectToAttribute:!0,notify:!0,value:!1,sync:!0},manualValidation:{type:Boolean,value:!1},required:{type:Boolean,reflectToAttribute:!0,sync:!0}}}validate(){let t=this.checkValidity();return this._setInvalid(!t),this.dispatchEvent(new CustomEvent("validated",{detail:{valid:t}})),t}checkValidity(){return!this.required||!!this.value}_setInvalid(t){this._shouldSetInvalid(t)&&(this.invalid=t)}_shouldSetInvalid(t){return!0}_requestValidation(){this.manualValidation||this.validate()}},Qt=I(Va);var He=r=>class extends Qt(Jr(r)){static get properties(){return{ariaTarget:{type:Object,observer:"_ariaTargetChanged"},errorMessage:{type:String,observer:"_errorMessageChanged"},helperText:{type:String,observer:"_helperTextChanged"},accessibleName:{type:String,observer:"_accessibleNameChanged"},accessibleNameRef:{type:String,observer:"_accessibleNameRefChanged"}}}static get observers(){return["_invalidChanged(invalid)","_requiredChanged(required)"]}constructor(){super(),this._fieldAriaController=new Kt(this),this._helperController=new Xt(this),this._errorController=new Jt(this),this._errorController.addEventListener("slot-content-changed",e=>{this.toggleAttribute("has-error-message",e.detail.hasContent)}),this._labelController.addEventListener("slot-content-changed",e=>{let{hasContent:i,node:s}=e.detail;this.__labelChanged(i,s)}),this._helperController.addEventListener("slot-content-changed",e=>{let{hasContent:i,node:s}=e.detail;this.toggleAttribute("has-helper",i),this.__helperChanged(i,s)})}get _errorNode(){return this._errorController.node}get _helperNode(){return this._helperController.node}ready(){super.ready(),this.addController(this._fieldAriaController),this.addController(this._helperController),this.addController(this._errorController)}__helperChanged(e,i){e?this._fieldAriaController.setHelperId(i.id):this._fieldAriaController.setHelperId(null)}_accessibleNameChanged(e){this._fieldAriaController.setAriaLabel(e)}_accessibleNameRefChanged(e){this._fieldAriaController.setLabelId(e,!0)}__labelChanged(e,i){e?this._fieldAriaController.setLabelId(i.id):this._fieldAriaController.setLabelId(null)}_errorMessageChanged(e){this._errorController.setErrorMessage(e)}_helperTextChanged(e){this._helperController.setHelperText(e)}_ariaTargetChanged(e){e&&this._fieldAriaController.setTarget(e)}_requiredChanged(e){this._fieldAriaController.setRequired(e)}_invalidChanged(e){this._errorController.setInvalid(e),setTimeout(()=>{if(e){let i=this._errorNode;this._fieldAriaController.setErrorId(i?.id)}else this._fieldAriaController.setErrorId(null)})}};var je=class extends D{constructor(t,e,i={}){let{uniqueIdPrefix:s}=i;super(t,"input","input",{initializer:(n,o)=>{o.value&&(n.value=o.value),o.type&&n.setAttribute("type",o.type),n.id=this.defaultId,typeof e=="function"&&e(n)},useUniqueId:!0,uniqueIdPrefix:s})}};var Ue=class{constructor(t,e){this.input=t,this.__preventDuplicateLabelClick=this.__preventDuplicateLabelClick.bind(this),e.addEventListener("slot-content-changed",i=>{this.__initLabel(i.detail.node)}),this.__initLabel(e.node)}__initLabel(t){t&&(t.addEventListener("click",this.__preventDuplicateLabelClick),this.input&&t.setAttribute("for",this.input.id))}__preventDuplicateLabelClick(){let t=e=>{e.stopImmediatePropagation(),this.input.removeEventListener("click",t)};this.input.addEventListener("click",t)}};var Xr=r=>class extends Gt(He(Ur(ce(De(r))))){static get properties(){return{indeterminate:{type:Boolean,notify:!0,value:!1,reflectToAttribute:!0},name:{type:String,value:""},readonly:{type:Boolean,value:!1,reflectToAttribute:!0}}}static get observers(){return["__readonlyChanged(readonly, inputElement)"]}static get delegateProps(){return[...super.delegateProps,"indeterminate"]}static get delegateAttrs(){return[...super.delegateAttrs,"name","invalid","required"]}constructor(){super(),this._setType("checkbox"),this._boundOnInputClick=this._onInputClick.bind(this),this.value="on",this.tabindex=0}get slotStyles(){return[`
          ${this.localName} > input[slot='input'] {
            opacity: 0;
          }
        `]}ready(){super.ready(),this.addController(new je(this,e=>{this._setInputElement(e),this._setFocusElement(e),this.stateTarget=e,this.ariaTarget=e})),this.addController(new Ue(this.inputElement,this._labelController)),this._createPropertyObserver("checked","_checkedChanged")}_shouldSetActive(e){let[i]=e.composedPath(),s=i===this.inputElement||i.part.contains("required-indicator")||this._labelNode.contains(i)&&!i.closest("a");return this.readonly||!s?!1:super._shouldSetActive(e)}_addInputListeners(e){super._addInputListeners(e),e.addEventListener("click",this._boundOnInputClick)}_removeInputListeners(e){super._removeInputListeners(e),e.removeEventListener("click",this._boundOnInputClick)}_onInputClick(e){this.readonly&&e.preventDefault()}__readonlyChanged(e,i){i&&(e?i.setAttribute("aria-readonly","true"):i.removeAttribute("aria-readonly"))}_toggleChecked(e){this.indeterminate&&(this.indeterminate=!1),super._toggleChecked(e)}checkValidity(){return!this.required||!!this.checked}_setFocused(e){super._setFocused(e),!e&&document.hasFocus()&&this._requestValidation()}_checkedChanged(e,i){(e||i)&&this._requestValidation()}_requiredChanged(e){super._requiredChanged(e),e===!1&&this._requestValidation()}_onRequiredIndicatorClick(){this._labelNode.click()}};var hs=class extends Xr(M(A(C(k(b))))){static get is(){return"vaadin-checkbox"}static get styles(){return jr}render(){return h`
      <div class="vaadin-checkbox-container">
        <div part="checkbox" aria-hidden="true"></div>
        <slot name="input"></slot>
        <div part="label">
          <slot name="label"></slot>
          <div part="required-indicator" @click="${this._onRequiredIndicatorClick}"></div>
        </div>
        <div part="helper-text">
          <slot name="helper"></slot>
        </div>
        <div part="error-message">
          <slot name="error-message"></slot>
        </div>
      </div>
      <slot name="tooltip"></slot>
    `}ready(){super.ready(),this._tooltipController=new N(this),this._tooltipController.setAriaTarget(this.inputElement),this.addController(this._tooltipController)}};x(hs);var Zt=r=>r.test(navigator.userAgent),us=r=>r.test(navigator.platform),Ha=r=>r.test(navigator.vendor),ps=Zt(/Android/u),lt=Zt(/Chrome/u)&&Ha(/Google Inc/u),Qr=Zt(/Firefox/u),ja=us(/^iPad/u)||us(/^Mac/u)&&navigator.maxTouchPoints>1,Ua=us(/^iPhone/u),dt=Ua||ja,qe=Zt(/^((?!chrome|android).)*safari/iu),We=(()=>{try{return document.createEvent("TouchEvent"),!0}catch{return!1}})();var ei=class{saveFocus(t){this.focusNode=t||at()}restoreFocus(t){let e=this.focusNode;if(!e)return;let i={preventScroll:t?t.preventScroll:!1,focusVisible:t?t.focusVisible:!1};at()===document.body?setTimeout(()=>e.focus(i)):e.focus(i),this.focusNode=null}};var fs=[];var ti=class{constructor(t){this.host=t,this.__trapNode=null,this.__onKeyDown=this.__onKeyDown.bind(this)}get __focusableElements(){return Vr(this.__trapNode)}get __focusedElementIndex(){let t=this.__focusableElements;return t.indexOf(t.filter(Le).pop())}hostConnected(){document.addEventListener("keydown",this.__onKeyDown)}hostDisconnected(){document.removeEventListener("keydown",this.__onKeyDown)}trapFocus(t){if(this.__trapNode=t,this.__focusableElements.length===0)throw this.__trapNode=null,new Error("The trap node should have at least one focusable descendant or be focusable itself.");fs.push(this),this.__focusedElementIndex===-1&&this.__focusableElements[0].focus({focusVisible:X()})}releaseFocus(){this.__trapNode=null,fs.pop()}__onKeyDown(t){if(this.__trapNode&&this===Array.from(fs).pop()&&t.key==="Tab"){if(t.defaultPrevented)return;t.preventDefault();let e=t.shiftKey;this.__focusNextElement(e)}}__focusNextElement(t=!1){let e=this.__focusableElements,i=t?-1:1,s=this.__focusedElementIndex,n=(e.length+s+i)%e.length,o=e[n];o.focus({focusVisible:!0}),o.localName==="input"&&o.select()}};var Zr=r=>class extends r{static get properties(){return{focusTrap:{type:Boolean,value:!1},restoreFocusOnClose:{type:Boolean,value:!1},restoreFocusNode:{type:HTMLElement}}}constructor(){super(),this.__focusTrapController=new ti(this),this.__focusRestorationController=new ei}get _contentRoot(){return this}ready(){super.ready(),this.addController(this.__focusTrapController),this.addController(this.__focusRestorationController)}get _focusTrapRoot(){return this.$.overlay}_resetFocus(){if(this.focusTrap&&this.__focusTrapController.releaseFocus(),this.restoreFocusOnClose&&this._shouldRestoreFocus()){let e=X(),i=!e;this.__focusRestorationController.restoreFocus({preventScroll:i,focusVisible:e})}}_saveFocus(){this.restoreFocusOnClose&&this.__focusRestorationController.saveFocus(this.restoreFocusNode)}_trapFocus(){this.focusTrap&&!re(this._focusTrapRoot)&&this.__focusTrapController.trapFocus(this._focusTrapRoot)}_shouldRestoreFocus(){let e=at();return e===document.body||this._deepContains(e)}_deepContains(e){if(this._contentRoot.contains(e))return!0;let i=e,s=e.ownerDocument;for(;i&&i!==s&&i!==this._contentRoot;)i=i.parentNode||i.host;return i===this._contentRoot}};var ii=new Set,si=()=>[...ii].filter(r=>!r.hasAttribute("closing")),qa=r=>{let t=si(),e=t.indexOf(r);return e===-1?[]:t.slice(e+1)},Wa=(r,t)=>r._deepContains(t),en=(r,t=e=>!0)=>{let e=si().filter(t);return r===e.pop()},tn=r=>class extends r{get _last(){return en(this)}get _isAttached(){return ii.has(this)}bringToFront(){if(en(this))return;let e=qa(this),i=e.filter(s=>s._hasOverlayPositionMixin&&Wa(this,s));i.length!==e.length&&[this,...i].forEach(s=>{s.matches(":popover-open")&&(s.hidePopover(),s.showPopover()),s._removeAttachedInstance(),s._appendAttachedInstance()})}_enterModalState(){document.body.style.pointerEvents!=="none"&&(this._previousDocumentPointerEvents=document.body.style.pointerEvents,document.body.style.pointerEvents="none"),si().forEach(e=>{e!==this&&e.toggleAttribute("suppressed",!0)})}_exitModalState(){this._previousDocumentPointerEvents!==void 0&&(document.body.style.pointerEvents=this._previousDocumentPointerEvents,delete this._previousDocumentPointerEvents);let e=si(),i;for(;(i=e.pop())&&!(i!==this&&(i.toggleAttribute("suppressed",!1),!i.modeless)););}_appendAttachedInstance(){ii.add(this)}_removeAttachedInstance(){this._isAttached&&ii.delete(this)}};function sn(r,t){let e=null,i,s=document.documentElement;function n(){i&&clearTimeout(i),e?.disconnect(),e=null}function o(a=!1,l=1){n();let{left:d,top:c,width:u,height:p}=r.getBoundingClientRect();if(a||t(),!u||!p)return;let g=Math.floor(c),E=Math.floor(s.clientWidth-(d+u)),y=Math.floor(s.clientHeight-(c+p)),Y=Math.floor(d),R={rootMargin:`${-g}px ${-E}px ${-y}px ${-Y}px`,threshold:Math.max(0,Math.min(1,l))||1},j=!0;function Us(Ae){let vi=Ae[0].intersectionRatio;if(vi!==l){if(!j)return o();vi?o(!1,vi):i=setTimeout(()=>{o(!1,1e-7)},1e3)}j=!1}e=new IntersectionObserver(Us,R),e.observe(r)}return o(!0),n}function L(r,t,e){let i=[r];r.owner&&i.push(r.owner),typeof e=="string"?i.forEach(s=>{s.setAttribute(t,e)}):e?i.forEach(s=>{s.setAttribute(t,"")}):i.forEach(s=>{s.removeAttribute(t)})}var ri=r=>class extends Zr(tn(r)){static get properties(){return{opened:{type:Boolean,notify:!0,observer:"_openedChanged",reflectToAttribute:!0,sync:!0},owner:{type:Object,sync:!0},model:{type:Object,sync:!0},renderer:{type:Object,sync:!0},modeless:{type:Boolean,value:!1,reflectToAttribute:!0,observer:"_modelessChanged",sync:!0},hidden:{type:Boolean,reflectToAttribute:!0,observer:"_hiddenChanged",sync:!0},withBackdrop:{type:Boolean,value:!1,reflectToAttribute:!0,observer:"_withBackdropChanged",sync:!0}}}static get observers(){return["_rendererOrDataChanged(renderer, owner, model, opened)"]}get _rendererRoot(){return this}constructor(){super(),this._boundMouseDownListener=this._mouseDownListener.bind(this),this._boundMouseUpListener=this._mouseUpListener.bind(this),this._boundOutsideClickListener=this._outsideClickListener.bind(this),this._boundKeydownListener=this._keydownListener.bind(this),dt&&(this._boundIosResizeListener=()=>this._detectIosNavbar())}firstUpdated(){super.firstUpdated(),this.popover="manual",this.addEventListener("click",()=>{}),this.$.backdrop&&this.$.backdrop.addEventListener("click",()=>{}),this.addEventListener("mouseup",()=>{document.activeElement===document.body&&this.$.overlay.getAttribute("tabindex")==="0"&&this.$.overlay.focus()}),this.addEventListener("animationcancel",()=>{this._flushAnimation("opening"),this._flushAnimation("closing")})}connectedCallback(){super.connectedCallback(),this._boundIosResizeListener&&(this._detectIosNavbar(),window.addEventListener("resize",this._boundIosResizeListener)),this.opened&&this._attachOverlay()}disconnectedCallback(){super.disconnectedCallback(),this.__scheduledOpen&&(cancelAnimationFrame(this.__scheduledOpen),this.__scheduledOpen=null),this._boundIosResizeListener&&window.removeEventListener("resize",this._boundIosResizeListener)}requestContentUpdate(){this.renderer&&this.renderer.call(this.owner,this._rendererRoot,this.owner,this.model)}close(e){let i=new CustomEvent("vaadin-overlay-close",{bubbles:!0,cancelable:!0,detail:{overlay:this,sourceEvent:e}});this.dispatchEvent(i),document.body.dispatchEvent(i),i.defaultPrevented||(this.opened=!1)}setBounds(e,i=!0){let s=this.$.overlay,n={...e};i&&s.style.position!=="absolute"&&(s.style.position="absolute"),Object.keys(n).forEach(o=>{n[o]!==null&&!isNaN(n[o])&&(n[o]=`${n[o]}px`)}),Object.assign(s.style,n)}_detectIosNavbar(){if(!this.opened)return;let e=window.innerHeight,s=window.innerWidth>e,n=document.documentElement.clientHeight;s&&n>e?this.style.setProperty("--vaadin-overlay-viewport-bottom",`${n-e}px`):this.style.setProperty("--vaadin-overlay-viewport-bottom","0px")}_shouldAddGlobalListeners(){return!this.modeless}_addGlobalListeners(){this.__hasGlobalListeners||(this.__hasGlobalListeners=!0,document.addEventListener("mousedown",this._boundMouseDownListener),document.addEventListener("mouseup",this._boundMouseUpListener),document.documentElement.addEventListener("click",this._boundOutsideClickListener,!0))}_removeGlobalListeners(){this.__hasGlobalListeners&&(this.__hasGlobalListeners=!1,document.removeEventListener("mousedown",this._boundMouseDownListener),document.removeEventListener("mouseup",this._boundMouseUpListener),document.documentElement.removeEventListener("click",this._boundOutsideClickListener,!0))}_rendererOrDataChanged(e,i,s,n){let o=this._oldOwner!==i||this._oldModel!==s;this._oldModel=s,this._oldOwner=i;let a=this._oldRenderer!==e,l=this._oldRenderer!==void 0;this._oldRenderer=e;let d=this._oldOpened!==n;this._oldOpened=n,a&&l&&(this._rendererRoot.innerHTML="",delete this._rendererRoot._$litPart$),n&&e&&(a||d||o)&&this.requestContentUpdate()}_modelessChanged(e){this.opened&&(this._shouldAddGlobalListeners()?this._addGlobalListeners():this._removeGlobalListeners()),e?this._exitModalState():this.opened&&this._enterModalState(),L(this,"modeless",e)}_withBackdropChanged(e){L(this,"with-backdrop",e)}_openedChanged(e,i){if(e){if(!this.isConnected){this.opened=!1;return}this._saveFocus(),this._animatedOpening(),this.__scheduledOpen=requestAnimationFrame(()=>{setTimeout(()=>{this._trapFocus();let s=new CustomEvent("vaadin-overlay-open",{detail:{overlay:this},bubbles:!0});this.dispatchEvent(s),document.body.dispatchEvent(s)})}),document.addEventListener("keydown",this._boundKeydownListener),this._shouldAddGlobalListeners()&&this._addGlobalListeners()}else i&&(this.__scheduledOpen&&(cancelAnimationFrame(this.__scheduledOpen),this.__scheduledOpen=null),this._resetFocus(),this._animatedClosing(),document.removeEventListener("keydown",this._boundKeydownListener),this._shouldAddGlobalListeners()&&this._removeGlobalListeners())}_hiddenChanged(e){e&&this.hasAttribute("closing")&&this._flushAnimation("closing")}_shouldAnimate(){let e=getComputedStyle(this),i=e.getPropertyValue("animation-name");return!(e.getPropertyValue("display")==="none")&&i&&i!=="none"}_enqueueAnimation(e,i){let s=`__${e}Handler`,n=o=>{o&&o.target!==this||(i(),this.removeEventListener("animationend",n),delete this[s])};this[s]=n,this.addEventListener("animationend",n)}_flushAnimation(e){let i=`__${e}Handler`;typeof this[i]=="function"&&this[i]()}_animatedOpening(){this._isAttached&&this.hasAttribute("closing")&&this._flushAnimation("closing"),this._attachOverlay(),this._appendAttachedInstance(),this.bringToFront(),this.modeless||this._enterModalState(),L(this,"opening",!0),this._shouldAnimate()?this._enqueueAnimation("opening",()=>{this._finishOpening()}):this._finishOpening()}_attachOverlay(){this.matches(":popover-open")||this.showPopover()}_finishOpening(){L(this,"opening",!1)}_finishClosing(){this._detachOverlay(),this._removeAttachedInstance(),this.toggleAttribute("suppressed",!1),L(this,"closing",!1),this.dispatchEvent(new CustomEvent("vaadin-overlay-closed"))}_animatedClosing(){this.hasAttribute("opening")&&this._flushAnimation("opening"),this._isAttached&&(this._exitModalState(),L(this,"closing",!0),this.dispatchEvent(new CustomEvent("vaadin-overlay-closing")),this._shouldAnimate()?this._enqueueAnimation("closing",()=>{this._finishClosing()}):this._finishClosing())}_detachOverlay(){this.hidePopover()}_mouseDownListener(e){this._mouseDownInside=e.composedPath().indexOf(this.$.overlay)>=0}_mouseUpListener(e){this._mouseUpInside=e.composedPath().indexOf(this.$.overlay)>=0}_shouldCloseOnOutsideClick(e){return this._last}_outsideClickListener(e){if(e.composedPath().includes(this.$.overlay)||this._mouseDownInside||this._mouseUpInside){this._mouseDownInside=!1,this._mouseUpInside=!1;return}if(!this._shouldCloseOnOutsideClick(e))return;let i=new CustomEvent("vaadin-overlay-outside-click",{cancelable:!0,detail:{sourceEvent:e}});this.dispatchEvent(i),this.opened&&!i.defaultPrevented&&(this.close(e),!this.opened&&!this.modeless&&e.preventDefault())}_keydownListener(e){if(!(!this._last||e.defaultPrevented)&&!(!this._shouldAddGlobalListeners()&&!e.composedPath().includes(this._focusTrapRoot))&&e.key==="Escape"){let i=new CustomEvent("vaadin-overlay-escape-press",{cancelable:!0,detail:{sourceEvent:e}});this.dispatchEvent(i),this.opened&&!i.defaultPrevented&&this.close(e)}}};var ct=m`
  :host {
    z-index: 200;
    position: fixed;

    /* Despite of what the names say, <vaadin-overlay> is just a container
          for position/sizing/alignment. The actual overlay is the overlay part. */

    /* Default position constraints. Themes can
          override this to adjust the gap between the overlay and the viewport. */
    inset: max(env(safe-area-inset-top, 0px), var(--vaadin-overlay-viewport-inset, 8px))
      max(env(safe-area-inset-right, 0px), var(--vaadin-overlay-viewport-inset, 8px))
      max(env(safe-area-inset-bottom, 0px), var(--vaadin-overlay-viewport-bottom))
      max(env(safe-area-inset-left, 0px), var(--vaadin-overlay-viewport-inset, 8px));

    /* Override native [popover] user agent styles */
    width: auto;
    height: auto;
    border: none;
    padding: 0;
    background-color: transparent;
    overflow: visible;

    /* Use flexbox alignment for the overlay part. */
    display: flex;
    flex-direction: column; /* makes dropdowns sizing easier */
    /* Align to center by default. */
    align-items: center;
    justify-content: center;

    /* Allow centering when max-width/max-height applies. */
    margin: auto;

    /* The host is not clickable, only the overlay part is. */
    pointer-events: none;

    /* Remove tap highlight on touch devices. */
    -webkit-tap-highlight-color: transparent;

    /* CSS API for host */
    --vaadin-overlay-viewport-bottom: 8px;
  }

  :host([hidden]),
  :host(:not([opened]):not([closing])),
  :host(:not([opened]):not([closing])) [part='overlay'] {
    display: none !important;
  }

  :host([suppressed]) [part='overlay'],
  :host([suppressed]) ::slotted(*) {
    pointer-events: none !important;
  }

  [part='overlay'] {
    color: var(--vaadin-overlay-text-color, var(--vaadin-text-color));
    background: var(--vaadin-overlay-background, var(--vaadin-background-color));
    border: var(--vaadin-overlay-border-width, 1px) solid
      var(--vaadin-overlay-border-color, var(--vaadin-border-color-secondary));
    border-radius: var(--vaadin-overlay-border-radius, var(--vaadin-radius-m));
    box-shadow: var(--vaadin-overlay-shadow, 0 8px 24px -4px rgba(0, 0, 0, 0.3));
    box-sizing: border-box;
    max-width: 100%;
    overflow: auto;
    overscroll-behavior: contain;
    pointer-events: auto;
    -webkit-tap-highlight-color: initial;

    /* CSS reset for font styles */
    font: initial;
    letter-spacing: initial;
    text-align: initial;
    text-decoration: initial;
    text-indent: initial;
    text-transform: initial;
    user-select: text;
    white-space: initial;
    word-spacing: initial;

    /* Inherit font-family */
    font-family: inherit;
  }

  [part='backdrop'] {
    background: var(--vaadin-overlay-backdrop-background, rgba(0, 0, 0, 0.2));
    content: '';
    inset: 0;
    pointer-events: auto;
    position: fixed;
    z-index: -1;
  }

  [part='overlay']:focus-visible {
    outline: var(--vaadin-focus-ring-width) solid var(--vaadin-focus-ring-color);
  }

  @media (forced-colors: active) {
    [part='overlay'] {
      border: 3px solid !important;
    }
  }
`;var rn=m`
  /* Optical centering */
  :host::before,
  :host::after {
    content: '';
    flex-basis: 0;
    flex-grow: 1;
  }

  :host::after {
    flex-grow: 1.1;
  }

  :host {
    cursor: default;
    --_overflow-indicator-height: var(--vaadin-dialog-overflow-indicator-height, 1px);
    --_overflow-indicator-color: var(--vaadin-dialog-overflow-indicator-color, var(--vaadin-border-color-secondary));
  }

  [part='overlay']:focus-visible {
    outline: var(--vaadin-focus-ring-width) solid var(--vaadin-focus-ring-color);
  }

  [part='overlay'] {
    color: var(--vaadin-dialog-text-color, var(--vaadin-overlay-text-color, var(--vaadin-text-color)));
    background: var(--vaadin-dialog-background, var(--vaadin-overlay-background, var(--vaadin-background-color)));
    background-origin: border-box;
    border: var(--vaadin-dialog-border-width, var(--vaadin-overlay-border-width, 1px)) solid
      var(--vaadin-dialog-border-color, var(--vaadin-overlay-border-color, var(--vaadin-border-color-secondary)));
    box-shadow: var(--vaadin-dialog-shadow, var(--vaadin-overlay-shadow, 0 8px 24px -4px rgba(0, 0, 0, 0.3)));
    border-radius: var(--vaadin-dialog-border-radius, var(--vaadin-radius-l));
    width: max-content;
    min-width: min(var(--vaadin-dialog-min-width, 4em), 100%);
    max-width: min(var(--vaadin-dialog-max-width, 100%), 100%);
    max-height: 100%;
  }

  [part='header'],
  [part='header-content'],
  [part='footer'] {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    flex: none;
    pointer-events: none;
    z-index: 1;
    gap: var(--vaadin-dialog-toolbar-gap, var(--vaadin-gap-s));
  }

  ::slotted(*) {
    pointer-events: auto;
  }

  [part='header'],
  [part='content'],
  [part='footer'] {
    padding: var(--vaadin-dialog-padding, var(--vaadin-padding-l));
  }

  :host([theme~='no-padding']) [part='content'] {
    padding: 0 !important;
  }

  :host(:is([has-header], [has-title])) [part='content'] {
    padding-top: 0;
  }

  :host([has-footer]) [part='content'] {
    padding-bottom: 0;
  }

  [part='header'] {
    flex-wrap: nowrap;
  }

  ::slotted([slot='header-content']),
  ::slotted([slot='title']),
  ::slotted([slot='footer']) {
    display: contents;
  }

  ::slotted([slot='title']) {
    font: inherit !important;
    color: inherit !important;
    overflow-wrap: anywhere;
  }

  [part='title'] {
    color: var(--vaadin-dialog-title-color, var(--vaadin-text-color));
    font-weight: var(--vaadin-dialog-title-font-weight, 600);
    font-size: var(--vaadin-dialog-title-font-size, 1em);
    line-height: var(--vaadin-dialog-title-line-height, inherit);
  }

  [part='header-content'] {
    flex: 1;
  }

  :host([has-title]) [part='header-content'],
  [part='footer'] {
    justify-content: flex-end;
  }

  :host(:not([has-title]):not([has-header])) [part='header'],
  :host(:not([has-header])) [part='header-content'],
  :host(:not([has-title])) [part='title'],
  :host(:not([has-footer])) [part='footer'] {
    display: none !important;
  }

  [part='header'],
  [part='footer'] {
    position: relative;

    &::after {
      content: '';
      opacity: 0;
      position: absolute;
      pointer-events: none;
      height: var(--_overflow-indicator-height);
      top: 100%;
      inset-inline: 0;
      background: linear-gradient(
        var(--_overflow-indicator-dir, to bottom),
        var(--_overflow-indicator-color),
        var(--_overflow-indicator-color) 1px,
        transparent
      );
    }
  }

  [part='footer']::after {
    top: auto;
    bottom: 100%;
    --_overflow-indicator-dir: to top;
  }

  :host([overflow~='top']) [part='header']::after,
  :host([overflow~='bottom']) [part='footer']::after {
    opacity: 1;
  }
`,Dp=m`
  [part='overlay'] {
    position: relative;
    overflow: visible;
    display: flex;
  }

  :host([has-bounds-set]) [part='overlay'] {
    min-width: 0;
  }

  :host([has-bounds-set]:not([keep-in-viewport])) [part='overlay'] {
    max-width: none;
    max-height: none;
  }

  /* Content part scrolls by default */
  [part='content'] {
    flex: 1;
    min-height: 0;
    overflow: auto;
    overscroll-behavior: contain;
    clip-path: border-box;
  }

  [part='header'],
  :host(:not([has-title], [has-header])) [part='content'] {
    border-top-left-radius: inherit;
    border-top-right-radius: inherit;
  }

  [part='footer'],
  :host(:not([has-footer])) [part='content'] {
    border-bottom-left-radius: inherit;
    border-bottom-right-radius: inherit;
  }

  .resizer-container {
    display: flex;
    flex-direction: column;
    flex-grow: 1;
    max-width: 100%;
    border-radius: calc(
      var(--vaadin-dialog-border-radius, var(--vaadin-radius-l)) - var(
          --vaadin-dialog-border-width,
          var(--vaadin-overlay-border-width, 1px)
        )
    );
  }

  :host(:not([resizable])) .resizer {
    display: none;
  }

  .resizer {
    position: absolute;
    height: 16px;
    width: 16px;
  }

  .resizer.edge {
    height: 8px;
    width: 8px;
    inset: -4px;
  }

  .resizer.edge.n {
    width: auto;
    bottom: auto;
    cursor: ns-resize;
  }

  .resizer.ne {
    top: -4px;
    right: -4px;
    cursor: nesw-resize;
  }

  .resizer.edge.e {
    height: auto;
    left: auto;
    cursor: ew-resize;
  }

  .resizer.se {
    bottom: -4px;
    right: -4px;
    cursor: nwse-resize;
  }

  .resizer.edge.s {
    width: auto;
    top: auto;
    cursor: ns-resize;
  }

  .resizer.sw {
    bottom: -4px;
    left: -4px;
    cursor: nesw-resize;
  }

  .resizer.edge.w {
    height: auto;
    right: auto;
    cursor: ew-resize;
  }

  .resizer.nw {
    top: -4px;
    left: -4px;
    cursor: nwse-resize;
  }
`;var Ga=m`
  :host {
    --vaadin-dialog-min-width: var(--vaadin-confirm-dialog-min-width, 15em);
    --vaadin-dialog-max-width: var(--vaadin-confirm-dialog-max-width, 25em);
  }

  ::slotted([slot='header']) {
    display: contents;
    font: inherit !important;
    color: inherit !important;
  }

  [part='header'] {
    color: var(--vaadin-dialog-title-color, var(--vaadin-text-color));
    font-weight: var(--vaadin-dialog-title-font-weight, 600);
    font-size: var(--vaadin-dialog-title-font-size, 1em);
    line-height: var(--vaadin-dialog-title-line-height, inherit);
  }

  [part='overlay'] {
    display: flex;
    flex-direction: column;
  }

  [part='content'] {
    flex: 1;
  }
`,nn=[ct,rn,Ga];var _s=class extends ri(P(A(C(k(b))))){static get is(){return"vaadin-confirm-dialog-overlay"}static get styles(){return nn}static get properties(){return{cancelButtonVisible:{type:Boolean,value:!1},rejectButtonVisible:{type:Boolean,value:!1}}}render(){return h`
      <div part="backdrop" id="backdrop" ?hidden="${!this.withBackdrop}"></div>
      <div part="overlay" id="overlay">
        <header part="header"><slot name="header"></slot></header>
        <div part="content" id="content">
          <div part="message"><slot></slot></div>
        </div>
        <footer part="footer" role="toolbar">
          <div part="cancel-button" ?hidden="${!this.cancelButtonVisible}">
            <slot name="cancel-button"></slot>
          </div>
          <div part="reject-button" ?hidden="${!this.rejectButtonVisible}">
            <slot name="reject-button"></slot>
          </div>
          <div part="confirm-button">
            <slot name="confirm-button"></slot>
          </div>
        </footer>
      </div>
    `}ready(){super.ready(),this.setAttribute("has-header",""),this.setAttribute("has-footer","")}get _contentRoot(){return this.owner}get _focusTrapRoot(){return this.owner}};x(_s);var ne=r=>r??f;var on=r=>class extends r{static get properties(){return{width:{type:String},height:{type:String}}}static get observers(){return["__sizeChanged(width, height)"]}__sizeChanged(e,i){requestAnimationFrame(()=>this.$.overlay.setBounds({width:e,height:i},!1))}};var an=r=>class extends on(r){static get properties(){return{accessibleDescriptionRef:{type:String},opened:{type:Boolean,reflectToAttribute:!0,value:!1,notify:!0,sync:!0},header:{type:String,value:""},message:{type:String,value:""},confirmText:{type:String,value:"Confirm"},confirmTheme:{type:String,value:"primary"},noCloseOnEsc:{type:Boolean,value:!1},rejectButtonVisible:{type:Boolean,reflectToAttribute:!0,value:!1},rejectText:{type:String,value:"Reject"},rejectTheme:{type:String,value:"error tertiary"},cancelButtonVisible:{type:Boolean,reflectToAttribute:!0,value:!1},cancelText:{type:String,value:"Cancel"},cancelTheme:{type:String,value:"tertiary"},_cancelButton:{type:Object},_confirmButton:{type:Object},_headerNode:{type:Object},_messageNodes:{type:Array,value:()=>[]},_rejectButton:{type:Object}}}static get observers(){return["__updateConfirmButton(_confirmButton, confirmText, confirmTheme)","__updateCancelButton(_cancelButton, cancelText, cancelTheme, cancelButtonVisible)","__updateHeaderNode(_headerNode, header)","__updateMessageNodes(_messageNodes, message)","__updateRejectButton(_rejectButton, rejectText, rejectTheme, rejectButtonVisible)","__accessibleDescriptionRefChanged(_messageNodes, accessibleDescriptionRef)"]}constructor(){super(),this.__cancel=this.__cancel.bind(this),this.__confirm=this.__confirm.bind(this),this.__reject=this.__reject.bind(this)}connectedCallback(){super.connectedCallback(),this.__restoreOpened&&(this.opened=!0)}disconnectedCallback(){super.disconnectedCallback(),setTimeout(()=>{this.isConnected||(this.__restoreOpened=this.opened,this.opened=!1)})}ready(){super.ready(),this.role="alertdialog",this.setAttribute("aria-modal","true"),this.setAttribute("tabindex","0"),this._headerController=new D(this,"header","h3",{initializer:e=>{this._headerNode=e}}),this.addController(this._headerController),this._messageController=new D(this,"","div",{multiple:!0,observe:!1,initializer:e=>{this._messageNodes=[...this._messageNodes,e]}}),this.addController(this._messageController),this._cancelController=new D(this,"cancel-button","vaadin-button",{initializer:e=>{this.__setupSlottedButton("cancel",e)}}),this.addController(this._cancelController),this._rejectController=new D(this,"reject-button","vaadin-button",{initializer:e=>{this.__setupSlottedButton("reject",e)}}),this.addController(this._rejectController),this._confirmController=new D(this,"confirm-button","vaadin-button",{initializer:e=>{this.__setupSlottedButton("confirm",e)}}),this.addController(this._confirmController),this._overlayElement=this.$.overlay}updated(e){super.updated(e),e.has("header")&&(this.ariaLabel=this.header||"confirmation")}__onDialogOpened(){this._confirmButton&&this._confirmButton.focus()}__onDialogClosed(){this.dispatchEvent(new CustomEvent("closed"))}__accessibleDescriptionRefChanged(e,i){if(e){if(i)this.removeAttribute("aria-description"),ue(this,"aria-describedby",{newId:i,oldId:this.__oldAccessibleDescriptionRef,fromUser:!0});else{this.removeAttribute("aria-describedby");let s=e.map(n=>n.textContent.trim()).join(" ");this.setAttribute("aria-description",s)}this.__oldAccessibleDescriptionRef=i}}__setupSlottedButton(e,i){let s=`_${e}Button`,n=`__${e}`;this[s]&&this[s]!==i&&this[s].remove(),i.addEventListener("click",this[n]),this[s]=i}__updateCancelButton(e,i,s,n){e&&(e===this._cancelController.defaultNode&&(e.textContent=i,e.setAttribute("theme",s)),e.toggleAttribute("hidden",!n))}__updateConfirmButton(e,i,s){e&&e===this._confirmController.defaultNode&&(e.textContent=i,e.setAttribute("theme",s))}__updateHeaderNode(e,i){e&&e===this._headerController.defaultNode&&(e.textContent=i)}__updateMessageNodes(e,i){if(e?.length>0){let s=e.find(n=>n===this._messageController.defaultNode);s&&(s.textContent=i)}}__updateRejectButton(e,i,s,n){e&&(e===this._rejectController.defaultNode&&(e.textContent=i,e.setAttribute("theme",s)),e.toggleAttribute("hidden",!n))}_onOverlayEscapePress(e){this.noCloseOnEsc?e.preventDefault():this.__cancel()}_onOverlayOutsideClick(e){e.preventDefault()}__confirm(){this.dispatchEvent(new CustomEvent("confirm")),this.opened=!1}__cancel(){this.dispatchEvent(new CustomEvent("cancel")),this.opened=!1}__reject(){this.dispatchEvent(new CustomEvent("reject")),this.opened=!1}};var ms=class extends an(M(Ht(C(b)))){static get is(){return"vaadin-confirm-dialog"}static get styles(){return m`
      :host([opened]),
      :host([opening]),
      :host([closing]) {
        display: block !important;
        position: fixed;
        outline: none;
      }

      :host,
      :host([hidden]) {
        display: none !important;
      }

      :host(:focus-visible) ::part(overlay) {
        outline: var(--vaadin-focus-ring-width) solid var(--vaadin-focus-ring-color);
      }
    `}render(){return h`
      <vaadin-confirm-dialog-overlay
        id="overlay"
        .owner="${this}"
        .opened="${this.opened}"
        theme="${ne(this._theme)}"
        .cancelButtonVisible="${this.cancelButtonVisible}"
        .rejectButtonVisible="${this.rejectButtonVisible}"
        with-backdrop
        restore-focus-on-close
        focus-trap
        exportparts="backdrop, overlay, header, content, message, footer, cancel-button, confirm-button, reject-button"
        @opened-changed="${this._onOpenedChanged}"
        @vaadin-overlay-open="${this.__onDialogOpened}"
        @vaadin-overlay-closed="${this.__onDialogClosed}"
        @vaadin-overlay-outside-click="${this._onOverlayOutsideClick}"
        @vaadin-overlay-escape-press="${this._onOverlayEscapePress}"
      >
        <slot name="header" slot="header"></slot>
        <slot></slot>
        <slot name="cancel-button" slot="cancel-button"></slot>
        <slot name="reject-button" slot="reject-button"></slot>
        <slot name="confirm-button" slot="confirm-button"></slot>
      </vaadin-confirm-dialog-overlay>
    `}_onOpenedChanged(t){this.opened=t.detail.value}};x(ms);var ln=(r="vaadin-details-summary")=>m`
  :host {
    align-items: center;
    background: var(--${v(r)}-background, transparent);
    background-origin: border-box;
    border: var(--${v(r)}-border-width, 0) solid
      var(--${v(r)}-border-color, var(--vaadin-border-color-secondary));
    border-radius: var(--${v(r)}-border-radius, var(--vaadin-radius-m));
    box-sizing: border-box;
    color: var(--${v(r)}-text-color, var(--vaadin-text-color));
    cursor: var(--vaadin-clickable-cursor);
    display: flex;
    font-size: var(--${v(r)}-font-size, inherit);
    font-weight: var(--${v(r)}-font-weight, 500);
    gap: var(--${v(r)}-gap, 0 var(--vaadin-gap-s));
    height: var(--${v(r)}-height, auto);
    outline: calc(var(--vaadin-focus-ring-width) * var(--_focus-ring, 0)) solid var(--vaadin-focus-ring-color);
    outline-offset: 1px;
    padding: var(
      --${v(r)}-padding,
      var(--vaadin-padding-block-container) var(--vaadin-padding-inline-container)
    );
    -webkit-tap-highlight-color: transparent;
    -webkit-user-select: none;
    user-select: none;
  }

  :host([focus-ring]) {
    --_focus-ring: 1;
  }

  :host([hidden]) {
    display: none !important;
  }

  [part='toggle'] {
    color: var(--vaadin-text-color-secondary);
  }

  @media (prefers-reduced-motion: no-preference) {
    [part='toggle'] {
      transition-property: rotate;
      transition-duration: 150ms;
      animation: delay-initial-transition 1ms;
    }

    @keyframes delay-initial-transition {
      0% {
        rotate: 0deg;
      }
    }
  }

  [part='toggle']::before {
    background: currentColor;
    content: '';
    display: block;
    height: var(--vaadin-icon-size, 1lh);
    mask: var(--_vaadin-icon-chevron-down) 50% / var(--vaadin-icon-visual-size, 100%) no-repeat;
    width: var(--vaadin-icon-size, 1lh);
    rotate: -90deg;
  }

  :host([disabled]) {
    opacity: 0.5;
    cursor: var(--vaadin-disabled-cursor);
  }

  :host([dir='rtl']) [part='toggle']::before {
    scale: -1;
  }

  :host([opened]) [part='toggle'] {
    rotate: 90deg;
  }

  :host([dir='rtl'][opened]) [part='toggle'] {
    rotate: -90deg;
  }

  @media (forced-colors: active) {
    [part='toggle']::before {
      background: CanvasText;
    }

    :host([disabled]) {
      color: GrayText;
      opacity: 1;
    }

    :host([disabled]) [part='toggle']::before {
      background: GrayText;
    }
  }
`;var gs=class extends Ne(P(A(C(k(b))))){static get is(){return"vaadin-details-summary"}static get styles(){return ln()}static get lumoInjector(){return{...super.lumoInjector,includeBaseStyles:!0}}static get properties(){return{opened:{type:Boolean,reflectToAttribute:!0}}}render(){return h`
      <span part="toggle" aria-hidden="true"></span>
      <div part="content"><slot></slot></div>
    `}};x(gs);var ni=class extends U{static generateId(t){return super.generateId(t,"content")}constructor(t){super(t,"",null,{multiple:!0})}};var dn=r=>class extends r{static get properties(){return{opened:{type:Boolean,value:!1,reflectToAttribute:!0,notify:!0},_contentElements:{type:Array}}}static get observers(){return["_openedOrContentChanged(opened, _contentElements)"]}constructor(){super(),this._contentController=new ni(this),this._contentController.addEventListener("slot-content-changed",e=>{let i=e.target.nodes||[];this._contentElements=i.filter(s=>s.parentNode===this)})}ready(){super.ready(),this.addController(this._contentController),this.addEventListener("click",({target:e})=>{if(this.disabled||e.localName==="a")return;let i=this.focusElement;i&&(e===i||i.contains(e))&&(this.opened=!this.opened)})}_openedOrContentChanged(e,i){i&&i.forEach(s=>{s.setAttribute("aria-hidden",e?"false":"true")})}};var oi=class extends U{constructor(t,e){super(t,"summary",e)}initSingle(){super.initSingle(),this.node&&this.node===this.defaultNode&&this.__notifyChange(this.node)}setSummary(t){this.summary=t,this.getSlotChild()||this.restoreDefaultNode(),this.node===this.defaultNode&&this.updateDefaultNode(this.node)}restoreDefaultNode(){let{summary:t}=this;t&&t.trim()!==""&&this.attachDefaultNode()}updateDefaultNode(t){t&&(t.textContent=this.summary),super.updateDefaultNode(t)}};var cn=r=>class extends dn(ce(he(r))){static get properties(){return{summary:{type:String,observer:"_summaryChanged"}}}static get observers(){return["__updateAriaControls(focusElement, _contentElements)","__updateAriaExpanded(focusElement, opened)"]}static get delegateProps(){return["disabled","opened","_theme"]}constructor(){super(),this._summaryController=new oi(this,"vaadin-details-summary"),this._summaryController.addEventListener("slot-content-changed",e=>{let{node:i}=e.target;this._setFocusElement(i),this.stateTarget=i,this._tooltipController.setTarget(i)}),this._tooltipController=new N(this),this._tooltipController.setPosition("bottom-start")}ready(){super.ready(),this.addController(this._summaryController),this.addController(this._tooltipController)}_delegateProperty(e,i){if(this.stateTarget){if(e==="_theme"){this._delegateAttribute("theme",i);return}super._delegateProperty(e,i)}}_setAriaDisabled(){}_summaryChanged(e){this._summaryController.setSummary(e)}__updateAriaControls(e,i){if(e&&i){let s=i[0];s?.id?e.setAttribute("aria-controls",s.id):e.removeAttribute("aria-controls")}}__updateAriaExpanded(e,i){e&&e.setAttribute("aria-expanded",i?"true":"false")}};var vs=class extends cn(M(A(C(k(b))))){static get is(){return"vaadin-details"}static get styles(){return m`
      :host {
        display: block;
      }

      :host([hidden]),
      :host(:not([opened])) [part='content'] {
        display: none !important;
      }
    `}static get lumoInjector(){return{...super.lumoInjector,includeBaseStyles:!0}}render(){return h`
      <slot name="summary"></slot>

      <div part="content">
        <slot></slot>
      </div>

      <slot name="tooltip"></slot>
    `}};x(vs);function V(r){return r.__cells||Array.from(r.querySelectorAll('[part~="cell"]:not([part~="details-cell"])'))}function z(r,t){[...r.children].forEach(t)}function oe(r,t){V(r).forEach(t),r.__detailsCell&&t(r.__detailsCell)}function hn(r,t,e){let i=1;r.forEach(s=>{i%10===0&&(i+=1),s._order=e+i*t,i+=1})}function ut(r,t,e){switch(typeof e){case"boolean":r.toggleAttribute(t,e);break;case"string":r.setAttribute(t,e);break;default:r.removeAttribute(t);break}}function $(r,t,e){r.classList.toggle(t,e||e===""),r.part.toggle(t,e||e===""),r.part.length===0&&r.removeAttribute("part")}function ht(r,t,e){r.forEach(i=>{$(i,t,e)})}function pe(r,t){let e=V(r);Object.entries(t).forEach(([i,s])=>{ut(r,i,s);let n=`${i}-row`;$(r,n,s),ht(e,`${n}-cell`,s)})}function bs(r,t){let e=V(r);Object.entries(t).forEach(([i,s])=>{let n=r.getAttribute(i);if(ut(r,i,s),n){let o=`${i}-${n}-row`;$(r,o,!1),ht(e,`${o}-cell`,!1)}if(s){let o=`${i}-${s}-row`;$(r,o,s),ht(e,`${o}-cell`,s)}})}function ae(r,t,e,i,s){ut(r,t,e),s&&$(r,s,!1),$(r,i||`${t}-cell`,e)}function un(r){return V(r).find(t=>t._content.querySelector("vaadin-grid-tree-toggle"))}var Ge=class r{constructor(t,e){this.__host=t,this.__callback=e,this.__currentSlots=[],this.__onMutation=this.__onMutation.bind(this),this.__observer=new MutationObserver(this.__onMutation),this.__observer.observe(t,{childList:!0}),this.__initialCallDebouncer=w.debounce(this.__initialCallDebouncer,T,()=>this.__onMutation())}disconnect(){this.__observer.disconnect(),this.__initialCallDebouncer.cancel(),this.__toggleSlotChangeListeners(!1)}flush(){this.__onMutation()}__toggleSlotChangeListeners(t){this.__currentSlots.forEach(e=>{t?e.addEventListener("slotchange",this.__onMutation):e.removeEventListener("slotchange",this.__onMutation)})}__onMutation(){let t=!this.__currentColumns;this.__currentColumns||=[];let e=r.getColumns(this.__host),i=e.filter(a=>!this.__currentColumns.includes(a)),s=this.__currentColumns.filter(a=>!e.includes(a)),n=this.__currentColumns.some((a,l)=>a!==e[l]);this.__currentColumns=e,this.__toggleSlotChangeListeners(!1),this.__currentSlots=[...this.__host.children].filter(a=>a instanceof HTMLSlotElement),this.__toggleSlotChangeListeners(!0),(t||i.length||s.length||n)&&this.__callback(i,s)}static __isColumnElement(t){return t.nodeType===Node.ELEMENT_NODE&&/\bcolumn\b/u.test(t.localName)}static getColumns(t){let e=[],i=t._isColumnElement||r.__isColumnElement;return[...t.children].forEach(s=>{i(s)?e.push(s):s instanceof HTMLSlotElement&&[...s.assignedElements({flatten:!0})].filter(n=>i(n)).forEach(n=>e.push(n))}),e}};var pn=r=>class extends r{static get properties(){return{resizable:{type:Boolean,sync:!0,value(){if(this.localName==="vaadin-grid-column-group")return;let e=this.parentNode;return e?.localName==="vaadin-grid-column-group"&&e.resizable||!1}},frozen:{type:Boolean,value:!1,sync:!0},frozenToEnd:{type:Boolean,value:!1,sync:!0},rowHeader:{type:Boolean,value:!1,sync:!0},hidden:{type:Boolean,value:!1,sync:!0},header:{type:String,sync:!0},textAlign:{type:String,sync:!0},headerPartName:{type:String,sync:!0},footerPartName:{type:String,sync:!0},_lastFrozen:{type:Boolean,value:!1,sync:!0},_bodyContentHidden:{type:Boolean,value:!1,sync:!0},_firstFrozenToEnd:{type:Boolean,value:!1,sync:!0},_order:{type:Number,sync:!0},_reorderStatus:{type:Boolean,sync:!0},_emptyCells:Array,_headerCell:{type:Object,sync:!0},_footerCell:{type:Object,sync:!0},_grid:Object,__initialized:{type:Boolean,value:!0},headerRenderer:{type:Function,sync:!0},_headerRenderer:{type:Function,computed:"_computeHeaderRenderer(headerRenderer, header, __initialized)"},footerRenderer:{type:Function,sync:!0},_footerRenderer:{type:Function,computed:"_computeFooterRenderer(footerRenderer, __initialized)"},__gridColumnElement:{type:Boolean,value:!0}}}static get observers(){return["_widthChanged(width, _headerCell, _footerCell, _cells)","_frozenChanged(frozen, _headerCell, _footerCell, _cells)","_frozenToEndChanged(frozenToEnd, _headerCell, _footerCell, _cells)","_flexGrowChanged(flexGrow, _headerCell, _footerCell, _cells)","_textAlignChanged(textAlign, _cells, _headerCell, _footerCell)","_lastFrozenChanged(_lastFrozen)","_firstFrozenToEndChanged(_firstFrozenToEnd)","_onRendererOrBindingChanged(_renderer, _cells, _bodyContentHidden, path)","_onHeaderRendererOrBindingChanged(_headerRenderer, _headerCell, path, header)","_onFooterRendererOrBindingChanged(_footerRenderer, _footerCell)","_resizableChanged(resizable, _headerCell)","_reorderStatusChanged(_reorderStatus, _headerCell, _footerCell, _cells)","_hiddenChanged(hidden, _headerCell, _footerCell, _cells)","_rowHeaderChanged(rowHeader, _cells)","__headerFooterPartNameChanged(_headerCell, _footerCell, headerPartName, footerPartName)"]}get _grid(){return this._gridValue||(this._gridValue=this._findHostGrid()),this._gridValue}get _allCells(){return[].concat(this._cells||[]).concat(this._emptyCells||[]).concat(this._headerCell).concat(this._footerCell).filter(e=>e)}connectedCallback(){super.connectedCallback(),requestAnimationFrame(()=>{this._grid&&this._allCells.forEach(e=>{e._content.parentNode||this._grid.appendChild(e._content)})})}disconnectedCallback(){super.disconnectedCallback(),requestAnimationFrame(()=>{this._grid||this._allCells.forEach(e=>{e._content.parentNode&&e._content.parentNode.removeChild(e._content)})}),this._gridValue=void 0}_findHostGrid(){let e=this;for(;e&&!/^vaadin.*grid(-pro)?$/u.test(e.localName);)e=e.assignedSlot?e.assignedSlot.parentNode:e.parentNode;return e||void 0}_renderHeaderAndFooter(){this._renderHeaderCellContent(this._headerRenderer,this._headerCell),this._renderFooterCellContent(this._footerRenderer,this._footerCell)}_flexGrowChanged(e){this.parentElement&&this.parentElement._columnPropChanged&&this.parentElement._columnPropChanged("flexGrow"),this._allCells.forEach(i=>{i.style.flexGrow=e})}_widthChanged(e){this.parentElement&&this.parentElement._columnPropChanged&&this.parentElement._columnPropChanged("width"),this._allCells.forEach(i=>{i.style.width=e})}_frozenChanged(e){this.parentElement&&this.parentElement._columnPropChanged&&this.parentElement._columnPropChanged("frozen",e),this._allCells.forEach(i=>{ae(i,"frozen",e)}),this._grid&&this._grid._frozenCellsChanged&&this._grid._frozenCellsChanged()}_frozenToEndChanged(e){this.parentElement&&this.parentElement._columnPropChanged&&this.parentElement._columnPropChanged("frozenToEnd",e),this._allCells.forEach(i=>{this._grid&&i.parentElement===this._grid.$.sizer||ae(i,"frozen-to-end",e)}),this._grid&&this._grid._frozenCellsChanged&&this._grid._frozenCellsChanged()}_lastFrozenChanged(e){this._allCells.forEach(i=>{ae(i,"last-frozen",e)}),this.parentElement&&this.parentElement._columnPropChanged&&(this.parentElement._lastFrozen=e)}_firstFrozenToEndChanged(e){this._allCells.forEach(i=>{this._grid&&i.parentElement===this._grid.$.sizer||ae(i,"first-frozen-to-end",e)}),this.parentElement&&this.parentElement._columnPropChanged&&(this.parentElement._firstFrozenToEnd=e)}_rowHeaderChanged(e,i){i&&i.forEach(s=>{s.setAttribute("role",e?"rowheader":"gridcell")})}_generateHeader(e){return e.substr(e.lastIndexOf(".")+1).replace(/([A-Z])/gu,"-$1").toLowerCase().replace(/-/gu," ").replace(/^./u,i=>i.toUpperCase())}_reorderStatusChanged(e){let i=this.__previousReorderStatus,s=i?`reorder-${i}-cell`:"",n=`reorder-${e}-cell`;this._allCells.forEach(o=>{ae(o,"reorder-status",e,n,s)}),this.__previousReorderStatus=e}_resizableChanged(e,i){e===void 0||i===void 0||i&&[i].concat(this._emptyCells).forEach(s=>{if(s){let n=s.querySelector('[part~="resize-handle"]');if(n&&s.removeChild(n),e){let o=document.createElement("div");$(o,"resize-handle",!0),s.appendChild(o)}}})}_textAlignChanged(e){if(!(e===void 0||this._grid===void 0)){if(["start","end","center"].indexOf(e)===-1){console.warn('textAlign can only be set as "start", "end" or "center"');return}this._allCells.forEach(i=>{i._content.style.textAlign=e})}}_hiddenChanged(e){this.parentElement&&this.parentElement._columnPropChanged&&this.parentElement._columnPropChanged("hidden",e),!!e!=!!this._previousHidden&&this._grid&&(e===!0&&this._allCells.forEach(i=>{i._content.parentNode&&i._content.parentNode.removeChild(i._content)}),this._grid._debouncerHiddenChanged=w.debounce(this._grid._debouncerHiddenChanged,W,()=>{this._grid&&this._grid._renderColumnTree&&this._grid._renderColumnTree(this._grid._columnTree)}),this._grid._debounceUpdateFrozenColumn&&this._grid._debounceUpdateFrozenColumn(),this._grid._resetKeyboardNavigation&&this._grid._resetKeyboardNavigation()),this._previousHidden=e}_runRenderer(e,i,s){let n=s?.item&&!i.parentElement.hidden;if(!(n||e===this._headerRenderer||e===this._footerRenderer))return;let a=[i._content,this];n&&a.push(s),e.apply(this,a)}__renderCellsContent(e,i){this.hidden||!this._grid||i.forEach(s=>{if(!s.parentElement)return;let n=this._grid.__getRowModel(s.parentElement);e&&(s._renderer!==e&&this._clearCellContent(s),s._renderer=e,this._runRenderer(e,s,n))})}_clearCellContent(e){e._content.innerHTML="",delete e._content._$litPart$}_renderHeaderCellContent(e,i){!i||!e||(this.__renderCellsContent(e,[i]),this._grid&&i.parentElement&&this._grid.__debounceUpdateHeaderFooterRowVisibility(i.parentElement))}_onHeaderRendererOrBindingChanged(e,i,...s){this._renderHeaderCellContent(e,i)}__headerFooterPartNameChanged(e,i,s,n){[{cell:e,partName:s},{cell:i,partName:n}].forEach(({cell:o,partName:a})=>{if(o){let l=o.__customParts||[];o.part.remove(...l),o.__customParts=a?a.trim().split(" "):[],o.part.add(...o.__customParts)}})}_renderBodyCellsContent(e,i){!i||!e||this.__renderCellsContent(e,i)}_onRendererOrBindingChanged(e,i,...s){this._renderBodyCellsContent(e,i)}_renderFooterCellContent(e,i){!i||!e||(this.__renderCellsContent(e,[i]),this._grid&&i.parentElement&&this._grid.__debounceUpdateHeaderFooterRowVisibility(i.parentElement))}_onFooterRendererOrBindingChanged(e,i){this._renderFooterCellContent(e,i)}__setTextContent(e,i){e.textContent!==i&&(e.textContent=i)}__textHeaderRenderer(){this.__setTextContent(this._headerCell._content,this.header)}_defaultHeaderRenderer(){this.path&&this.__setTextContent(this._headerCell._content,this._generateHeader(this.path))}_defaultRenderer(e,i,{item:s}){this.path&&this.__setTextContent(e,xe(this.path,s))}_defaultFooterRenderer(){}_computeHeaderRenderer(e,i){return e||(i!=null?this.__textHeaderRenderer:this._defaultHeaderRenderer)}_computeRenderer(e){return e||this._defaultRenderer}_computeFooterRenderer(e){return e||this._defaultFooterRenderer}},fn=r=>class extends pn(P(r)){static get properties(){return{width:{type:String,value:"100px",sync:!0},flexGrow:{type:Number,value:1,sync:!0},renderer:{type:Function,sync:!0},_renderer:{type:Function,computed:"_computeRenderer(renderer, __initialized)"},path:{type:String,sync:!0},autoWidth:{type:Boolean,value:!1},_focusButtonMode:{type:Boolean,value:!1},_cells:{type:Array,sync:!0}}}};var ys=class extends fn(C(b)){static get is(){return"vaadin-grid-column"}};x(ys);var _n=m`
  /* stylelint-disable no-duplicate-selectors */
  :host {
    display: flex;
    max-width: 100%;
    height: 400px;
    min-height: var(--_grid-min-height, 0);
    flex: 1 1 auto;
    align-self: stretch;
    position: relative;
    box-sizing: border-box;
    overflow: hidden;
    -webkit-tap-highlight-color: transparent;
    background: var(--vaadin-grid-background, var(--vaadin-background-color));
    border: var(--vaadin-grid-border-width, 1px) solid var(--_border-color);
    cursor: default;
    --_border-color: var(--vaadin-grid-border-color, var(--vaadin-border-color-secondary));
    --_row-border-width: var(--vaadin-grid-row-border-width, 1px);
    --_column-border-width: var(--vaadin-grid-column-border-width, 0px);
    --_default-cell-padding: var(--vaadin-padding-block-container) var(--vaadin-padding-inline-container);
    border-radius: var(--vaadin-grid-border-radius, var(--vaadin-radius-m));
  }

  :host([hidden]),
  [hidden] {
    display: none !important;
  }

  :host([disabled]) {
    pointer-events: none;
    opacity: 0.7;
  }

  /* Variant: No outer border */
  :host([theme~='no-border']) {
    border-width: 0;
    border-radius: 0;
  }

  :host([all-rows-visible]) {
    height: auto;
    align-self: flex-start;
    min-height: auto;
    flex-grow: 0;
    flex-shrink: 0;
    width: 100%;
  }

  #scroller {
    contain: layout;
    position: relative;
    display: flex;
    width: 100%;
    min-width: 0;
    min-height: 0;
    align-self: stretch;
    overflow: hidden;
  }

  #items {
    flex-grow: 1;
    flex-shrink: 0;
    display: block;
    position: sticky;
    width: 100%;
    left: 0;
    min-height: 1px;
    z-index: 1;
  }

  #table {
    display: flex;
    flex-direction: column;
    width: 100%;
    overflow: auto;
    position: relative;
    border-radius: inherit;
    /* Workaround for a Chrome bug: new stacking context here prevents the scrollbar from getting hidden */
    z-index: 0;
  }

  [no-scrollbars]:is([safari], [firefox]) #table {
    overflow: hidden;
  }

  #header,
  #footer {
    display: block;
    position: sticky;
    left: 0;
    width: 100%;
    z-index: 2;
  }

  :host([dir='rtl']) #items,
  :host([dir='rtl']) #header,
  :host([dir='rtl']) #footer {
    left: auto;
  }

  #header {
    top: 0;
  }

  #footer {
    bottom: 0;
  }

  .header-cell {
    text-align: inherit;
  }

  .header-cell,
  .reorder-ghost {
    font-size: var(--vaadin-grid-header-font-size, 1em);
    font-weight: var(--vaadin-grid-header-font-weight, 500);
    color: var(--vaadin-grid-header-text-color, var(--vaadin-text-color));
  }

  .row {
    display: flex;
    width: 100%;
    box-sizing: border-box;
    margin: 0;
    position: relative;
  }

  .row:not(:focus-within) {
    --_non-focused-row-none: none;
  }

  .body-row[loading] ::slotted(vaadin-grid-cell-content) {
    visibility: hidden;
  }

  #scroller[column-rendering='lazy'] .body-cell:not(.frozen-cell, .frozen-to-end-cell) {
    transform: translateX(var(--_grid-lazy-columns-start));
  }

  .body-row:empty {
    height: 100%;
  }

  .cell {
    padding: 0;
    box-sizing: border-box;
  }

  .cell:where(:not(.details-cell)) {
    flex-shrink: 0;
    flex-grow: 1;
    display: flex;
    width: 100%;
    position: relative;
    align-items: center;
    white-space: nowrap;
  }

  /*
    Block borders

    ::after - row and cell focus outline
    ::before - header bottom and footer top borders that only appear when scrolling
  */

  .row::after {
    top: 0;
    bottom: calc(var(--_row-border-width) * -1);
  }

  .body-row {
    scroll-margin-bottom: var(--_row-border-width);
  }

  .cell {
    border-block: var(--_row-border-width) var(--_border-color);
    border-top-style: solid;
  }

  .cell::after {
    top: calc(var(--_row-border-width) * -1);
    bottom: calc(var(--_row-border-width) * -1);
  }

  /* Block borders / Last header row and first footer row */

  .last-header-row::before,
  .first-footer-row::before {
    position: absolute;
    inset-inline: 0;
    border-block: var(--_row-border-width) var(--_border-color);
    transform: translateX(var(--_grid-horizontal-scroll-position));
  }

  /* Block borders / First header row */

  .first-header-row-cell {
    border-top-style: none;
  }

  .first-header-row-cell::after {
    top: 0;
  }

  /* Block borders / Last header row */

  :host([overflow~='top']) .last-header-row::before {
    content: '';
    bottom: calc(var(--_row-border-width) * -1);
    border-bottom-style: solid;
  }

  /* Block borders / First body row */

  #table:not([has-header]) .first-row-cell {
    border-top-style: none;
  }

  #table:not([has-header]) .first-row-cell::after {
    top: 0;
  }

  /* Block borders / Last body row */

  .last-row::after {
    bottom: 0;
  }

  .last-row .details-cell,
  .last-row-cell:not(.details-opened-row-cell) {
    border-bottom-style: solid;
  }

  /* Block borders / Last body row without footer */

  :host([all-rows-visible]),
  :host([overflow~='top']),
  :host([overflow~='bottom']) {
    #table:not([has-footer]) .last-row .details-cell,
    #table:not([has-footer]) .last-row-cell:not(.details-opened-row-cell) {
      border-bottom-style: none;

      &::after {
        bottom: 0;
      }
    }
  }

  /* Block borders / First footer row */

  .first-footer-row::after {
    top: calc(var(--_row-border-width) * -1);
  }

  .first-footer-row-cell {
    border-top-style: none;
  }

  :host([overflow~='bottom']),
  :host(:not([overflow~='top'], [all-rows-visible])) #scroller:not([empty-state]) {
    .first-footer-row::before {
      content: '';
      top: calc(var(--_row-border-width) * -1);
      border-top-style: solid;
    }
  }

  /* Block borders / Last footer row */

  .last-footer-row::after,
  .last-footer-row-cell::after {
    bottom: 0;
  }

  /* Inline borders */

  .cell {
    border-inline: var(--_column-border-width) var(--_border-color);
  }

  .header-cell:not(.first-column-cell),
  .footer-cell:not(.first-column-cell),
  .body-cell:not(.first-column-cell) {
    border-inline-start-style: solid;
  }

  .last-frozen-cell:not(.last-column-cell) {
    border-inline-end-style: solid;

    & + .cell {
      border-inline-start-style: none;
    }
  }

  /* Row and cell background */

  .row {
    background-color: var(--vaadin-grid-row-background-color, var(--vaadin-background-color));
  }

  .cell {
    --_cell-background-image: linear-gradient(
      var(--vaadin-grid-cell-background-color, transparent),
      var(--vaadin-grid-cell-background-color, transparent)
    );

    background-color: inherit;
    background-repeat: no-repeat;
    background-origin: padding-box;
    background-image: var(--_cell-background-image);
  }

  .body-cell {
    --_cell-highlight-background-image: linear-gradient(
      var(--vaadin-grid-row-highlight-background-color, transparent),
      var(--vaadin-grid-row-highlight-background-color, transparent)
    );

    background-image:
      var(--_row-hover-background-image, none), var(--_row-selected-background-image, none),
      var(--_cell-highlight-background-image, none), var(--_row-odd-background-image, none),
      var(--_cell-background-image, none);
  }

  .selected-row {
    --_row-selected-background-color: var(
      --vaadin-grid-row-selected-background-color,
      color-mix(in srgb, currentColor 8%, transparent)
    );
    --_row-selected-background-image: linear-gradient(
      var(--_row-selected-background-color),
      var(--_row-selected-background-color)
    );
  }

  @media (any-hover: hover) {
    .body-row:hover {
      --_row-hover-background-color: var(--vaadin-grid-row-hover-background-color, transparent);
      --_row-hover-background-image: linear-gradient(
        var(--_row-hover-background-color),
        var(--_row-hover-background-color)
      );
    }
  }

  :host([theme~='row-stripes']) .odd-row {
    --_row-odd-background-color: var(
      --vaadin-grid-row-odd-background-color,
      color-mix(in srgb, var(--vaadin-text-color) 4%, transparent)
    );
    --_row-odd-background-image: linear-gradient(var(--_row-odd-background-color), var(--_row-odd-background-color));
  }

  /* Variant: wrap cell contents */

  :host([theme~='wrap-cell-content']) .cell:not(.details-cell) {
    white-space: normal;
  }

  /* Raise highlighted rows above others */
  .row,
  .frozen-cell,
  .frozen-to-end-cell {
    &:focus,
    &:focus-within {
      z-index: 3;
    }
  }

  .details-cell {
    position: absolute;
    bottom: 0;
    width: 100%;
  }

  ::slotted(vaadin-grid-cell-content) {
    display: block;
    overflow: hidden;
    text-overflow: var(--vaadin-grid-cell-text-overflow, ellipsis);
    padding: var(--vaadin-grid-cell-padding, var(--_default-cell-padding));
    flex: 1;
    min-height: 1lh;
    min-width: 0;
  }

  .details-cell,
  .frozen-cell,
  .frozen-to-end-cell {
    z-index: 2;
  }

  /* Empty state */
  #scroller:not([empty-state]) #emptystatebody,
  #scroller[empty-state] #items {
    display: none;
  }

  #emptystatebody {
    display: flex;
    position: sticky;
    inset: 0;
    flex: 1;
    overflow: hidden;
  }

  #emptystaterow {
    display: flex;
    flex: 1;
  }

  #emptystatecell {
    display: block;
    flex: 1;
    overflow: auto;
    padding: var(--vaadin-grid-cell-padding, var(--_default-cell-padding));
    outline: none;
    border-block: var(--_row-border-width) var(--_border-color);
  }

  #table[has-header] #emptystatecell {
    border-top-style: solid;
  }

  #table[has-footer] #emptystatecell {
    border-bottom-style: solid;
  }

  #emptystatecell:focus-visible {
    outline: var(--vaadin-focus-ring-width) solid var(--vaadin-focus-ring-color);
    outline-offset: calc(var(--vaadin-focus-ring-width) * -1);
  }

  /* Reordering styles */
  :host([reordering]) ::slotted(vaadin-grid-cell-content),
  :host([reordering]) .resize-handle,
  #scroller[no-content-pointer-events] ::slotted(vaadin-grid-cell-content) {
    pointer-events: none;
  }

  .reorder-ghost {
    visibility: hidden;
    position: fixed;
    pointer-events: none;
    box-shadow:
      0 0 0 1px hsla(0deg, 0%, 0%, 0.2),
      0 8px 24px -2px hsla(0deg, 0%, 0%, 0.2);
    padding: var(--vaadin-grid-cell-padding, var(--_default-cell-padding)) !important;
    border-radius: 3px;

    /* Prevent overflowing the grid in Firefox */
    top: 0;
    inset-inline-start: 0;
  }

  :host([reordering]) {
    -webkit-user-select: none;
    user-select: none;
  }

  :host([reordering]) .cell {
    /* TODO expose a custom property to control this */
    --_reorder-curtain-filter: brightness(0.9) contrast(1.1);
  }

  :host([reordering]) .cell::after {
    content: '';
    position: absolute;
    inset: 0;
    z-index: 1;
    -webkit-backdrop-filter: var(--_reorder-curtain-filter);
    backdrop-filter: var(--_reorder-curtain-filter);
    outline: 0;
  }

  :host([reordering]) .reorder-allowed-cell {
    /* TODO expose a custom property to control this */
    --_reorder-curtain-filter: brightness(0.94) contrast(1.07);
  }

  :host([reordering]) .reorder-dragging-cell {
    --_reorder-curtain-filter: none;
  }

  /* Resizing styles */
  .resize-handle {
    position: absolute;
    top: 0;
    inset-inline-end: 0;
    height: 100%;
    cursor: col-resize;
    z-index: 1;
    opacity: 0;
    width: var(--vaadin-focus-ring-width);
    background: var(--vaadin-grid-column-resize-handle-color, var(--vaadin-focus-ring-color));
    transition: opacity 0.2s;
    translate: var(--_column-border-width);
  }

  .last-column-cell .resize-handle {
    translate: 0;
  }

  :host(:not([reordering])) #scroller:not([column-resizing]) .resize-handle:hover,
  .resize-handle:active {
    opacity: 1;
    transition-delay: 0.15s;
  }

  .resize-handle::before {
    position: absolute;
    content: '';
    height: 100%;
    width: 16px;
    translate: calc(-50% + var(--vaadin-focus-ring-width) / 2);
  }

  :host([dir='rtl']) .resize-handle::before {
    translate: calc(50% - var(--vaadin-focus-ring-width) / 2);
  }

  :is(.last-column-cell, .last-frozen-cell, .first-frozen-to-end-cell) .resize-handle::before {
    width: 8px;
    translate: 0;
  }

  :is(.last-column-cell, .last-frozen-cell) .resize-handle::before {
    inset-inline-end: 0;
  }

  .frozen-to-end-cell :is(.resize-handle, .resize-handle::before) {
    inset-inline: 0 auto;
  }

  .frozen-to-end-cell .resize-handle {
    translate: calc(var(--_column-border-width) * -1);
  }

  .first-frozen-to-end-cell {
    margin-inline-start: auto;
  }

  #scroller:is([column-resizing], [range-selecting]) {
    -webkit-user-select: none;
    user-select: none;
  }

  /* Focus outline element, also used for d'n'd indication */
  :is(.row, .cell)::after {
    position: absolute;
    z-index: 3;
    inset-inline: 0;
    pointer-events: none;
    outline: var(--vaadin-focus-ring-width) solid var(--vaadin-focus-ring-color);
    outline-offset: calc(var(--vaadin-focus-ring-width) * -1);
  }

  .row::after {
    transform: translateX(var(--_grid-horizontal-scroll-position));
  }

  .cell:where(:not(.details-cell))::after {
    inset-inline: calc(var(--_column-border-width) * -1);
  }

  .first-column-cell::after {
    inset-inline-start: 0;
  }

  .last-column-cell::after {
    inset-inline-end: 0;
  }

  :host([navigating]) .row:focus,
  :host([navigating]) .cell:focus {
    outline: 0;
  }

  .row:focus-visible,
  .cell:focus-visible {
    outline: 0;
  }

  .row:focus-visible::after,
  .cell:focus-visible::after,
  :host([navigating]) .row:focus::after,
  :host([navigating]) .cell:focus::after {
    content: '';
  }

  /* Drag'n'drop styles */
  :host([dragover]) {
    outline: var(--vaadin-focus-ring-width) solid var(--vaadin-focus-ring-color);
    outline-offset: calc(var(--vaadin-grid-border-width, 1px) * -1);
  }

  /* Styles applied to draggable cell content; see _filterDragAndDrop in vaadin-grid-drag-and-drop-mixin.js. */
  ::slotted(vaadin-grid-cell-content[draggable-source]) {
    -webkit-user-drag: element;
    -webkit-user-select: none;
    user-select: none;
  }

  .row[dragover] {
    z-index: 100 !important;
  }

  .row[dragover]::after {
    content: '';
  }

  .dragover-above-row::after {
    outline: 0;
    border-top: var(--vaadin-focus-ring-width) solid var(--vaadin-focus-ring-color);
  }

  .dragover-above-row:not(.first-row)::after {
    top: calc(var(--vaadin-focus-ring-width) / -2);
  }

  .dragover-below-row::after {
    outline: 0;
    border-bottom: var(--vaadin-focus-ring-width) solid var(--vaadin-focus-ring-color);
  }

  .dragover-below-row:not(.last-row)::after {
    bottom: calc(var(--vaadin-focus-ring-width) / -2);
  }

  .dragstart-row-cell {
    border-block: none !important;
    padding-block: var(--_row-border-width) !important;
  }

  .dragstart-row-cell.last-column-cell {
    border-radius: 0 3px 3px 0;
  }

  .dragstart-row-cell.first-column-cell {
    border-radius: 3px 0 0 3px;
  }

  /* Indicates the number of dragged rows */
  /* TODO export custom properties to control styles */
  #scroller .dragstart-row:not([dragstart=''])::before {
    position: absolute;
    left: var(--_grid-drag-start-x);
    top: var(--_grid-drag-start-y);
    z-index: 100;
    content: attr(dragstart);
    box-sizing: border-box;
    padding: 0.3em;
    color: white;
    background-color: red;
    border-radius: 1em;
    font-size: 0.75rem;
    line-height: 1;
    font-weight: 500;
    min-width: 1.6em;
    text-align: center;
  }

  /* Sizer styles */
  #sizer {
    display: flex;
    visibility: hidden;
  }

  #sizer .details-cell,
  #sizer ::slotted(vaadin-grid-cell-content) {
    display: none !important;
  }

  #sizer .cell {
    display: block;
    flex-shrink: 0;
    line-height: 0;
    height: 0 !important;
    min-height: 0 !important;
    max-height: 0 !important;
    padding: 0 !important;
    border: none !important;
  }

  #sizer .cell::before {
    content: '-';
  }
`;var mn=navigator.userAgent.match(/iP(?:hone|ad;(?: U;)? CPU) OS (\d+)/u),Ka=mn&&mn[1]>=8,gn=3,vn={_ratio:.5,_scrollerPaddingTop:0,_scrollPosition:0,_physicalSize:0,_physicalAverage:0,_physicalAverageCount:0,_physicalTop:0,_virtualCount:0,_estScrollHeight:0,_scrollHeight:0,_viewportHeight:0,_viewportWidth:0,_physicalItems:null,_physicalSizes:null,_firstVisibleIndexVal:null,_lastVisibleIndexVal:null,_maxPages:2,_templateCost:0,get _physicalBottom(){return this._physicalTop+this._physicalSize},get _scrollBottom(){return this._scrollPosition+this._viewportHeight},get _virtualEnd(){return this._virtualStart+this._physicalCount-1},get _hiddenContentSize(){return this._physicalSize-this._viewportHeight},get _maxScrollTop(){return this._estScrollHeight-this._viewportHeight+this._scrollOffset},get _maxVirtualStart(){let r=this._virtualCount;return Math.max(0,r-this._physicalCount)},get _virtualStart(){return this._virtualStartVal||0},set _virtualStart(r){r=this._clamp(r,0,this._maxVirtualStart),this._virtualStartVal=r},get _physicalStart(){return this._physicalStartVal||0},set _physicalStart(r){r%=this._physicalCount,r<0&&(r=this._physicalCount+r),this._physicalStartVal=r},get _physicalEnd(){return(this._physicalStart+this._physicalCount-1)%this._physicalCount},get _physicalCount(){return this._physicalCountVal||0},set _physicalCount(r){this._physicalCountVal=r},get _optPhysicalSize(){return this._viewportHeight===0?1/0:this._viewportHeight*this._maxPages},get _isVisible(){return!!(this.offsetWidth||this.offsetHeight)},get firstVisibleIndex(){let r=this._firstVisibleIndexVal;if(r==null){let t=this._physicalTop+this._scrollOffset;r=this._iterateItems((e,i)=>{if(t+=this._getPhysicalSizeIncrement(e),t>this._scrollPosition)return i})||0,this._firstVisibleIndexVal=r}return r},get lastVisibleIndex(){let r=this._lastVisibleIndexVal;if(r==null){let t=this._physicalTop+this._scrollOffset;this._iterateItems((e,i)=>{t<this._scrollBottom&&(r=i),t+=this._getPhysicalSizeIncrement(e)}),this._lastVisibleIndexVal=r}return r},get _scrollOffset(){return this._scrollerPaddingTop+this.scrollOffset},_scrollHandler(){let r=Math.max(0,Math.min(this._maxScrollTop,this._scrollTop)),t=r-this._scrollPosition,e=t>=0;if(this._scrollPosition=r,this._firstVisibleIndexVal=null,this._lastVisibleIndexVal=null,Math.abs(t)>this._physicalSize&&this._physicalSize>0){t-=this._scrollOffset;let i=Math.round(t/this._physicalAverage);this._virtualStart+=i,this._physicalStart+=i,this._physicalTop=Math.min(Math.floor(this._virtualStart)*this._physicalAverage,this._scrollPosition),this._update()}else if(this._physicalCount>0){let i=this._getReusables(e);e?(this._physicalTop=i.physicalTop,this._virtualStart+=i.indexes.length,this._physicalStart+=i.indexes.length):(this._virtualStart-=i.indexes.length,this._physicalStart-=i.indexes.length),this._update(i.indexes,e?null:i.indexes),this._debounce("_increasePoolIfNeeded",this._increasePoolIfNeeded.bind(this,0),T)}},_getReusables(r){let t,e,i,s=[],n=this._hiddenContentSize*this._ratio,o=this._virtualStart,a=this._virtualEnd,l=this._physicalCount,d=this._physicalTop+this._scrollOffset,c=this._physicalBottom+this._scrollOffset,u=this._scrollPosition,p=this._scrollBottom;for(r?(t=this._physicalStart,e=u-d):(t=this._physicalEnd,e=c-p);i=this._getPhysicalSizeIncrement(t),e-=i,!(s.length>=l||e<=n);)if(r){if(a+s.length+1>=this._virtualCount||d+i>=u-this._scrollOffset)break;s.push(t),d+=i,t=(t+1)%l}else{if(o-s.length<=0||d+this._physicalSize-i<=p)break;s.push(t),d-=i,t=t===0?l-1:t-1}return{indexes:s,physicalTop:d-this._scrollOffset}},_update(r,t){if(!(r&&r.length===0||this._physicalCount===0)){if(this._assignModels(r),this._updateMetrics(r),t)for(;t.length;){let e=t.pop();this._physicalTop-=this._getPhysicalSizeIncrement(e)}this._positionItems(),this._updateScrollerSize()}},_isClientFull(){return this._scrollBottom!==0&&this._physicalBottom-1>=this._scrollBottom&&this._physicalTop<=this._scrollPosition},_increasePoolIfNeeded(r){let e=this._clamp(this._physicalCount+r,gn,this._virtualCount-this._virtualStart)-this._physicalCount,i=Math.round(this._physicalCount*.5);if(!(e<0)){if(e>0){let s=window.performance.now();[].push.apply(this._physicalItems,this._createPool(e));for(let n=0;n<e;n++)this._physicalSizes.push(0);this._physicalCount+=e,this._physicalStart>this._physicalEnd&&this._isIndexRendered(this._focusedVirtualIndex)&&this._getPhysicalIndex(this._focusedVirtualIndex)<this._physicalEnd&&(this._physicalStart+=e),this._update(),this._templateCost=(window.performance.now()-s)/e,i=Math.round(this._physicalCount*.5)}this._virtualEnd>=this._virtualCount-1||i===0||(this._isClientFull()?this._physicalSize<this._optPhysicalSize&&this._debounce("_increasePoolIfNeeded",this._increasePoolIfNeeded.bind(this,this._clamp(Math.round(50/this._templateCost),1,i)),Tt):this._debounce("_increasePoolIfNeeded",this._increasePoolIfNeeded.bind(this,i),T))}},_render(){if(!(!this.isAttached||!this._isVisible))if(this._physicalCount!==0){let r=this._getReusables(!0);this._physicalTop=r.physicalTop,this._virtualStart+=r.indexes.length,this._physicalStart+=r.indexes.length,this._update(r.indexes),this._update(),this._increasePoolIfNeeded(0)}else this._virtualCount>0&&(this.updateViewportBoundaries(),this._increasePoolIfNeeded(gn))},_itemsChanged(r){r.path==="items"&&(this._virtualStart=0,this._physicalTop=0,this._virtualCount=this.items?this.items.length:0,this._physicalIndexForKey={},this._firstVisibleIndexVal=null,this._lastVisibleIndexVal=null,this._physicalItems||(this._physicalItems=[]),this._physicalSizes||(this._physicalSizes=[]),this._physicalStart=0,this._scrollTop>this._scrollOffset&&this._resetScrollPosition(0),this._debounce("_render",this._render,W))},_iterateItems(r,t){let e,i,s,n;if(arguments.length===2&&t){for(n=0;n<t.length;n++)if(e=t[n],i=this._computeVidx(e),(s=r.call(this,e,i))!=null)return s}else{for(e=this._physicalStart,i=this._virtualStart;e<this._physicalCount;e++,i++)if((s=r.call(this,e,i))!=null)return s;for(e=0;e<this._physicalStart;e++,i++)if((s=r.call(this,e,i))!=null)return s}},_computeVidx(r){return r>=this._physicalStart?this._virtualStart+(r-this._physicalStart):this._virtualStart+(this._physicalCount-this._physicalStart)+r},_positionItems(){this._adjustScrollPosition();let r=this._physicalTop;this._iterateItems(t=>{this.translate3d(0,`${r}px`,0,this._physicalItems[t]),r+=this._physicalSizes[t]})},_getPhysicalSizeIncrement(r){return this._physicalSizes[r]},_adjustScrollPosition(){let r=this._virtualStart===0?this._physicalTop:Math.min(this._scrollPosition+this._physicalTop,0);if(r!==0){this._physicalTop-=r;let t=this._scrollPosition;!Ka&&t>0&&this._resetScrollPosition(t-r)}},_resetScrollPosition(r){this.scrollTarget&&r>=0&&(this._scrollTop=r,this._scrollPosition=this._scrollTop)},_updateScrollerSize(r){let t=this._physicalBottom+Math.max(this._virtualCount-this._physicalCount-this._virtualStart,0)*this._physicalAverage;this._estScrollHeight=t,(r||this._scrollHeight===0||this._scrollPosition>=t-this._physicalSize||Math.abs(t-this._scrollHeight)>=this._viewportHeight)&&(this.$.items.style.height=`${t}px`,this._scrollHeight=t)},scrollToIndex(r){if(typeof r!="number"||r<0||r>this.items.length-1||(we(),this._physicalCount===0))return;r=this._clamp(r,0,this._virtualCount-1),(!this._isIndexRendered(r)||r>=this._maxVirtualStart)&&(this._virtualStart=r-1),this._assignModels(),this._updateMetrics(),this._physicalTop=this._virtualStart*this._physicalAverage;let t=this._physicalStart,e=this._virtualStart,i=0,s=this._hiddenContentSize;for(;e<r&&i<=s;)i+=this._getPhysicalSizeIncrement(t),t=(t+1)%this._physicalCount,e+=1;this._updateScrollerSize(!0),this._positionItems(),this._resetScrollPosition(this._physicalTop+this._scrollOffset+i),this._increasePoolIfNeeded(0),this._firstVisibleIndexVal=null,this._lastVisibleIndexVal=null},_resetAverage(){this._physicalAverage=0,this._physicalAverageCount=0},_resizeHandler(){this._debounce("_render",()=>{this._firstVisibleIndexVal=null,this._lastVisibleIndexVal=null,this._isVisible?(this.updateViewportBoundaries(),this.toggleScrollListener(!0),this._resetAverage(),this._render()):this.toggleScrollListener(!1)},W)},_isIndexRendered(r){return r>=this._virtualStart&&r<=this._virtualEnd},_getPhysicalIndex(r){return(this._physicalStart+(r-this._virtualStart))%this._physicalCount},_clamp(r,t,e){return Math.min(e,Math.max(t,r))},_debounce(r,t,e){this._debouncers||(this._debouncers={}),this._debouncers[r]=w.debounce(this._debouncers[r],e,t.bind(this)),It(this._debouncers[r])}};var Ya=1e5,ws=1e3,pt=class{constructor({createElements:t,updateElement:e,scrollTarget:i,scrollContainer:s,reorderElements:n,elementsContainer:o,__disableHeightPlaceholder:a}){this.isAttached=!0,this._vidxOffset=0,this.createElements=t,this.updateElement=e,this.scrollTarget=i,this.scrollContainer=s,this.reorderElements=n,this.elementsContainer=o||s,this.__disableHeightPlaceholder=a??!1,this._maxPages=1.3,this.__placeholderHeight=200,this.__elementHeightQueue=Array(10),this.timeouts={SCROLL_REORDER:500,PREVENT_OVERSCROLL:500,FIX_INVALID_ITEM_POSITIONING:100},this.__resizeObserver=new ResizeObserver(()=>this._resizeHandler()),getComputedStyle(this.scrollTarget).overflow==="visible"&&(this.scrollTarget.style.overflow="auto"),getComputedStyle(this.scrollContainer).position==="static"&&(this.scrollContainer.style.position="relative"),this.__resizeObserver.observe(this.scrollTarget),this.scrollTarget.addEventListener("scroll",()=>this._scrollHandler()),new ResizeObserver(([{contentRect:d}])=>{let c=d.width===0&&d.height===0;!c&&this.__scrollTargetHidden&&this.scrollTarget.scrollTop!==this._scrollPosition&&(this.scrollTarget.scrollTop=this._scrollPosition),this.__scrollTargetHidden=c}).observe(this.scrollTarget),this.scrollTarget.addEventListener("virtualizer-element-focused",d=>this.__onElementFocused(d)),this.elementsContainer.addEventListener("focusin",()=>{this.scrollTarget.dispatchEvent(new CustomEvent("virtualizer-element-focused",{detail:{element:this.__getFocusedElement()}}))}),this.reorderElements&&(this.scrollTarget.addEventListener("mousedown",d=>{d.target===this.scrollTarget&&(this.__mouseDown=!0)}),this.scrollTarget.addEventListener("mouseup",()=>{this.__mouseDown=!1,this.__pendingReorder&&this.__reorderElements()}))}get scrollOffset(){return 0}get adjustedFirstVisibleIndex(){return this.firstVisibleIndex+this._vidxOffset}get adjustedLastVisibleIndex(){return this.lastVisibleIndex+this._vidxOffset}get _maxVirtualIndexOffset(){return this.size-this._virtualCount}__hasPlaceholders(){return this.__getVisibleElements().some(t=>t.__virtualizerPlaceholder)}scrollToIndex(t){if(typeof t!="number"||isNaN(t)||this.size===0||!this.scrollTarget.offsetHeight)return;delete this.__pendingScrollToIndex,this._physicalCount<=3&&this.flush(),t=this._clamp(t,0,this.size-1);let e=this.__getVisibleElements().length,i=Math.floor(t/this.size*this._virtualCount);this._virtualCount-i<e?(i=this._virtualCount-(this.size-t),this._vidxOffset=this._maxVirtualIndexOffset):i<e?t<ws?(i=t,this._vidxOffset=0):(i=ws,this._vidxOffset=t-i):this._vidxOffset=t-i,this.__skipNextVirtualIndexAdjust=!0,super.scrollToIndex(i),this.adjustedFirstVisibleIndex!==t&&this._scrollTop<this._maxScrollTop&&!this.grid&&(this._scrollTop-=this.__getIndexScrollOffset(t)||0),this._scrollHandler(),this.__hasPlaceholders()&&(this.__pendingScrollToIndex=t)}flush(){this.scrollTarget.offsetHeight!==0&&(this._resizeHandler(),we(),this._scrollHandler(),this.__fixInvalidItemPositioningDebouncer&&this.__fixInvalidItemPositioningDebouncer.flush(),this.__scrollReorderDebouncer&&this.__scrollReorderDebouncer.flush(),this.__debouncerWheelAnimationFrame&&this.__debouncerWheelAnimationFrame.flush())}hostConnected(){this.scrollTarget.offsetParent&&this.scrollTarget.scrollTop!==this._scrollPosition&&(this.scrollTarget.scrollTop=this._scrollPosition)}update(t=0,e=this.size-1){let i=[];this.__getVisibleElements().forEach(s=>{s.__virtualIndex>=t&&s.__virtualIndex<=e&&(this.__updateElement(s,s.__virtualIndex,!0),i.push(s))}),this.__afterElementsUpdated(i)}_updateMetrics(t){we();let e=0,i=0,s=this._physicalAverageCount,n=this._physicalAverage;this._iterateItems((o,a)=>{i+=this._physicalSizes[o];let l=this._physicalSizes[o];this._physicalSizes[o]=Math.ceil(this.__getBorderBoxHeight(this._physicalItems[o])),this._physicalSizes[o]!==l&&(this.__resizeObserver.unobserve(this._physicalItems[o]),this.__resizeObserver.observe(this._physicalItems[o],{box:"border-box"})),e+=this._physicalSizes[o],this._physicalAverageCount+=this._physicalSizes[o]?1:0},t),this._physicalSize=this._physicalSize+e-i,this._physicalAverageCount!==s&&(this._physicalAverage=Math.round((n*s+e)/this._physicalAverageCount))}__getBorderBoxHeight(t){let e=getComputedStyle(t),i=parseFloat(e.height)||0;if(e.boxSizing==="border-box")return i;let s=parseFloat(e.paddingBottom)||0,n=parseFloat(e.paddingTop)||0,o=parseFloat(e.borderBottomWidth)||0,a=parseFloat(e.borderTopWidth)||0;return i+s+n+o+a}__updateElement(t,e,i){t.__virtualizerPlaceholder&&(t.style.paddingTop="",t.style.opacity="",t.__virtualizerPlaceholder=!1),!this.__preventElementUpdates&&(t.__lastUpdatedIndex!==e||i)&&(this.updateElement(t,e),t.__lastUpdatedIndex=e)}__afterElementsUpdated(t){this.__disableHeightPlaceholder||t.forEach(e=>{let i=e.offsetHeight;if(i===0)e.style.paddingTop=`${this.__placeholderHeight}px`,e.style.opacity="0",e.__virtualizerPlaceholder=!0,this.__placeholderClearDebouncer=w.debounce(this.__placeholderClearDebouncer,W,()=>this._resizeHandler());else{this.__elementHeightQueue.push(i),this.__elementHeightQueue.shift();let s=this.__elementHeightQueue.filter(n=>n!==void 0);this.__placeholderHeight=Math.round(s.reduce((n,o)=>n+o,0)/s.length)}}),this.__pendingScrollToIndex!==void 0&&!this.__hasPlaceholders()&&this.scrollToIndex(this.__pendingScrollToIndex)}__getIndexScrollOffset(t){let e=this.__getVisibleElements().find(i=>i.__virtualIndex===t);return e?this.scrollTarget.getBoundingClientRect().top-e.getBoundingClientRect().top:void 0}__restoreScrollOffset(t,e){let i=this.__getIndexScrollOffset(t);e!==void 0&&i!==void 0&&(this._scrollTop+=e-i)}get size(){return this.__size}set size(t){if(t===this.size)return;this.__fixInvalidItemPositioningDebouncer&&this.__fixInvalidItemPositioningDebouncer.cancel(),this._debouncers&&this._debouncers._increasePoolIfNeeded&&this._debouncers._increasePoolIfNeeded.cancel();let e=t>0&&this._scrollTop>0,i,s;e&&(i=this.adjustedFirstVisibleIndex,s=this.__getIndexScrollOffset(i)),this.__size=t,this.__preventElementUpdates=e,this._itemsChanged({path:"items"}),we(),e&&(i=Math.min(i,t-1),this.scrollToIndex(i),this.__restoreScrollOffset(i,s)),this.__preventElementUpdates=!1,this._isVisible||this._assignModels(),this.elementsContainer.children.length||requestAnimationFrame(()=>this._resizeHandler()),this._updateScrollerSize(!0),this._resizeHandler(),we(),this._debounce("_update",this._update,T)}get _scrollTop(){return this.scrollTarget.scrollTop}set _scrollTop(t){this.scrollTarget.scrollTop=t}get items(){return{length:Math.min(this.size,Ya)}}get offsetHeight(){return this.scrollTarget.offsetHeight}get $(){return{items:this.scrollContainer}}updateViewportBoundaries(){let t=window.getComputedStyle(this.scrollTarget);this._scrollerPaddingTop=this.scrollTarget===this?0:parseInt(t["padding-top"],10),this._isRTL=t.direction==="rtl",this._viewportWidth=this.elementsContainer.offsetWidth,this._viewportHeight=this.scrollTarget.offsetHeight}setAttribute(){}_createPool(t){let e=this.createElements(t),i=document.createDocumentFragment();return e.forEach(s=>{s.style.position="absolute",i.appendChild(s),this.__resizeObserver.observe(s,{box:"border-box"})}),this.elementsContainer.appendChild(i),e}_assignModels(t){let e=[];this._iterateItems((i,s)=>{let n=this._physicalItems[i];n.hidden=s>=this.size,n.hidden?delete n.__lastUpdatedIndex:(n.__virtualIndex=s+(this._vidxOffset||0),this.__updateElement(n,n.__virtualIndex),e.push(n))},t),this.__afterElementsUpdated(e)}_isClientFull(){return setTimeout(()=>{this.__clientFull=!0}),this.__clientFull||super._isClientFull()}translate3d(t,e,i,s){s.style.transform=`translateY(${e})`}toggleScrollListener(){}__getFocusedElement(t=this.__getVisibleElements()){let e=document.activeElement;for(;e?.shadowRoot?.activeElement;)e=e.shadowRoot.activeElement;for(;e&&!t.includes(e);)e=e.assignedSlot||e.parentNode||e.host;return e}__nextFocusableSiblingMissing(t,e){return e.indexOf(t)===e.length-1&&this.size>t.__virtualIndex+1}__previousFocusableSiblingMissing(t,e){return e.indexOf(t)===0&&t.__virtualIndex>0}__onElementFocused(t){if(!this.reorderElements)return;let e=t.detail.element;if(!e)return;let i=this.__getVisibleElements();(this.__previousFocusableSiblingMissing(e,i)||this.__nextFocusableSiblingMissing(e,i))&&this.flush();let s=this.__getVisibleElements();this.__nextFocusableSiblingMissing(e,s)?(this._scrollTop+=Math.ceil(e.getBoundingClientRect().bottom)-Math.floor(this.scrollTarget.getBoundingClientRect().bottom-1),this.flush()):this.__previousFocusableSiblingMissing(e,s)&&(this._scrollTop-=Math.ceil(this.scrollTarget.getBoundingClientRect().top+1)-Math.floor(e.getBoundingClientRect().top),this.flush())}_scrollHandler(){if(this.scrollTarget.offsetHeight===0)return;this._adjustVirtualIndexOffset(this._scrollTop-this._scrollPosition);let t=this._scrollTop-this._scrollPosition;if(super._scrollHandler(),this._physicalCount!==0){let e=t>=0,i=this._getReusables(!e);i.indexes.length&&(this._physicalTop=i.physicalTop,e?(this._virtualStart-=i.indexes.length,this._physicalStart-=i.indexes.length):(this._virtualStart+=i.indexes.length,this._physicalStart+=i.indexes.length),this._resizeHandler())}t&&(this.__fixInvalidItemPositioningDebouncer=w.debounce(this.__fixInvalidItemPositioningDebouncer,O.after(this.timeouts.FIX_INVALID_ITEM_POSITIONING),()=>this.__fixInvalidItemPositioning()),this.__overscrollDebouncer?.isActive()||(this.scrollTarget.style.overscrollBehavior="none"),this.__overscrollDebouncer=w.debounce(this.__overscrollDebouncer,O.after(this.timeouts.PREVENT_OVERSCROLL),()=>{this.scrollTarget.style.overscrollBehavior=null})),this.reorderElements&&(this.__scrollReorderDebouncer=w.debounce(this.__scrollReorderDebouncer,O.after(this.timeouts.SCROLL_REORDER),()=>this.__reorderElements())),this._scrollPosition===0&&this.firstVisibleIndex!==0&&Math.abs(t)>0&&this.scrollToIndex(0)}_resizeHandler(){super._resizeHandler();let t=this.adjustedLastVisibleIndex===this.size-1,e=this._physicalTop-this._scrollPosition;if(t&&e>0){let i=Math.ceil(e/this._physicalAverage);this._virtualStart=Math.max(0,this._virtualStart-i),this._physicalStart=Math.max(0,this._physicalStart-i),super.scrollToIndex(this._virtualCount-1),this.scrollTarget.scrollTop=this.scrollTarget.scrollHeight-this.scrollTarget.clientHeight}}__fixInvalidItemPositioning(){if(!this.scrollTarget.isConnected)return;let t=this._physicalTop>this._scrollTop,e=this._physicalBottom<this._scrollBottom,i=this.adjustedFirstVisibleIndex===0,s=this.adjustedLastVisibleIndex===this.size-1;if(t&&!i||e&&!s){let n=e,o=this._ratio;this._ratio=0,this._scrollPosition=this._scrollTop+(n?-1:1),this._scrollHandler(),this._ratio=o}}_increasePoolIfNeeded(t){if(this._physicalCount>2&&this._physicalAverage>0&&t>0){let i=Math.ceil(this._optPhysicalSize/this._physicalAverage)-this._physicalCount;super._increasePoolIfNeeded(Math.max(t,Math.min(100,i)))}else super._increasePoolIfNeeded(t)}get _optPhysicalSize(){let t=super._optPhysicalSize;return t<=0||this.__hasPlaceholders()?t:t+this.__getItemHeightBuffer()}__getItemHeightBuffer(){if(this._physicalCount===0)return 0;let t=Math.ceil(this._viewportHeight*(this._maxPages-1)/2),e=Math.max(...this._physicalSizes);return e>Math.min(...this._physicalSizes)?Math.max(0,e-t):0}__getVisibleElements(){return Array.from(this.elementsContainer.children).filter(t=>!t.hidden)}__reorderElements(){if(this.__mouseDown){this.__pendingReorder=!0;return}this.__pendingReorder=!1;let t=this._virtualStart+(this._vidxOffset||0),e=this.__getVisibleElements(),i=this.__getFocusedElement(e)||e[0];if(!i)return;let s=i.__virtualIndex-t,n=e.indexOf(i)-s;if(n>0)for(let o=0;o<n;o++)this.elementsContainer.appendChild(e[o]);else if(n<0)for(let o=e.length+n;o<e.length;o++)this.elementsContainer.insertBefore(e[o],e[0]);if(qe){let{transform:o}=this.scrollTarget.style;this.scrollTarget.style.transform="translateZ(0)",setTimeout(()=>{this.scrollTarget.style.transform=o})}}_adjustVirtualIndexOffset(t){let e=this._maxVirtualIndexOffset;if(this._virtualCount>=this.size)this._vidxOffset=0;else if(this.__skipNextVirtualIndexAdjust)this.__skipNextVirtualIndexAdjust=!1;else if(Math.abs(t)>1e4){let i=this._scrollTop/(this.scrollTarget.scrollHeight-this.scrollTarget.clientHeight);this._vidxOffset=Math.round(i*e)}else{let i=this._vidxOffset,s=ws,n=100,o,a,l=()=>{o=this.adjustedFirstVisibleIndex,a=this.__getIndexScrollOffset(o)};this._scrollTop===0?i!==0&&(l(),this._vidxOffset=0,super.scrollToIndex(0)):this.firstVisibleIndex<s&&this._vidxOffset>0&&(l(),this._vidxOffset-=Math.min(this._vidxOffset,n),super.scrollToIndex(this.firstVisibleIndex+(i-this._vidxOffset))),this._scrollTop>=this._maxScrollTop&&this._maxScrollTop>0?i!==e&&(l(),this._vidxOffset=e,super.scrollToIndex(this._virtualCount-1)):this.firstVisibleIndex>this._virtualCount-s&&this._vidxOffset<e&&(l(),this._vidxOffset+=Math.min(e-this._vidxOffset,n),super.scrollToIndex(this.firstVisibleIndex-(this._vidxOffset-i))),o!==void 0&&this.__restoreScrollOffset(o,a)}}};Object.setPrototypeOf(pt.prototype,vn);var ai=class{constructor(t){this.__adapter=new pt(t)}get firstVisibleIndex(){return this.__adapter.adjustedFirstVisibleIndex}get lastVisibleIndex(){return this.__adapter.adjustedLastVisibleIndex}get size(){return this.__adapter.size}set size(t){this.__adapter.size=t}scrollToIndex(t){this.__adapter.scrollToIndex(t)}update(t=0,e=this.size-1){this.__adapter.update(t,e)}flush(){this.__adapter.flush()}hostConnected(){this.__adapter.hostConnected()}};var bn=r=>class extends r{static get properties(){return{accessibleName:{type:String}}}static get observers(){return["__a11yUpdateGridSize(size, _columnTree, __emptyState)"]}__a11yGetHeaderRowCount(e){return e.filter(i=>i.some(s=>s.headerRenderer||s.path&&s.header!==null||s.header)).length}__a11yGetFooterRowCount(e){return e.filter(i=>i.some(s=>s.footerRenderer)).length}__a11yUpdateGridSize(e,i,s){if(e===void 0||i===void 0)return;let n=this.__a11yGetHeaderRowCount(i),o=this.__a11yGetFooterRowCount(i),l=(s?1:e)+n+o;this.$.table.setAttribute("aria-rowcount",l);let d=i[i.length-1],c=s?1:l&&d?.length||0;this.$.table.setAttribute("aria-colcount",c),this.__a11yUpdateHeaderRows(),this.__a11yUpdateFooterRows()}__a11yUpdateHeaderRows(){z(this.$.header,(e,i)=>{e.setAttribute("aria-rowindex",i+1)})}__a11yUpdateFooterRows(){z(this.$.footer,(e,i)=>{e.setAttribute("aria-rowindex",this.__a11yGetHeaderRowCount(this._columnTree)+this.size+i+1)})}__a11yUpdateRowRowindex(e){e.setAttribute("aria-rowindex",e.index+this.__a11yGetHeaderRowCount(this._columnTree)+1)}__a11yUpdateRowSelected(e,i){e.setAttribute("aria-selected",!!i),oe(e,s=>{s.setAttribute("aria-selected",!!i)})}__a11yUpdateRowExpanded(e){let i=un(e);this.__isRowExpandable(e)?(e.setAttribute("aria-expanded","false"),i&&i.setAttribute("aria-expanded","false")):this.__isRowCollapsible(e)?(e.setAttribute("aria-expanded","true"),i&&i.setAttribute("aria-expanded","true")):(e.removeAttribute("aria-expanded"),i&&i.removeAttribute("aria-expanded"))}__a11yUpdateRowLevel(e,i){i>0||this.__isRowCollapsible(e)||this.__isRowExpandable(e)?e.setAttribute("aria-level",i+1):e.removeAttribute("aria-level")}__a11ySetRowDetailsCell(e,i){oe(e,s=>{s!==i&&s.setAttribute("aria-controls",i.id)})}__a11yUpdateCellColspan(e,i){e.setAttribute("aria-colspan",Number(i))}__a11yUpdateSorters(){Array.from(this.querySelectorAll("vaadin-grid-sorter")).forEach(e=>{let i=e.parentNode;for(;i&&i.localName!=="vaadin-grid-cell-content";)i=i.parentNode;i?.assignedSlot&&i.assignedSlot.parentNode.setAttribute("aria-sort",{asc:"ascending",desc:"descending"}[String(e.direction)]||"none")})}};var xs=r=>r.offsetParent&&!r.part.contains("body-cell")&&os(r)&&getComputedStyle(r).visibility!=="hidden",yn=r=>class extends r{static get properties(){return{activeItem:{type:Object,notify:!0,value:null,sync:!0}}}ready(){super.ready(),this.$.scroller.addEventListener("click",this._onClick.bind(this)),this.addEventListener("cell-activate",this._activateItem.bind(this)),this.addEventListener("row-activate",this._activateItem.bind(this))}_activateItem(e){let i=e.detail.model,s=i?i.item:null;s&&(this.activeItem=this._itemsEqual(this.activeItem,s)?null:s)}_shouldPreventCellActivationOnClick(e){let{cell:i}=this._getGridEventLocation(e);return e.defaultPrevented||e.skipCellActivate||!i||i.part.contains("details-cell")||i===this.$.emptystatecell||i._content.contains(this.getRootNode().activeElement)||this._isFocusable(e.target)||e.target instanceof HTMLLabelElement}_onClick(e){if(this._shouldPreventCellActivationOnClick(e))return;let{cell:i}=this._getGridEventLocation(e);i&&this.dispatchEvent(new CustomEvent("cell-activate",{detail:{model:this.__getRowModel(i.parentElement)}}))}_isFocusable(e){return xs(e)}};function Ke(r,t){return r.split(".").reduce((e,i)=>e[i],t)}function wn(r,t,e){if(e.length===0)return!1;let i=!0;return r.forEach(({path:s})=>{if(!s||s.indexOf(".")===-1)return;let n=s.replace(/\.[^.]*$/u,"");Ke(n,e[0])===void 0&&(console.warn(`Path "${s}" used for ${t} does not exist in all of the items, ${t} is disabled.`),i=!1)}),i}function li(r){return[void 0,null].indexOf(r)>=0?"":isNaN(r)?r.toString():r}function xn(r,t){return r=li(r),t=li(t),r<t?-1:r>t?1:0}function Ja(r,t){return r.sort((e,i)=>t.map(s=>s.direction==="asc"?xn(Ke(s.path,e),Ke(s.path,i)):s.direction==="desc"?xn(Ke(s.path,i),Ke(s.path,e)):0).reduce((s,n)=>s!==0?s:n,0))}function Xa(r,t){return r.filter(e=>t.every(i=>{let s=li(Ke(i.path,e)),n=li(i.value).toString().toLowerCase();return s.toString().toLowerCase().includes(n)}))}var Cn=r=>(t,e)=>{let i=r?[...r]:[];t.filters&&wn(t.filters,"filtering",i)&&(i=Xa(i,t.filters)),Array.isArray(t.sortOrders)&&t.sortOrders.length&&wn(t.sortOrders,"sorting",i)&&(i=Ja(i,t.sortOrders));let s=Math.min(i.length,t.pageSize),n=t.page*s,o=n+s,a=i.slice(n,o);e(a,i.length)};var Sn=r=>class extends r{static get properties(){return{items:{type:Array,sync:!0}}}static get observers(){return["__dataProviderOrItemsChanged(dataProvider, items, isAttached, items.*)"]}__setArrayDataProvider(e){let i=Cn(this.items,{});i.__items=e,this._arrayDataProvider=i,this.size=e.length,this.dataProvider=i}_onDataProviderPageReceived(){super._onDataProviderPageReceived(),this._arrayDataProvider&&(this.size=this._flatSize)}__dataProviderOrItemsChanged(e,i,s){s&&(this._arrayDataProvider?e!==this._arrayDataProvider?(this._arrayDataProvider=void 0,this.items=void 0):i?this._arrayDataProvider.__items===i?this.clearCache():this.__setArrayDataProvider(i):(this._arrayDataProvider=void 0,this.dataProvider=void 0,this.size=0,this.clearCache()):i&&this.__setArrayDataProvider(i))}};var En=r=>class extends r{static get properties(){return{__pendingRecalculateColumnWidths:{type:Boolean,value:!0}}}static get observers(){return["__dataProviderChangedAutoWidth(dataProvider)","__columnTreeChangedAutoWidth(_columnTree)","__flatSizeChangedAutoWidth(_flatSize)"]}updated(t){super.updated(t),t.has("__hostVisible")&&!t.get("__hostVisible")&&this.__tryToRecalculateColumnWidthsIfPending()}__dataProviderChangedAutoWidth(t){this.__hasHadRenderedRowsForColumnWidthCalculation||this.recalculateColumnWidths()}__columnTreeChangedAutoWidth(t){queueMicrotask(()=>this.recalculateColumnWidths())}__flatSizeChangedAutoWidth(t){requestAnimationFrame(()=>{t&&!this.__hasHadRenderedRowsForColumnWidthCalculation?this.recalculateColumnWidths():this.__tryToRecalculateColumnWidthsIfPending()})}_onDataProviderPageLoaded(){super._onDataProviderPageLoaded(),this.__tryToRecalculateColumnWidthsIfPending()}_updateFrozenColumn(){super._updateFrozenColumn(),this.__tryToRecalculateColumnWidthsIfPending()}__getIntrinsicWidth(t){return this.__intrinsicWidthCache.has(t)||this.__calculateAndCacheIntrinsicWidths([t]),this.__intrinsicWidthCache.get(t)}__getDistributedWidth(t,e){if(t==null||t===this)return 0;let i=Math.max(this.__getIntrinsicWidth(t),this.__getDistributedWidth(this.__getParentColumnGroup(t),t));if(!e)return i;let s=t,n=i,o=s._visibleChildColumns.map(c=>this.__getIntrinsicWidth(c)).reduce((c,u)=>c+u,0),a=Math.max(0,n-o),d=this.__getIntrinsicWidth(e)/o*a;return this.__getIntrinsicWidth(e)+d}_recalculateColumnWidths(){this.__virtualizer.flush(),[...this.$.header.children,...this.$.footer.children].forEach(n=>{n.__debounceUpdateHeaderFooterRowVisibility&&n.__debounceUpdateHeaderFooterRowVisibility.flush()}),this.__hasHadRenderedRowsForColumnWidthCalculation||=this._getRenderedRows().length>0,this.__intrinsicWidthCache=new Map;let t=this._firstVisibleIndex,e=this._lastVisibleIndex;this.__viewportRowsCache=this._getRenderedRows().filter(n=>n.index>=t&&n.index<=e);let i=this.__getAutoWidthColumns(),s=new Set;for(let n of i){let o=this.__getParentColumnGroup(n);for(;o&&!s.has(o);)s.add(o),o=this.__getParentColumnGroup(o)}this.__calculateAndCacheIntrinsicWidths([...i,...s]),i.forEach(n=>{n.width=`${this.__getDistributedWidth(n)}px`}),this.__intrinsicWidthCache.clear()}__getParentColumnGroup(t){let e=(t.assignedSlot||t).parentElement;return e&&e!==this?e:null}__setVisibleCellContentAutoWidth(t,e){t._allCells.filter(i=>this.$.items.contains(i)?this.__viewportRowsCache.includes(i.parentElement):!0).forEach(i=>{i.__measuringAutoWidth=e,i.__measuringAutoWidth?(i.__originalWidth=i.style.width,i.style.width="auto",i.style.position="absolute"):(i.style.width=i.__originalWidth,delete i.__originalWidth,i.style.position="")}),e?this.$.scroller.setAttribute("measuring-auto-width",""):this.$.scroller.removeAttribute("measuring-auto-width")}__getAutoWidthCellsMaxWidth(t){return t._allCells.reduce((e,i)=>i.__measuringAutoWidth?Math.max(e,i.offsetWidth+1):e,0)}__calculateAndCacheIntrinsicWidths(t){t.forEach(e=>this.__setVisibleCellContentAutoWidth(e,!0)),t.forEach(e=>{let i=this.__getAutoWidthCellsMaxWidth(e);this.__intrinsicWidthCache.set(e,i)}),t.forEach(e=>this.__setVisibleCellContentAutoWidth(e,!1))}recalculateColumnWidths(){if(!this.__isReadyForColumnWidthCalculation()){this.__pendingRecalculateColumnWidths=!0;return}this._recalculateColumnWidths()}__tryToRecalculateColumnWidthsIfPending(){this.__pendingRecalculateColumnWidths&&(this.__pendingRecalculateColumnWidths=!1,this.recalculateColumnWidths())}__getAutoWidthColumns(){return this._getColumns().filter(t=>!t.hidden&&t.autoWidth)}__isReadyForColumnWidthCalculation(){if(!this._columnTree)return!1;let t=this.__getAutoWidthColumns().filter(o=>!customElements.get(o.localName));if(t.length)return Promise.all(t.map(o=>customElements.whenDefined(o.localName))).then(()=>{this.__tryToRecalculateColumnWidthsIfPending()}),!1;let e=[...this.$.items.children].some(o=>o.index===void 0),i=this._debouncerHiddenChanged&&this._debouncerHiddenChanged.isActive(),s=this.__debounceUpdateFrozenColumn&&this.__debounceUpdateFrozenColumn.isActive(),n=this.clientHeight>0;return!this._dataProviderController.isLoading()&&!e&&!re(this)&&!i&&!s&&n}};var kn=r=>class extends r{static get properties(){return{columnReorderingAllowed:{type:Boolean,value:!1},_orderBaseScope:{type:Number,value:1e7}}}static get observers(){return["_updateOrders(_columnTree)"]}ready(){super.ready(),Ee(this,"track",this._onTrackEvent),this._reorderGhost=this.shadowRoot.querySelector('[part="reorder-ghost"]'),this.addEventListener("touchstart",this._onTouchStart.bind(this)),this.addEventListener("touchmove",this._onTouchMove.bind(this)),this.addEventListener("touchend",this._onTouchEnd.bind(this)),this.addEventListener("contextmenu",this._onContextMenu.bind(this))}_onContextMenu(e){this.hasAttribute("reordering")&&(e.preventDefault(),We||this._onTrackEnd())}_cancelReorderForMultiTouch(e){return e.touches.length>1?(clearTimeout(this._startTouchReorderTimeout),this._draggedColumn&&this._onTrackEnd(),!0):!1}_onTouchStart(e){this._cancelReorderForMultiTouch(e)||(this._startTouchReorderTimeout=setTimeout(()=>{this._onTrackStart({detail:{x:e.touches[0].clientX,y:e.touches[0].clientY}})},100))}_onTouchMove(e){this._cancelReorderForMultiTouch(e)||(this._draggedColumn&&e.preventDefault(),clearTimeout(this._startTouchReorderTimeout))}_onTouchEnd(){clearTimeout(this._startTouchReorderTimeout),this._onTrackEnd()}_onTrackEvent(e){if(e.detail.state==="start"){let i=e.composedPath(),s=i[i.indexOf(this.$.header)-2];if(!s||!s._content||s._content.contains(this.getRootNode().activeElement)||this.$.scroller.hasAttribute("column-resizing"))return;this._touchDevice||this._onTrackStart(e)}else e.detail.state==="track"?this._onTrack(e):e.detail.state==="end"&&this._onTrackEnd(e)}_onTrackStart(e){if(!this.columnReorderingAllowed)return;let i=e.composedPath?.();if(i?.slice(0,Math.max(0,i.indexOf(this))).some(n=>n.draggable))return;let s=this._cellFromPoint(e.detail.x,e.detail.y);if(!(!s||!s.part.contains("header-cell"))){for(this.toggleAttribute("reordering",!0),this._draggedColumn=s._column;this._draggedColumn.parentElement.childElementCount===1;)this._draggedColumn=this._draggedColumn.parentElement;this._setSiblingsReorderStatus(this._draggedColumn,"allowed"),this._draggedColumn._reorderStatus="dragging",this._updateGhost(s),this._reorderGhost.style.visibility="visible",this._updateGhostPosition(e.detail.x,this._touchDevice?e.detail.y-50:e.detail.y),this._autoScroller()}}_onTrack(e){if(!this._draggedColumn)return;let i=this._cellFromPoint(e.detail.x,e.detail.y);if(!i)return;let s=this._getTargetColumn(i,this._draggedColumn);if(this._isSwapAllowed(this._draggedColumn,s)&&this._isSwappableByPosition(s,e.detail.x)){let n=this._columnTree.findIndex(c=>c.includes(s)),o=this._getColumnsInOrder(n),a=o.indexOf(this._draggedColumn),l=o.indexOf(s),d=a<l?1:-1;for(let c=a;c!==l;c+=d)this._swapColumnOrders(this._draggedColumn,o[c+d])}this._updateGhostPosition(e.detail.x,this._touchDevice?e.detail.y-50:e.detail.y),this._lastDragClientX=e.detail.x}_onTrackEnd(){this._draggedColumn&&(this.toggleAttribute("reordering",!1),this._draggedColumn._reorderStatus="",this._setSiblingsReorderStatus(this._draggedColumn,""),this._draggedColumn=null,this._lastDragClientX=null,this._reorderGhost.style.visibility="hidden",this.dispatchEvent(new CustomEvent("column-reorder",{detail:{columns:this._getColumnsInOrder()}})))}_getColumnsInOrder(e=this._columnTree.length-1){return this._columnTree[e].filter(i=>!i.hidden).sort((i,s)=>i._order-s._order)}_cellFromPoint(e=0,i=0){this._draggedColumn||this.$.scroller.toggleAttribute("no-content-pointer-events",!0);let s=this.shadowRoot.elementFromPoint(e,i);return this.$.scroller.toggleAttribute("no-content-pointer-events",!1),this._getCellFromElement(s)}_getCellFromElement(e){if(e){if(e._column)return e;let{parentElement:i}=e;if(i?._focusButton===e)return i}return null}_updateGhostPosition(e,i){let s=this._reorderGhost.getBoundingClientRect(),n=e-s.width/2,o=i-s.height/2,a=parseInt(this._reorderGhost._left||0),l=parseInt(this._reorderGhost._top||0);this._reorderGhost._left=a-(s.left-n),this._reorderGhost._top=l-(s.top-o),this._reorderGhost.style.transform=`translate(${this._reorderGhost._left}px, ${this._reorderGhost._top}px)`}_updateGhost(e){let i=this._reorderGhost;i.textContent=e._content.innerText;let s=window.getComputedStyle(e);return["boxSizing","display","width","height","background","alignItems","padding","border","flex-direction","overflow"].forEach(n=>{i.style[n]=s[n]}),i}_updateOrders(e){e!==void 0&&(e[0].forEach(i=>{i._order=0}),hn(e[0],this._orderBaseScope,0))}_resetColumnOrder(){this._columnTree===void 0||this._columnTree.every(i=>i.every((s,n)=>n===0||s._order>=i[n-1]._order))||(this._columnTree=this._getColumnTree())}_setSiblingsReorderStatus(e,i){z(e.parentNode,s=>{/column/u.test(s.localName)&&this._isSwapAllowed(s,e)&&(s._reorderStatus=i)})}_autoScroller(){if(this._lastDragClientX){let e=this._lastDragClientX-this.getBoundingClientRect().right+50,i=this.getBoundingClientRect().left-this._lastDragClientX+50;e>0?this.$.table.scrollLeft+=e/10:i>0&&(this.$.table.scrollLeft-=i/10)}this._draggedColumn&&setTimeout(()=>this._autoScroller(),10)}_isSwapAllowed(e,i){if(e&&i){let s=e!==i,n=e.parentElement===i.parentElement,o=e.frozen&&i.frozen||e.frozenToEnd&&i.frozenToEnd||!e.frozen&&!e.frozenToEnd&&!i.frozen&&!i.frozenToEnd;return s&&n&&o}}_isSwappableByPosition(e,i){let s=Array.from(this.$.header.querySelectorAll('tr:not([hidden]) [part~="cell"]')).find(a=>e.contains(a._column)),n=this.$.header.querySelector("tr:not([hidden]) [reorder-status=dragging]").getBoundingClientRect(),o=s.getBoundingClientRect();return o.left>n.left?i>o.right-n.width:i<o.left+n.width}_swapColumnOrders(e,i){[e._order,i._order]=[i._order,e._order];let[s,n]=e._order<i._order?[e,i]:[i,e];[...this.$.header.children,...this.$.footer.children,...this.$.items.children,this.$.sizer].forEach(o=>{let a=V(o),l=a.filter(c=>s.contains(c._column)),d=a.find(c=>n.contains(c._column));l.forEach(c=>d.before(c)),o.__cells&&(o.__cells=o.__cells.toSorted((c,u)=>c._column._order-u._column._order))}),this._debounceUpdateFrozenColumn(),this._updateFirstAndLastColumn()}_getTargetColumn(e,i){if(e&&i){let s=e._column;for(;s.parentElement!==i.parentElement&&s!==this;)s=s.parentElement;return s.parentElement===i.parentElement?s:e._column}}};var An=r=>class extends r{ready(){super.ready();let e=this.$.scroller;Ee(e,"track",this._onHeaderTrack.bind(this)),e.addEventListener("touchstart",i=>{i.touches.length>1&&e.removeAttribute("column-resizing")}),e.addEventListener("touchmove",i=>{if(i.touches.length>1){e.removeAttribute("column-resizing");return}e.hasAttribute("column-resizing")&&i.preventDefault()}),e.addEventListener("contextmenu",i=>i.target.part.contains("resize-handle")&&i.preventDefault()),e.addEventListener("mousedown",i=>i.target.part.contains("resize-handle")&&i.preventDefault())}_onHeaderTrack(e){let i=e.target;if(i.part.contains("resize-handle")){if(e.detail.state!=="start"&&!this.$.scroller.hasAttribute("column-resizing"))return;let n=i.parentElement._column;for(this.$.scroller.toggleAttribute("column-resizing",!0);n.localName==="vaadin-grid-column-group";)n=n._childColumns.slice(0).sort((u,p)=>u._order-p._order).filter(u=>!u.hidden).pop();let o=this.__isRTL,a=e.detail.x,l=Array.from(this.$.header.querySelectorAll('[part~="row"]:last-child [part~="cell"]')),d=l.find(u=>u._column===n);if(d.offsetWidth){let u=getComputedStyle(d._content),p=10+parseInt(u.paddingLeft)+parseInt(u.paddingRight)+parseInt(u.borderLeftWidth)+parseInt(u.borderRightWidth)+parseInt(u.marginLeft)+parseInt(u.marginRight),g,E=d.offsetWidth,y=d.getBoundingClientRect();d.hasAttribute("frozen-to-end")?g=E+(o?a-y.right:y.left-a):g=E+(o?y.left-a:a-y.right),n.width=`${Math.max(p,g)}px`,n.flexGrow=0}l.slice(0,l.indexOf(d)).forEach(u=>{u._column.width=`${u.offsetWidth}px`,u._column.flexGrow=0});let c=this._frozenToEndCells[0];if(c&&this.$.table.scrollWidth>this.$.table.offsetWidth){let u=c.getBoundingClientRect(),p=a-(o?u.right:u.left);(o&&p<=0||!o&&p>=0)&&(this.$.table.scrollLeft+=p)}e.detail.state==="end"&&(this.$.scroller.toggleAttribute("column-resizing",!1),this.dispatchEvent(new CustomEvent("column-resize",{detail:{resizedColumn:n}}))),this._resizeHandler()}}};var di=class r{context;items=[];pendingRequests={};#t={};#s;#e=0;#i=0;constructor(t,e,i,s,n){this.context=t,this.pageSize=e,this.size=i,this.parentCache=s,this.parentCacheIndex=n,this.#i=i||0}get parentItem(){return this.parentCache&&this.parentCache.items[this.parentCacheIndex]}get subCaches(){return Object.values(this.#t)}get isLoading(){return Object.keys(this.pendingRequests).length>0?!0:this.subCaches.some(t=>t.isLoading)}get flatSize(){return this.#i}get pageSize(){return this.#s}set pageSize(t){this.#s=t,this.pendingRequests={},this.subCaches.forEach(e=>{e.pageSize=t})}get size(){return this.#e}set size(t){if(this.#e!==t){if(this.#e=t,this.context.placeholder!==void 0){this.items.length=t||0;for(let i=0;i<t;i++)this.items[i]||=this.context.placeholder}this.items.length>t&&(this.items.length=t||0),Object.keys(this.pendingRequests).forEach(i=>{parseInt(i)*this.pageSize>=this.size&&delete this.pendingRequests[i]})}}recalculateFlatSize(){this.#i=!this.parentItem||this.context.isExpanded(this.parentItem)?this.size+this.subCaches.reduce((t,e)=>(e.recalculateFlatSize(),t+e.flatSize),0):0}setPage(t,e){let i=t*this.pageSize;e.forEach((s,n)=>{let o=i+n;(this.size===void 0||o<this.size)&&(this.items[o]=s)})}getSubCache(t){return this.#t[t]}removeSubCache(t){delete this.#t[t]}removeSubCaches(){this.#t={}}createSubCache(t){let e=new r(this.context,this.pageSize,0,this,t);return this.#t[t]=e,e}getFlatIndex(t){let e=Math.max(0,Math.min(this.size-1,t));return this.subCaches.reduce((i,s)=>{let n=s.parentCacheIndex;return e>n?i+s.flatSize:i},e)}};function Cs(r,t,e=0){let i=t;for(let s of r.subCaches){let n=s.parentCacheIndex;if(i<=n)break;if(i<=n+s.flatSize)return Cs(s,i-n-1,e+1);i-=s.flatSize}return{cache:r,item:r.items[i],index:i,page:Math.floor(i/r.pageSize),level:e}}function Ss({getItemId:r},t,e,i=0,s=0){for(let n=0;n<t.items.length;n++){let o=t.items[n];if(o&&r(o)===r(e))return{cache:t,level:i,item:o,index:n,page:Math.floor(n/t.pageSize),subCache:t.getSubCache(n),flatIndex:s+t.getFlatIndex(n)}}for(let n of t.subCaches){let o=s+t.getFlatIndex(n.parentCacheIndex),a=Ss({getItemId:r},n,e,i+1,o+1);if(a)return a}}function Es(r,[t,...e],i=0){t===1/0&&(t=r.size-1);let s=r.getFlatIndex(t),n=r.getSubCache(t);return n?.flatSize>0&&e.length?Es(n,e,i+s+1):i+s}var ci=class extends EventTarget{host;dataProvider;dataProviderParams;isExpanded;getItemId;rootCache;placeholder;isPlaceholder;constructor(t,{size:e,pageSize:i,isExpanded:s,getItemId:n,isPlaceholder:o,placeholder:a,dataProvider:l,dataProviderParams:d}){super(),this.host=t,this.getItemId=n,this.isExpanded=s,this.placeholder=a,this.isPlaceholder=o,this.dataProvider=l,this.dataProviderParams=d,this.rootCache=this.#s(i,e)}get flatSize(){return this.rootCache.flatSize}get pageSize(){return this.rootCache.pageSize}get#t(){return{isExpanded:this.isExpanded,placeholder:this.placeholder}}isLoading(){return this.rootCache.isLoading}setPageSize(t){this.rootCache.pageSize=t}setDataProvider(t){this.dataProvider=t}recalculateFlatSize(){this.rootCache.recalculateFlatSize()}clearCache(){this.rootCache=this.#s(this.rootCache.pageSize,this.rootCache.size)}getFlatIndexContext(t){return Cs(this.rootCache,t)}getItemContext(t){return Ss({getItemId:this.getItemId},this.rootCache,t)}getFlatIndexByPath(t){return Es(this.rootCache,t)}ensureFlatIndexLoaded(t){let{cache:e,page:i,item:s}=this.getFlatIndexContext(t);this.#i(s)||this.#e(e,i)}ensureFlatIndexHierarchy(t){let{cache:e,item:i,index:s}=this.getFlatIndexContext(t);if(this.#i(i)&&this.isExpanded(i)&&!e.getSubCache(s)){let n=e.createSubCache(s);this.#e(n,0)}}loadFirstPage(){this.#e(this.rootCache,0)}_shouldLoadCachePage(t,e){return!0}#s(t,e){return new di(this.#t,t,e)}#e(t,e){if(!this.dataProvider||t.pendingRequests[e]||!this._shouldLoadCachePage(t,e))return;let i={page:e,pageSize:t.pageSize,parentItem:t.parentItem};this.dataProviderParams&&(i={...i,...this.dataProviderParams()});let s=(n,o)=>{t.pendingRequests[e]===s&&(o!==void 0?t.size=o:i.parentItem&&(t.size=n.length),t.setPage(e,n),this.recalculateFlatSize(),this.dispatchEvent(new CustomEvent("page-received")),delete t.pendingRequests[e],this.dispatchEvent(new CustomEvent("page-loaded")))};t.pendingRequests[e]=s,this.dispatchEvent(new CustomEvent("page-requested")),this.dataProvider(i,s)}#i(t){return this.isPlaceholder?!this.isPlaceholder(t):this.placeholder?t!==this.placeholder:!!t}};var $n=r=>class extends r{static get properties(){return{size:{type:Number,notify:!0,sync:!0},_flatSize:{type:Number,sync:!0},pageSize:{type:Number,value:50,observer:"_pageSizeChanged",sync:!0},dataProvider:{type:Object,notify:!0,observer:"_dataProviderChanged",sync:!0},loading:{type:Boolean,notify:!0,readOnly:!0,reflectToAttribute:!0},_hasData:{type:Boolean,value:!1,sync:!0},itemHasChildrenPath:{type:String,value:"children",observer:"__itemHasChildrenPathChanged",sync:!0},itemIdPath:{type:String,value:null,sync:!0},expandedItems:{type:Object,notify:!0,value:()=>[],sync:!0},__expandedKeys:{type:Object,computed:"__computeExpandedKeys(itemIdPath, expandedItems)"}}}static get observers(){return["_sizeChanged(size)","_expandedItemsChanged(expandedItems)"]}constructor(){super(),this._dataProviderController=new ci(this,{size:this.size||0,pageSize:this.pageSize,getItemId:this.getItemId.bind(this),isExpanded:this._isExpanded.bind(this),dataProvider:this.dataProvider?this.dataProvider.bind(this):null,dataProviderParams:()=>({sortOrders:this._mapSorters(),filters:this._mapFilters()})}),this._dataProviderController.addEventListener("page-requested",this._onDataProviderPageRequested.bind(this)),this._dataProviderController.addEventListener("page-received",this._onDataProviderPageReceived.bind(this)),this._dataProviderController.addEventListener("page-loaded",this._onDataProviderPageLoaded.bind(this))}_sizeChanged(e){this._dataProviderController.rootCache.size=e,this._dataProviderController.recalculateFlatSize(),this._flatSize=this._dataProviderController.flatSize}__itemHasChildrenPathChanged(e,i){!i&&e==="children"||this.requestContentUpdate()}__getRowLevel(e){let{level:i}=this._dataProviderController.getFlatIndexContext(e.index);return i}__getRowItem(e){let{item:i}=this._dataProviderController.getFlatIndexContext(e.index);return i}__ensureRowItem(e){this._dataProviderController.ensureFlatIndexLoaded(e.index)}__ensureRowHierarchy(e){this._dataProviderController.ensureFlatIndexHierarchy(e.index)}getItemId(e){return this.itemIdPath?xe(this.itemIdPath,e):e}_isExpanded(e){return this.__expandedKeys&&this.__expandedKeys.has(this.getItemId(e))}_hasChildren(e){return this.itemHasChildrenPath&&e&&!!xe(this.itemHasChildrenPath,e)}_expandedItemsChanged(){this._dataProviderController.recalculateFlatSize(),this._flatSize=this._dataProviderController.flatSize,this.__updateVisibleRows()}__computeExpandedKeys(e,i){let s=i||[],n=new Set;return s.forEach(o=>{n.add(this.getItemId(o))}),n}expandItem(e){this._isExpanded(e)||(this.expandedItems=[...this.expandedItems,e])}collapseItem(e){this._isExpanded(e)&&(this.expandedItems=this.expandedItems.filter(i=>!this._itemsEqual(i,e)))}_onDataProviderPageRequested(){this._setLoading(!0)}_onDataProviderPageReceived(){this._flatSize!==this._dataProviderController.flatSize&&(this._shouldLoadAllRenderedRowsAfterPageLoad=!0,this._flatSize=this._dataProviderController.flatSize),this._getRenderedRows().forEach(e=>this.__ensureRowHierarchy(e)),this._hasData=!0}_onDataProviderPageLoaded(){this._debouncerApplyCachedData=w.debounce(this._debouncerApplyCachedData,O.after(0),()=>{this._setLoading(!1);let e=this._shouldLoadAllRenderedRowsAfterPageLoad;this._shouldLoadAllRenderedRowsAfterPageLoad=!1,this._getRenderedRows().forEach(i=>{this.__updateRow(i),e&&this.__ensureRowItem(i)}),this.__scrollToPendingIndexes(),this.__dispatchPendingBodyCellFocus()}),this._dataProviderController.isLoading()||this._debouncerApplyCachedData.flush()}__debounceClearCache(){this.__clearCacheDebouncer=w.debounce(this.__clearCacheDebouncer,T,()=>this.clearCache())}clearCache(){this._dataProviderController.clearCache(),this._dataProviderController.rootCache.size=this.size||0,this._dataProviderController.recalculateFlatSize(),this._hasData=!1,this.__updateVisibleRows(),(!this.__virtualizer||!this.__virtualizer.size)&&this._dataProviderController.loadFirstPage()}_pageSizeChanged(e,i){this._dataProviderController.setPageSize(e),i!==void 0&&e!==i&&this.clearCache()}_checkSize(){this.size===void 0&&this._flatSize===0&&console.warn("The <vaadin-grid> needs the total number of items in order to display rows, which you can specify either by setting the `size` property, or by providing it to the second argument of the `dataProvider` function `callback` call.")}_dataProviderChanged(e,i){this._dataProviderController.setDataProvider(e?e.bind(this):null),i!==void 0&&this.clearCache(),this._ensureFirstPageLoaded(),this._debouncerCheckSize=w.debounce(this._debouncerCheckSize,O.after(2e3),this._checkSize.bind(this))}_ensureFirstPageLoaded(){this._hasData||this._dataProviderController.loadFirstPage()}_itemsEqual(e,i){return this.getItemId(e)===this.getItemId(i)}scrollToIndex(...e){if(!this.__virtualizer||!this.clientHeight||!this._columnTree){this.__pendingScrollToIndexes=e;return}let i;for(;i!==(i=this._dataProviderController.getFlatIndexByPath(e));)this._scrollToFlatIndex(i);this._dataProviderController.isLoading()&&(this.__pendingScrollToIndexes=e)}__scrollToPendingIndexes(){if(this.__pendingScrollToIndexes&&this.$.items.children.length){let e=this.__pendingScrollToIndexes;delete this.__pendingScrollToIndexes,this.scrollToIndex(...e)}}};var ft={BETWEEN:"between",ON_TOP:"on-top",ON_TOP_OR_BETWEEN:"on-top-or-between",ON_GRID:"on-grid"},fe={ON_TOP:"on-top",ABOVE:"above",BELOW:"below",EMPTY:"empty"},Tn=r=>class extends r{static get properties(){return{dropMode:{type:String,sync:!0},rowsDraggable:{type:Boolean,sync:!0},dragFilter:{type:Function,sync:!0},dropFilter:{type:Function,sync:!0},__dndAutoScrollThreshold:{value:50},__draggedItems:{value:()=>[]}}}static get observers(){return["_dragDropAccessChanged(rowsDraggable, dropMode, dragFilter, dropFilter, loading)"]}constructor(){super(),this.__onDocumentDragStart=this.__onDocumentDragStart.bind(this)}ready(){super.ready(),this.$.table.addEventListener("dragstart",this._onDragStart.bind(this)),this.$.table.addEventListener("dragend",this._onDragEnd.bind(this)),this.$.table.addEventListener("dragover",this._onDragOver.bind(this)),this.$.table.addEventListener("dragleave",this._onDragLeave.bind(this)),this.$.table.addEventListener("drop",this._onDrop.bind(this)),this.$.table.addEventListener("dragenter",e=>{this.dropMode&&(e.preventDefault(),e.stopPropagation())})}connectedCallback(){super.connectedCallback(),document.addEventListener("dragstart",this.__onDocumentDragStart,{capture:!0})}disconnectedCallback(){super.disconnectedCallback(),document.removeEventListener("dragstart",this.__onDocumentDragStart,{capture:!0})}_onDragStart(e){if(this.rowsDraggable){let i=e.target;if(i.localName==="vaadin-grid-cell-content"&&(i=i.assignedSlot.parentNode.parentNode),i.parentNode!==this.$.items)return;if(e.stopPropagation(),this.toggleAttribute("dragging-rows",!0),this._safari){let a=i.style.transform;i.style.top=/translateY\((.*)\)/u.exec(a)[1],i.style.transform="none",requestAnimationFrame(()=>{i.style.top="",i.style.transform=a})}let s=i.getBoundingClientRect();e.dataTransfer.setDragImage(i,e.clientX-s.left,e.clientY-s.top);let n=[i];this._isSelected(i._item)&&(n=this.__getViewportRows().filter(a=>this._isSelected(a._item)).filter(a=>!this.dragFilter||this.dragFilter(this.__getRowModel(a)))),this.__draggedItems=n.map(a=>a._item),e.dataTransfer.setData("text",this.__formatDefaultTransferData(n)),pe(i,{dragstart:n.length>1?`${n.length}`:""}),this.style.setProperty("--_grid-drag-start-x",`${e.clientX-s.left+20}px`),this.style.setProperty("--_grid-drag-start-y",`${e.clientY-s.top+10}px`),requestAnimationFrame(()=>{pe(i,{dragstart:!1}),this.style.setProperty("--_grid-drag-start-x",""),this.style.setProperty("--_grid-drag-start-y",""),this.requestContentUpdate()});let o=new CustomEvent("grid-dragstart",{detail:{draggedItems:[...this.__draggedItems],setDragData:(a,l)=>e.dataTransfer.setData(a,l),setDraggedItemsCount:a=>i.setAttribute("dragstart",a)}});o.originalEvent=e,this.dispatchEvent(o)}}_onDragEnd(e){this.toggleAttribute("dragging-rows",!1),e.stopPropagation();let i=new CustomEvent("grid-dragend");i.originalEvent=e,this.dispatchEvent(i),this.__draggedItems=[],this.requestContentUpdate()}_onDragLeave(e){this.dropMode&&(e.stopPropagation(),this._clearDragStyles())}_onDragOver(e){if(this.dropMode){if(this._dropLocation=void 0,this._dragOverItem=void 0,this.__dndAutoScroll(e.clientY)){this._clearDragStyles();return}let i=e.composedPath().find(s=>s.localName==="tr");if(this.__updateRowScrollPositionProperty(i),!this._flatSize||this.dropMode===ft.ON_GRID)this._dropLocation=fe.EMPTY;else if(!i||i.parentNode!==this.$.items){if(i)return;if(this.dropMode===ft.BETWEEN||this.dropMode===ft.ON_TOP_OR_BETWEEN)i=Array.from(this.$.items.children).filter(s=>!s.hidden).pop(),this._dropLocation=fe.BELOW;else return}else{let s=i.getBoundingClientRect();if(this._dropLocation=fe.ON_TOP,this.dropMode===ft.BETWEEN){let n=e.clientY-s.top<s.bottom-e.clientY;this._dropLocation=n?fe.ABOVE:fe.BELOW}else this.dropMode===ft.ON_TOP_OR_BETWEEN&&(e.clientY-s.top<s.height/3?this._dropLocation=fe.ABOVE:e.clientY-s.top>s.height/3*2&&(this._dropLocation=fe.BELOW))}if(i?.hasAttribute("drop-disabled")){this._dropLocation=void 0;return}e.stopPropagation(),e.preventDefault(),this._dropLocation===fe.EMPTY?this.toggleAttribute("dragover",!0):i?(this._dragOverItem=i._item,i.getAttribute("dragover")!==this._dropLocation&&bs(i,{dragover:this._dropLocation})):this._clearDragStyles()}}__onDocumentDragStart(e){if(e.target.contains(this)){let i=[e.target,this.$.items,this.$.scroller],s=i.map(n=>n.style.cssText);this.$.table.scrollHeight>2e4&&(this.$.scroller.style.display="none"),lt&&(e.target.style.willChange="transform"),qe&&(this.$.items.style.flexShrink=1),requestAnimationFrame(()=>{i.forEach((n,o)=>{n.style.cssText=s[o]})})}}__dndAutoScroll(e){if(this.__dndAutoScrolling)return!0;let i=this.$.header.getBoundingClientRect().bottom,s=this.$.footer.getBoundingClientRect().top,n=i-e+this.__dndAutoScrollThreshold,o=e-s+this.__dndAutoScrollThreshold,a=0;if(o>0?a=o*2:n>0&&(a=-n*2),a){let l=this.$.table.scrollTop;if(this.$.table.scrollTop+=a,l!==this.$.table.scrollTop)return this.__dndAutoScrolling=!0,setTimeout(()=>{this.__dndAutoScrolling=!1},20),!0}}__getViewportRows(){let e=this.$.header.getBoundingClientRect().bottom,i=this.$.footer.getBoundingClientRect().top;return Array.from(this.$.items.children).filter(s=>{let n=s.getBoundingClientRect();return n.bottom>e&&n.top<i})}_clearDragStyles(){this.removeAttribute("dragover"),z(this.$.items,e=>{bs(e,{dragover:null})})}__updateDragSourceParts(e,i){pe(e,{"drag-source":this.__draggedItems.includes(i.item)})}_onDrop(e){if(this.dropMode&&this._dropLocation){e.stopPropagation(),e.preventDefault();let i=e.dataTransfer.types&&Array.from(e.dataTransfer.types).map(n=>({type:n,data:e.dataTransfer.getData(n)}));this._clearDragStyles();let s=new CustomEvent("grid-drop",{bubbles:e.bubbles,cancelable:e.cancelable,detail:{dropTargetItem:this._dragOverItem,dropLocation:this._dropLocation,dragData:i}});s.originalEvent=e,this.dispatchEvent(s)}}__formatDefaultTransferData(e){return e.map(i=>V(i).filter(s=>!s.hidden).map(s=>s._content.textContent.trim()).filter(s=>s).join("	")).join(`
`)}_dragDropAccessChanged(){this.filterDragAndDrop()}filterDragAndDrop(){z(this.$.items,e=>{e.hidden||this._filterDragAndDrop(e,this.__getRowModel(e))})}_filterDragAndDrop(e,i){let s=this.loading||e.hasAttribute("loading"),n=!this.rowsDraggable||s||this.dragFilter&&!this.dragFilter(i),o=!this.dropMode||s||this.dropFilter&&!this.dropFilter(i),a=lt?"draggable-source":"draggable";oe(e,l=>{n?l._content.removeAttribute(a):l._content.setAttribute(a,!0)}),pe(e,{"drag-disabled":!!n,"drop-disabled":!!o})}};function In(r,t){if(!r||!t||r.length!==t.length)return!1;for(let e=0,i=r.length;e<i;e++)if(r[e]instanceof Array&&t[e]instanceof Array){if(!In(r[e],t[e]))return!1}else if(r[e]!==t[e])return!1;return!0}var Rn=r=>class extends r{static get properties(){return{_columnTree:{type:Object,sync:!0}}}ready(){super.ready(),this._addNodeObserver()}_hasColumnGroups(e){return e.some(i=>i.localName==="vaadin-grid-column-group")}_getChildColumns(e){return Ge.getColumns(e)}_flattenColumnGroups(e){return e.map(i=>i.localName==="vaadin-grid-column-group"?this._getChildColumns(i):[i]).reduce((i,s)=>i.concat(s),[])}_getColumnTree(){let e=Ge.getColumns(this),i=[e],s=e;for(;this._hasColumnGroups(s);)s=this._flattenColumnGroups(s),i.push(s);return i}_debounceUpdateColumnTree(){this.__updateColumnTreeDebouncer=w.debounce(this.__updateColumnTreeDebouncer,T,()=>this._updateColumnTree())}_updateColumnTree(){let e=this._getColumnTree();In(e,this._columnTree)||(this._columnTree=e)}_addNodeObserver(){this._observer=new Ge(this,(e,i)=>{let s=i.flatMap(o=>o._allCells),n=o=>s.filter(a=>a?._content.contains(o)).length;this.__removeSorters(this._sorters.filter(n)),this.__removeFilters(this._filters.filter(n)),this._debounceUpdateColumnTree(),this._debouncerCheckImports=w.debounce(this._debouncerCheckImports,O.after(2e3),this._checkImports.bind(this)),this._ensureFirstPageLoaded()})}_checkImports(){["vaadin-grid-column-group","vaadin-grid-filter","vaadin-grid-filter-column","vaadin-grid-tree-toggle","vaadin-grid-selection-column","vaadin-grid-sort-column","vaadin-grid-sorter"].forEach(e=>{this.querySelector(e)&&!customElements.get(e)&&console.warn(`Make sure you have imported the required module for <${e}> element.`)})}_updateFirstAndLastColumn(){Array.from(this.shadowRoot.querySelectorAll("tr")).forEach(e=>this._updateFirstAndLastColumnForRow(e))}_updateFirstAndLastColumnForRow(e){V(e).forEach((i,s,n)=>{ae(i,"first-column",s===0),ae(i,"last-column",s===n.length-1)})}_isColumnElement(e){return e.nodeType===Node.ELEMENT_NODE&&/\bcolumn\b/u.test(e.localName)}};var Pn=r=>class extends r{getEventContext(e){let i={},{cell:s}=this._getGridEventLocation(e);return s&&(i.section=["body","header","footer","details"].find(n=>s.part.contains(`${n}-cell`)),s._column&&(i.column=s._column),(i.section==="body"||i.section==="details")&&Object.assign(i,this.__getRowModel(s.__parentRow))),i}};var Mn=r=>class extends r{static get properties(){return{_filters:{type:Array,value:()=>[]}}}constructor(){super(),this._filterChanged=this._filterChanged.bind(this),this.addEventListener("filter-changed",this._filterChanged)}_filterChanged(e){e.stopPropagation(),this.__addFilter(e.target),this.__applyFilters()}__removeFilters(e){e.length!==0&&(this._filters=this._filters.filter(i=>e.indexOf(i)<0),this.__applyFilters())}__addFilter(e){this._filters.indexOf(e)===-1&&this._filters.push(e)}__applyFilters(){this.dataProvider&&this.isAttached&&this.clearCache()}_mapFilters(){return this._filters.map(e=>({path:e.path,value:e.value}))}};function hi(r){return r instanceof HTMLTableRowElement}function ui(r){return r instanceof HTMLTableCellElement}function ke(r){return r.matches('[part~="details-cell"]')}var On=r=>class extends r{static get properties(){return{_headerFocusable:{type:Object,observer:"_focusableChanged",sync:!0},_itemsFocusable:{type:Object,observer:"_focusableChanged",sync:!0},_footerFocusable:{type:Object,observer:"_focusableChanged",sync:!0},_navigatingIsHidden:Boolean,_focusedItemIndex:{type:Number,value:0},_focusedColumnOrder:Number,_focusedCell:{type:Object,observer:"_focusedCellChanged",sync:!0},interacting:{type:Boolean,value:!1,reflectToAttribute:!0,readOnly:!0,observer:"_interactingChanged"}}}get __rowFocusMode(){return[this._headerFocusable,this._itemsFocusable,this._footerFocusable].some(hi)}set __rowFocusMode(e){["_itemsFocusable","_footerFocusable","_headerFocusable"].forEach(i=>{let s=this[i];if(e){let n=s?.parentElement;ui(s)?this[i]=n:ui(n)&&(this[i]=n.parentElement)}else if(!e&&hi(s)){let n=s.firstElementChild;this[i]=n._focusButton||n}})}get _visibleItemsCount(){return this._lastVisibleIndex-this._firstVisibleIndex-1}ready(){super.ready(),!(this._ios||this._android)&&(this.addEventListener("keydown",this._onKeyDown),this.addEventListener("keyup",this._onKeyUp),this.addEventListener("focusin",this._onFocusIn),this.addEventListener("focusout",this._onFocusOut),this.$.table.addEventListener("focusin",this._onContentFocusIn.bind(this)),this.addEventListener("mousedown",()=>{this.toggleAttribute("navigating",!1),this._isMousedown=!0,this._focusedColumnOrder=void 0}),this.addEventListener("mouseup",()=>{this._isMousedown=!1}))}_focusableChanged(e,i){i&&i.setAttribute("tabindex","-1"),e&&this._updateGridSectionFocusTarget(e)}_focusedCellChanged(e,i){i&&$(i,"focused-cell",!1),e&&$(e,"focused-cell",!0)}_interactingChanged(){this._updateGridSectionFocusTarget(this._headerFocusable),this._updateGridSectionFocusTarget(this._itemsFocusable),this._updateGridSectionFocusTarget(this._footerFocusable)}__updateItemsFocusable(){if(!this._itemsFocusable)return;let e=this.shadowRoot.activeElement===this._itemsFocusable;this._getRenderedRows().forEach(i=>{if(i.index===this._focusedItemIndex)if(this.__rowFocusMode)this._itemsFocusable=i;else{let s=this._itemsFocusable.parentElement,n=this._itemsFocusable;if(s){ui(s)&&(n=s,s=s.parentElement);let o=[...s.children].indexOf(n);this._itemsFocusable=this.__getFocusable(i,i.children[o])}}}),e&&this._itemsFocusable.focus()}_onKeyDown(e){let i=e.key,s;switch(i){case"ArrowUp":case"ArrowDown":case"ArrowLeft":case"ArrowRight":case"PageUp":case"PageDown":case"Home":case"End":s="Navigation";break;case"Enter":case"Escape":case"F2":s="Interaction";break;case"Tab":s="Tab";break;case" ":s="Space";break;default:break}this._detectInteracting(e),this.interacting&&s!=="Interaction"&&(s=void 0),s&&this[`_on${s}KeyDown`](e,i)}__ensureFlatIndexInViewport(e){let i=[...this.$.items.children].find(s=>s.index===e);i?this.__scrollIntoViewport(i):this._scrollToFlatIndex(e)}__isRowExpandable(e){return this._hasChildren(e._item)&&!this._isExpanded(e._item)}__isRowCollapsible(e){return this._isExpanded(e._item)}_onNavigationKeyDown(e,i){e.preventDefault();let s=this.__isRTL,n=e.composedPath().find(hi),o=e.composedPath().find(ui),a=0,l=0;switch(i){case"ArrowRight":a=s?-1:1;break;case"ArrowLeft":a=s?1:-1;break;case"Home":this.__rowFocusMode||e.ctrlKey?l=-1/0:a=-1/0;break;case"End":this.__rowFocusMode||e.ctrlKey?l=1/0:a=1/0;break;case"ArrowDown":l=1;break;case"ArrowUp":l=-1;break;case"PageDown":if(this.$.items.contains(n)){let u=this.__getIndexInGroup(n,this._focusedItemIndex);this._scrollToFlatIndex(u)}l=this._visibleItemsCount;break;case"PageUp":l=-this._visibleItemsCount;break;default:break}if(this.__rowFocusMode&&!n||!this.__rowFocusMode&&!o)return;let d=s?"ArrowLeft":"ArrowRight",c=s?"ArrowRight":"ArrowLeft";if(i===d){if(this.__rowFocusMode){if(this.__isRowExpandable(n)){this.expandItem(n._item);return}this.__rowFocusMode=!1,this._onCellNavigation(n.firstElementChild,0,0);return}}else if(i===c){if(this.__rowFocusMode){if(this.__isRowCollapsible(n)){this.collapseItem(n._item);return}}else if(o===n.firstElementChild||ke(o)){this.__rowFocusMode=!0,this._onRowNavigation(n,0);return}}this.__rowFocusMode?this._onRowNavigation(n,l):this._onCellNavigation(o,a,l)}_onRowNavigation(e,i){let{dstRow:s}=this.__navigateRows(i,e);s&&s.focus()}__getIndexInGroup(e,i){let s=e.parentNode;return s===this.$.items?i??e.index:[...s.children].indexOf(e)}__navigateRows(e,i,s){let n=this.__getIndexInGroup(i,this._focusedItemIndex),o=i.parentNode,a=(o===this.$.items?this._flatSize:o.children.length)-1,l=Math.max(0,Math.min(n+e,a));if(o!==this.$.items){if(l>n)for(;l<a&&o.children[l].hidden;)l+=1;else if(l<n)for(;l>0&&o.children[l].hidden;)l-=1;return this.toggleAttribute("navigating",!0),{dstRow:o.children[l]}}let d=!1;if(s){let c=ke(s);if(o===this.$.items){let u=i._item,{item:p}=this._dataProviderController.getFlatIndexContext(l);c?d=e===0:d=e===1&&this._isDetailsOpened(u)||e===-1&&l!==n&&this._isDetailsOpened(p),d!==c&&(e===1&&d||e===-1&&!d)&&(l=n)}}return this.__ensureFlatIndexInViewport(l),this._focusedItemIndex=l,this.toggleAttribute("navigating",!0),{dstRow:[...o.children].find(c=>!c.hidden&&c.index===l),dstIsRowDetails:d}}_onCellNavigation(e,i,s){let n=e.parentNode,{dstRow:o,dstIsRowDetails:a}=this.__navigateRows(s,n,e);if(!o)return;let l=ke(e),d=n.parentNode;if(this._focusedColumnOrder===void 0&&(l?this._focusedColumnOrder=0:this._focusedColumnOrder=e._column._order),a)[...o.children].find(ke).focus();else{let c=this.__getIndexInGroup(o,this._focusedItemIndex),u=this._getColumns(d,c).filter(R=>!R.hidden),p=u.map(R=>R._order).sort((R,j)=>R-j),g=p.length-1,E=p.indexOf(p.slice(0).sort((R,j)=>Math.abs(R-this._focusedColumnOrder)-Math.abs(j-this._focusedColumnOrder))[0]),y=s===0&&l?E:Math.max(0,Math.min(E+i,g));y!==E&&(this._focusedColumnOrder=void 0);let Y=u.find(R=>R._order===p[y]),H;if(this.$.items.contains(e)){let R=[...this.$.sizer.children].find(j=>j._column===Y);this._lazyColumns&&(this.__isColumnInViewport(R._column)||R.scrollIntoView(),this.__updateColumnsBodyContentHidden(),this.__updateHorizontalScrollPosition()),H=[...o.children].find(j=>j._column===R._column),this._scrollHorizontallyToCell(H)}else H=[...o.children].find(R=>R._column.contains(Y)),this._scrollHorizontallyToCell(H);H.focus({preventScroll:!0})}}_onInteractionKeyDown(e,i){let s=e.composedPath()[0],n=s.localName==="input"&&!/^(button|checkbox|color|file|image|radio|range|reset|submit)$/iu.test(s.type),o;switch(i){case"Enter":o=this.interacting?!n:!0;break;case"Escape":o=!1;break;case"F2":o=!this.interacting;break;default:break}let{cell:a}=this._getGridEventLocation(e);if(this.interacting!==o&&a!==null)if(o){let l=a._content.querySelector("[focus-target]")||[...a._content.querySelectorAll("*")].find(d=>this._isFocusable(d));l&&(e.preventDefault(),l.focus(),this._setInteracting(!0),this.toggleAttribute("navigating",!1))}else e.preventDefault(),this._focusedColumnOrder=void 0,a.focus(),this._setInteracting(!1),this.toggleAttribute("navigating",!0);i==="Escape"&&this._hideTooltip(!0)}_predictFocusStepTarget(e,i){let s=[this.$.table,this._headerFocusable,this.__emptyState?this.$.emptystatecell:this._itemsFocusable,this._footerFocusable,this.$.focusexit],n=s.indexOf(e);for(n+=i;n>=0&&n<=s.length-1;){let a=s[n];if(a&&!this.__rowFocusMode&&(a=s[n].parentNode),!a||a.hidden)n+=i;else break}let o=s[n];if(o&&!this.__isHorizontallyInViewport(o)){let a=this._getColumnsInOrder().find(l=>this.__isColumnInViewport(l));if(a)if(o===this._headerFocusable)o=a._headerCell;else if(o===this._itemsFocusable){let l=o._column._cells.indexOf(o);o=a._cells[l]}else o===this._footerFocusable&&(o=a._footerCell)}return o}_onTabKeyDown(e){let i=this._predictFocusStepTarget(e.composedPath()[0],e.shiftKey?-1:1);i&&(e.stopPropagation(),i===this._itemsFocusable&&(this.__ensureFlatIndexInViewport(this._focusedItemIndex),this.__updateItemsFocusable(),i=this._itemsFocusable),i.focus(),i!==this.$.table&&i!==this.$.focusexit&&e.preventDefault(),this.toggleAttribute("navigating",!0))}_onSpaceKeyDown(e){e.preventDefault();let i=e.composedPath()[0],s=hi(i);(s||!i._content||!i._content.firstElementChild)&&this.dispatchEvent(new CustomEvent(s?"row-activate":"cell-activate",{detail:{model:this.__getRowModel(s?i:i.parentElement)}}))}_onKeyUp(e){if(!/^( |SpaceBar)$/u.test(e.key)||this.interacting)return;e.preventDefault();let i=e.composedPath()[0],s=i._content&&i._content.firstElementChild||i,n=this.hasAttribute("navigating"),o=new MouseEvent("click",{shiftKey:e.shiftKey,bubbles:!0,composed:!0,cancelable:!0});o.skipCellActivate=s===i,s.dispatchEvent(o),this.toggleAttribute("navigating",n)}_onFocusIn(e){this._isMousedown||this.toggleAttribute("navigating",!0);let i=e.composedPath()[0];i===this.$.table||i===this.$.focusexit?(this._isMousedown||this._predictFocusStepTarget(i,i===this.$.table?1:-1).focus(),this._setInteracting(!1)):this._detectInteracting(e)}_onFocusOut(e){this.toggleAttribute("navigating",!1),this._detectInteracting(e),this._hideTooltip(),this._focusedCell=null}_onContentFocusIn(e){let{section:i,cell:s,row:n}=this._getGridEventLocation(e);if(!(!s&&!this.__rowFocusMode)&&(this._detectInteracting(e),i&&(s||n)))if(this._activeRowGroup=i,i===this.$.header?this._headerFocusable=this.__getFocusable(n,s):i===this.$.items?(this._itemsFocusable=this.__getFocusable(n,s),this._focusedItemIndex=n.index):i===this.$.footer&&(this._footerFocusable=this.__getFocusable(n,s)),s){let o=this.getEventContext(e);this.__pendingBodyCellFocus=this.loading&&o.section==="body",!this.__pendingBodyCellFocus&&s!==this.$.emptystatecell&&s.dispatchEvent(new CustomEvent("cell-focus",{bubbles:!0,composed:!0,detail:{context:o}})),this._focusedCell=s._focusButton||s,X()&&e.target===s&&this._showTooltip(e)}else this._focusedCell=null}__dispatchPendingBodyCellFocus(){this.__pendingBodyCellFocus&&this.shadowRoot.activeElement===this._itemsFocusable&&this._itemsFocusable.dispatchEvent(new Event("focusin",{bubbles:!0,composed:!0}))}__getFocusable(e,i){return this.__rowFocusMode?e:i._focusButton||i}_detectInteracting(e){let i=e.composedPath().some(s=>s.localName==="slot"&&this.shadowRoot.contains(s));this._setInteracting(i),this.__updateHorizontalScrollPosition()}_updateGridSectionFocusTarget(e){if(!e)return;let i=this._getGridSectionFromFocusTarget(e),s=this.interacting&&i===this._activeRowGroup;e.tabIndex=s?-1:0}_preventScrollerRotatingCellFocus(){this._activeRowGroup===this.$.items&&(this.__preventScrollerRotatingCellFocusDebouncer=w.debounce(this.__preventScrollerRotatingCellFocusDebouncer,W,()=>{let e=this._activeRowGroup===this.$.items;this._getRenderedRows().some(s=>s.index===this._focusedItemIndex)?(this.__updateItemsFocusable(),e&&!this.__rowFocusMode&&(this._focusedCell=this._itemsFocusable),this._navigatingIsHidden&&(this.toggleAttribute("navigating",!0),this._navigatingIsHidden=!1)):e&&(this._focusedCell=null,this.hasAttribute("navigating")&&(this._navigatingIsHidden=!0,this.toggleAttribute("navigating",!1)))}))}_getColumns(e,i){let s=this._columnTree.length-1;return e===this.$.header?s=i:e===this.$.footer&&(s=this._columnTree.length-1-i),this._columnTree[s]}__isValidFocusable(e){return this.$.table.contains(e)&&e.offsetHeight}_resetKeyboardNavigation(){if(!this.$&&this.performUpdate&&this.performUpdate(),["header","footer"].forEach(e=>{if(!this.__isValidFocusable(this[`_${e}Focusable`])){let i=[...this.$[e].children].find(n=>n.offsetHeight),s=i?[...i.children].find(n=>!n.hidden):null;i&&s&&(this[`_${e}Focusable`]=this.__getFocusable(i,s))}}),!this.__isValidFocusable(this._itemsFocusable)&&this.$.items.firstElementChild){let e=this.__getFirstVisibleItem(),i=e?[...e.children].find(s=>!s.hidden):null;i&&e&&(this._focusedColumnOrder=void 0,this._itemsFocusable=this.__getFocusable(e,i))}else this.__updateItemsFocusable()}_scrollHorizontallyToCell(e){if(e.hasAttribute("frozen")||e.hasAttribute("frozen-to-end")||ke(e))return;let i=e.getBoundingClientRect(),s=e.parentNode,n=Array.from(s.children).indexOf(e),o=this.$.table.getBoundingClientRect(),a=this.$.table.clientWidth-this.$.table.offsetWidth,l=o.left-(this.__isRTL?a:0),d=o.right+(this.__isRTL?0:a);for(let c=n-1;c>=0;c--){let u=s.children[c];if(!(u.hasAttribute("hidden")||ke(u))&&(u.hasAttribute("frozen")||u.hasAttribute("frozen-to-end"))){l=u.getBoundingClientRect().right;break}}for(let c=n+1;c<s.children.length;c++){let u=s.children[c];if(!(u.hasAttribute("hidden")||ke(u))&&(u.hasAttribute("frozen")||u.hasAttribute("frozen-to-end"))){d=u.getBoundingClientRect().left;break}}i.left<l&&(this.$.table.scrollLeft+=i.left-l),i.right>d&&(this.$.table.scrollLeft+=i.right-d)}_getGridEventLocation(e){let i=e.__composedPath||e.composedPath(),s=i.indexOf(this.$.table),n=s>=1?i[s-1]:null,o=s>=2?i[s-2]:null,a=s>=3?i[s-3]:null;return{section:n,row:o,cell:a}}_getGridSectionFromFocusTarget(e){return e===this._headerFocusable?this.$.header:e===this._itemsFocusable?this.$.items:e===this._footerFocusable?this.$.footer:null}};var Dn=r=>class extends r{static get properties(){return{__hostVisible:{type:Boolean,value:!1},__tableRect:Object,__headerRect:Object,__itemsRect:Object,__footerRect:Object}}ready(){super.ready();let t=new ResizeObserver(e=>{e.findLast(({target:l})=>l===this)&&(this.__hostVisible=this.checkVisibility());let s=e.findLast(({target:l})=>l===this.$.table);s&&(this.__tableRect=s.contentRect);let n=e.findLast(({target:l})=>l===this.$.header);n&&(this.__headerRect=n.contentRect);let o=e.findLast(({target:l})=>l===this.$.items);o&&(this.__itemsRect=o.contentRect);let a=e.findLast(({target:l})=>l===this.$.footer);a&&(this.__footerRect=a.contentRect)});t.observe(this),t.observe(this.$.table),t.observe(this.$.header),t.observe(this.$.items),t.observe(this.$.footer)}};var Ln=r=>class extends r{static get properties(){return{detailsOpenedItems:{type:Array,value:()=>[],sync:!0},rowDetailsRenderer:{type:Function,sync:!0},_detailsCells:{type:Array},__detailsOpenedKeys:{type:Object,computed:"__computeDetailsOpenedKeys(itemIdPath, detailsOpenedItems)"}}}static get observers(){return["_detailsOpenedItemsChanged(detailsOpenedItems, rowDetailsRenderer)","_rowDetailsRendererChanged(rowDetailsRenderer)"]}ready(){super.ready(),this._detailsCellResizeObserver=new ResizeObserver(e=>{e.forEach(({target:i})=>{this._updateDetailsCellHeight(i.parentElement)})})}_rowDetailsRendererChanged(e){e&&this._columnTree&&this._getRenderedRows().forEach(i=>{if(!i.querySelector("[part~=details-cell]")){this.__initRow(i,this._columnTree[this._columnTree.length-1]),this.__updateRow(i);return}i.hasAttribute("details-opened")&&this.__updateRow(i)})}_detailsOpenedItemsChanged(e,i){this._getRenderedRows().forEach(s=>{s.hasAttribute("details-opened")!==!!(i&&this._isDetailsOpened(s._item))&&this.__updateRow(s)})}_configureDetailsCell(e){$(e,"cell",!0),$(e,"details-cell",!0),e.toggleAttribute("frozen",!0),this._detailsCellResizeObserver.observe(e)}_toggleDetailsCell(e,i){let s=e.querySelector('[part~="details-cell"]');s&&(s.hidden=!i,!s.hidden&&this.rowDetailsRenderer&&(s._renderer=this.rowDetailsRenderer))}_updateDetailsCellHeight(e){let i=e.querySelector('[part~="details-cell"]');i&&(this.__updateDetailsRowPadding(e,i),requestAnimationFrame(()=>this.__updateDetailsRowPadding(e,i)))}__updateDetailsRowPadding(e,i){i.hidden?e.style.removeProperty("padding-bottom"):e.style.setProperty("padding-bottom",`${i.offsetHeight}px`)}_updateDetailsCellHeights(){this._getRenderedRows().forEach(e=>{this._updateDetailsCellHeight(e)})}_isDetailsOpened(e){return this.__detailsOpenedKeys&&this.__detailsOpenedKeys.has(this.getItemId(e))}__computeDetailsOpenedKeys(e,i){let s=i||[],n=new Set;return s.forEach(o=>{n.add(this.getItemId(o))}),n}openItemDetails(e){this._isDetailsOpened(e)||(this.detailsOpenedItems=[...this.detailsOpenedItems,e])}closeItemDetails(e){this._isDetailsOpened(e)&&(this.detailsOpenedItems=this.detailsOpenedItems.filter(i=>!this._itemsEqual(i,e)))}};function pi(r,t){let{scrollLeft:e}=r;return t!=="rtl"?e:r.scrollWidth-r.clientWidth+e}function zn(r,t,e){t!=="rtl"?r.scrollLeft=e:r.scrollLeft=r.clientWidth-r.scrollWidth+e}var fi=class{constructor(t,e){this.host=t,this.scrollTarget=e||t,this.__boundOnScroll=this.__onScroll.bind(this)}hostConnected(){this.initialized||(this.initialized=!0,this.observe())}observe(){let{host:t}=this;this.__resizeObserver=new ResizeObserver(()=>this.__onResize()),this.__resizeObserver.observe(t),[...t.children].forEach(e=>{this.__resizeObserver.observe(e)}),this.__childObserver=new MutationObserver(e=>{e.forEach(({addedNodes:i,removedNodes:s})=>{i.forEach(n=>{n.nodeType===Node.ELEMENT_NODE&&this.__resizeObserver.observe(n)}),s.forEach(n=>{n.nodeType===Node.ELEMENT_NODE&&this.__resizeObserver.unobserve(n)}),i.length===0&&s.length>0&&this.__updateState({sync:!0})})}),this.__childObserver.observe(t,{childList:!0}),this.scrollTarget.addEventListener("scroll",this.__boundOnScroll)}__onResize(){this.__updateState({sync:!1})}__onScroll(){this.__updateState({sync:!0})}__updateState({sync:t}){cancelAnimationFrame(this.__resizeRaf);let e=this.__readState();t?this.__writeState(e):this.__resizeRaf=requestAnimationFrame(()=>this.__writeState(e))}__readState(){let t=this.scrollTarget,e="";t.scrollTop>0&&(e+=" top"),Math.ceil(t.scrollTop)<Math.ceil(t.scrollHeight-t.clientHeight)&&(e+=" bottom");let i=Math.abs(t.scrollLeft);return i>0&&(e+=" start"),Math.ceil(i)<Math.ceil(t.scrollWidth-t.clientWidth)&&(e+=" end"),{overflow:e.trim()}}__writeState({overflow:t}){t?this.host.setAttribute("overflow",t):this.host.removeAttribute("overflow")}};var Fn={SCROLLING:500,UPDATE_CONTENT_VISIBILITY:100},Nn=r=>class extends r{static get properties(){return{columnRendering:{type:String,value:"eager",sync:!0},_frozenCells:{type:Array,value:()=>[]},_frozenToEndCells:{type:Array,value:()=>[]}}}static get observers(){return["__columnRenderingChanged(_columnTree, columnRendering)"]}get _scrollLeft(){return this.$.table.scrollLeft}get _scrollTop(){return this.$.table.scrollTop}set _scrollTop(e){this.$.table.scrollTop=e}get _lazyColumns(){return this.columnRendering==="lazy"}ready(){super.ready(),this.scrollTarget=this.$.table,this.$.items.addEventListener("focusin",e=>{let i=e.composedPath(),s=i[i.indexOf(this.$.items)-1];if(s){if(!this._isMousedown){let n=this.$.table.clientHeight,o=this.$.header.clientHeight,a=this.$.footer.clientHeight,l=n-o-a,c=s.clientHeight>l?e.target:s;this.__scrollIntoViewport(c)}this.$.table.contains(e.relatedTarget)||this.$.table.dispatchEvent(new CustomEvent("virtualizer-element-focused",{detail:{element:s}}))}}),this.$.table.addEventListener("scroll",()=>this._afterScroll()),this.__overflowController=new fi(this,this.$.table),this.addController(this.__overflowController)}_scrollToFlatIndex(e){e=Math.min(this._flatSize-1,Math.max(0,e)),this.__virtualizer.scrollToIndex(e);let i=[...this.$.items.children].find(s=>s.index===e);this.__scrollIntoViewport(i)}scrollToColumn(e){if(!this._columnTree){this.__pendingScrollToColumn=e;return}let i=this._getColumnsInOrder(),s;if(typeof e=="number"){if(s=i[e],!s){console.warn(`Column index ${e} is out of bounds`);return}}else if(s=e,!i.includes(s)){console.warn("Column is not a visible column of this grid");return}s.frozen||s.frozenToEnd||(this._scrollHorizontallyToCell(s._headerCell),this.__updateHorizontalScrollPosition(),this.__updateColumnsBodyContentHidden())}__scrollToPendingColumn(){if(this.__pendingScrollToColumn!==void 0){let e=this.__pendingScrollToColumn;delete this.__pendingScrollToColumn,this.scrollToColumn(e)}}__scrollIntoViewport(e){if(!e)return;let i=e.getBoundingClientRect(),s=getComputedStyle(e),n=i.top+parseInt(s.scrollMarginTop||0),o=i.bottom+parseInt(s.scrollMarginBottom||0),a=this.$.footer.getBoundingClientRect().top,l=this.$.header.getBoundingClientRect().bottom;o>a?this.$.table.scrollTop+=o-a:n<l&&(this.$.table.scrollTop-=l-n)}_scheduleScrolling(){this._scrollingFrame||(this._scrollingFrame=requestAnimationFrame(()=>this.$.scroller.toggleAttribute("scrolling",!0))),this._debounceScrolling=w.debounce(this._debounceScrolling,O.after(Fn.SCROLLING),()=>{cancelAnimationFrame(this._scrollingFrame),delete this._scrollingFrame,this.$.scroller.toggleAttribute("scrolling",!1)})}_afterScroll(){this.__updateHorizontalScrollPosition(),this.hasAttribute("reordering")||this._scheduleScrolling(),this.hasAttribute("navigating")||this._hideTooltip(!0),this._debounceColumnContentVisibility=w.debounce(this._debounceColumnContentVisibility,O.after(Fn.UPDATE_CONTENT_VISIBILITY),()=>{this._lazyColumns&&this.__cachedScrollLeft!==this._scrollLeft&&(this.__cachedScrollLeft=this._scrollLeft,this.__updateColumnsBodyContentHidden())})}__updateColumnsBodyContentHidden(){if(!this._columnTree||!this._areSizerCellsAssigned())return;this.__scrollToPendingColumn();let e=this._getColumnsInOrder(),i=!1;if(e.forEach(s=>{let n=this._lazyColumns&&!this.__isColumnInViewport(s);s._bodyContentHidden!==n&&(i=!0,s._cells.forEach(o=>{if(o!==s._sizerCell){if(n)o.remove();else if(o.__parentRow){let a=[...o.__parentRow.children].find(l=>e.indexOf(l._column)>e.indexOf(s));o.__parentRow.insertBefore(o,a)}}})),s._bodyContentHidden=n}),i&&this._frozenCellsChanged(),this._lazyColumns){let s=[...e].reverse().find(a=>a.frozen),n=this.__getColumnEnd(s),o=e.find(a=>!a.frozen&&!a._bodyContentHidden);this.__lazyColumnsStart=this.__getColumnStart(o)-n,this.$.items.style.setProperty("--_grid-lazy-columns-start",`${this.__lazyColumnsStart}px`),this._resetKeyboardNavigation()}}__getColumnEnd(e){return e?e._sizerCell.offsetLeft+(this.__isRTL?0:e._sizerCell.offsetWidth):this.__isRTL?this.$.table.clientWidth:0}__getColumnStart(e){return e?e._sizerCell.offsetLeft+(this.__isRTL?e._sizerCell.offsetWidth:0):this.__isRTL?this.$.table.clientWidth:0}__isColumnInViewport(e){return e.frozen||e.frozenToEnd?!0:this.__isHorizontallyInViewport(e._sizerCell)}__isHorizontallyInViewport(e){return e.offsetLeft+e.offsetWidth>=this._scrollLeft&&e.offsetLeft<=this._scrollLeft+this.clientWidth}__columnRenderingChanged(e,i){i==="eager"?this.$.scroller.removeAttribute("column-rendering"):this.$.scroller.setAttribute("column-rendering",i),this.__updateColumnsBodyContentHidden()}_frozenCellsChanged(){this._debouncerCacheElements=w.debounce(this._debouncerCacheElements,T,()=>{Array.from(this.shadowRoot.querySelectorAll('[part~="cell"]')).forEach(e=>{e.style.transform=""}),this._frozenCells=Array.prototype.slice.call(this.$.table.querySelectorAll("[frozen]")),this._frozenToEndCells=Array.prototype.slice.call(this.$.table.querySelectorAll("[frozen-to-end]")),this.__updateHorizontalScrollPosition()}),this._debounceUpdateFrozenColumn()}_debounceUpdateFrozenColumn(){this.__debounceUpdateFrozenColumn=w.debounce(this.__debounceUpdateFrozenColumn,T,()=>this._updateFrozenColumn())}_updateFrozenColumn(){if(!this._columnTree)return;let e=this._columnTree[this._columnTree.length-1].slice(0);e.sort((n,o)=>n._order-o._order);let i,s;for(let n=0;n<e.length;n++){let o=e[n];o._lastFrozen=!1,o._firstFrozenToEnd=!1,s===void 0&&o.frozenToEnd&&!o.hidden&&(s=n),o.frozen&&!o.hidden&&(i=n)}i!==void 0&&(e[i]._lastFrozen=!0),s!==void 0&&(e[s]._firstFrozenToEnd=!0),this.__updateColumnsBodyContentHidden()}__updateHorizontalScrollPosition(){if(!this._columnTree)return;let e=this.$.table.scrollWidth,i=this.$.table.clientWidth,s=Math.max(0,this.$.table.scrollLeft),n=pi(this.$.table,this.getAttribute("dir")),o=`translate(${-s}px, 0)`;this.$.header.style.transform=o,this.$.footer.style.transform=o,this.$.items.style.transform=o;let a=this.__isRTL?n+i-e:s;this.__horizontalScrollPosition=a;let l=`translate(${a}px, 0)`;this._frozenCells.forEach(y=>{y.style.transform=l});let d=this.__isRTL?n:s+i-e,c=`translate(${d}px, 0)`,u=c;if(this._lazyColumns&&this._areSizerCellsAssigned()){let y=this._getColumnsInOrder(),Y=[...y].reverse().find(Ae=>!Ae.frozenToEnd&&!Ae._bodyContentHidden),H=this.__getColumnEnd(Y),R=y.find(Ae=>Ae.frozenToEnd),j=this.__getColumnStart(R);u=`translate(${d+(j-H)+this.__lazyColumnsStart}px, 0)`}this._frozenToEndCells.forEach(y=>{this.$.items.contains(y)?y.style.transform=u:y.style.transform=c});let p=this.shadowRoot.querySelector("[part~='row']:focus");p&&this.__updateRowScrollPositionProperty(p);let g=this.$.header.querySelector("[part~='last-header-row']");g&&this.__updateRowScrollPositionProperty(g);let E=this.$.footer.querySelector("[part~='first-footer-row']");E&&this.__updateRowScrollPositionProperty(E)}__updateRowScrollPositionProperty(e){if(!(e instanceof HTMLTableRowElement))return;let i=`${this.__horizontalScrollPosition}px`;e.style.getPropertyValue("--_grid-horizontal-scroll-position")!==i&&e.style.setProperty("--_grid-horizontal-scroll-position",i)}_areSizerCellsAssigned(){return this._getColumnsInOrder().every(e=>e._sizerCell)}};var Bn=r=>class extends r{static get properties(){return{selectedItems:{type:Object,notify:!0,value:()=>[],sync:!0},isItemSelectable:{type:Function},__selectedKeys:{type:Object,computed:"__computeSelectedKeys(itemIdPath, selectedItems)"}}}static get observers(){return["__selectedItemsChanged(itemIdPath, selectedItems, isItemSelectable)"]}_isSelected(e){return this.__selectedKeys.has(this.getItemId(e))}__isItemSelectable(e){return!this.isItemSelectable||!e?!0:this.isItemSelectable(e)}selectItem(e){this._isSelected(e)||(this.selectedItems=[...this.selectedItems,e])}deselectItem(e){this._isSelected(e)&&(this.selectedItems=this.selectedItems.filter(i=>!this._itemsEqual(i,e)))}updated(e){super.updated(e),e.has("isItemSelectable")&&this.dispatchEvent(new CustomEvent("is-item-selectable-changed"))}__selectedItemsChanged(){this._getRenderedRows().forEach(e=>{(e.hasAttribute("selected")!==this._isSelected(e._item)||e.hasAttribute("nonselectable")!==!this.__isItemSelectable(e._item))&&this.__updateRow(e)})}__computeSelectedKeys(e,i){let s=i||[],n=new Set;return s.forEach(o=>{n.add(this.getItemId(o))}),n}};var Vn="prepend",Hn=r=>class extends r{static get properties(){return{multiSort:{type:Boolean,value:!1},multiSortPriority:{type:String,value:()=>Vn},multiSortOnShiftClick:{type:Boolean,value:!1},_sorters:{type:Array,value:()=>[]},_previousSorters:{type:Array,value:()=>[]}}}static setDefaultMultiSortPriority(e){Vn=["append","prepend"].includes(e)?e:"prepend"}ready(){super.ready(),this.addEventListener("sorter-changed",this._onSorterChanged)}_onSorterChanged(e){let i=e.target;e.stopPropagation(),i._grid=this,this.__updateSorter(i,e.detail.shiftClick,e.detail.fromSorterClick),this.__applySorters()}__removeSorters(e){e.length!==0&&(this._sorters=this._sorters.filter(i=>!e.includes(i)),this.__applySorters())}__updateSortOrders(){this._sorters.forEach(i=>{i._order=null});let e=this._getActiveSorters();e.length>1&&e.forEach((i,s)=>{i._order=s})}__updateSorter(e,i,s){if(!e.direction&&!this._sorters.includes(e))return;e._order=null;let n=this._sorters.filter(o=>o!==e);this.multiSort&&(!this.multiSortOnShiftClick||!s)||this.multiSortOnShiftClick&&i?this.multiSortPriority==="append"?this._sorters=[...n,e]:this._sorters=[e,...n]:(e.direction||this.multiSortOnShiftClick)&&(this._sorters=e.direction?[e]:[],n.forEach(o=>{o._order=null,o.direction=null}))}__applySorters(){this.__updateSortOrders(),this.dataProvider&&this.isAttached&&JSON.stringify(this._previousSorters)!==JSON.stringify(this._mapSorters())&&this.__debounceClearCache(),this.__a11yUpdateSorters(),this._previousSorters=this._mapSorters()}_getActiveSorters(){return this._sorters.filter(e=>e.direction&&e.isConnected)}_mapSorters(){return this._getActiveSorters().map(e=>({path:e.path,direction:e.direction}))}};var jn=r=>class extends r{static get properties(){return{cellPartNameGenerator:{type:Function,sync:!0}}}static get observers(){return["__cellPartNameGeneratorChanged(cellPartNameGenerator)"]}__cellPartNameGeneratorChanged(){this.generateCellPartNames()}generateCellPartNames(){z(this.$.items,e=>{e.hidden||this._generateCellPartNames(e,this.__getRowModel(e))})}_generateCellPartNames(e,i){oe(e,s=>{if(s.__generatedParts&&s.__generatedParts.forEach(n=>{$(s,n,null)}),this.cellPartNameGenerator&&!e.hasAttribute("loading")){let n=this.cellPartNameGenerator(s._column,i);s.__generatedParts=n&&n.split(" ").filter(o=>o.length>0),s.__generatedParts&&s.__generatedParts.forEach(o=>{$(s,o,!0)})}})}};var Un=r=>class extends En(Sn($n(Rn(yn(Nn(Bn(Hn(Ln(On(bn(Mn(kn(An(Pn(Tn(jn(Fe(Dn(r))))))))))))))))))){static get observers(){return["_columnTreeChanged(_columnTree)","_flatSizeChanged(_flatSize, __virtualizer, _hasData, _columnTree)"]}static get properties(){return{_safari:{type:Boolean,value:qe},_ios:{type:Boolean,value:dt},_firefox:{type:Boolean,value:Qr},_android:{type:Boolean,value:ps},_touchDevice:{type:Boolean,value:We},allRowsVisible:{type:Boolean,value:!1,reflectToAttribute:!0},isAttached:{value:!1},__gridElement:{type:Boolean,value:!0},__hasEmptyStateContent:{type:Boolean,value:!1},__emptyState:{type:Boolean,computed:"__computeEmptyState(_flatSize, __hasEmptyStateContent)"}}}get _firstVisibleIndex(){let t=this.__getFirstVisibleItem();return t?t.index:void 0}get _lastVisibleIndex(){let t=this.__getLastVisibleItem();return t?t.index:void 0}connectedCallback(){super.connectedCallback(),this.isAttached=!0,this.__virtualizer.hostConnected()}disconnectedCallback(){super.disconnectedCallback(),this.isAttached=!1,this._hideTooltip(!0)}__getFirstVisibleItem(){return this._getRenderedRows().find(t=>this._isInViewport(t))}__getLastVisibleItem(){return this._getRenderedRows().reverse().find(t=>this._isInViewport(t))}_isInViewport(t){let e=this.$.table.getBoundingClientRect(),i=t.getBoundingClientRect(),s=this.$.header.getBoundingClientRect().height,n=this.$.footer.getBoundingClientRect().height;return i.bottom>e.top+s&&i.top<e.bottom-n}_getRenderedRows(){return Array.from(this.$.items.children).filter(t=>!t.hidden).sort((t,e)=>t.index-e.index)}_getRowContainingNode(t){let e=Oi("vaadin-grid-cell-content",t);return e?e.assignedSlot.parentElement.parentElement:void 0}_isItemAssignedToRow(t,e){let i=this.__getRowModel(e);return this.getItemId(t)===this.getItemId(i.item)}ready(){super.ready(),qt(this,""),qt(this.$.scroller,""),this.__virtualizer=new ai({createElements:t=>this.__createVirtualizerElements(t),updateElement:(t,e)=>{this.__updateVirtualizerElement(t,e)},scrollContainer:this.$.items,scrollTarget:this.$.table,reorderElements:!0,__disableHeightPlaceholder:!0}),this._tooltipController=new N(this),this.addController(this._tooltipController),this._tooltipController.setManual(!0),this.__emptyStateContentObserver=new G(this.$.emptystateslot,({currentNodes:t})=>{this.$.emptystatecell._content=t[0],this.__hasEmptyStateContent=!!this.$.emptystatecell._content})}updated(t){super.updated(t),t.has("__hostVisible")&&!t.get("__hostVisible")&&(this._resetKeyboardNavigation(),requestAnimationFrame(()=>this.__scrollToPendingIndexes())),(t.has("__headerRect")||t.has("__footerRect")||t.has("__itemsRect"))&&setTimeout(()=>this.__updateMinHeight()),t.has("__tableRect")&&(setTimeout(()=>this.__updateColumnsBodyContentHidden()),this.__updateHorizontalScrollPosition())}__getBodyCellCoordinates(t){if(this.$.items.contains(t)&&t.localName==="td")return{item:t.parentElement._item,column:t._column}}__focusBodyCell({item:t,column:e}){let i=this._getRenderedRows().find(n=>n._item===t),s=i&&[...i.children].find(n=>n._column===e);s&&s.focus()}_focusFirstVisibleRow(){let t=this.__getFirstVisibleItem();this.__rowFocusMode=!0,t.focus()}_flatSizeChanged(t,e,i,s){if(e&&i&&s){let n=this.shadowRoot.activeElement,o=this.__getBodyCellCoordinates(n),a=e.size||0;e.size=t,e.update(a-1,a-1),t<a&&e.update(t-1,t-1),o&&n.parentElement.hidden&&this.__focusBodyCell(o),this._resetKeyboardNavigation()}}__createVirtualizerElements(t){let e=[];for(let i=0;i<t;i++){let s=document.createElement("tr");s.setAttribute("role","row"),s.setAttribute("tabindex","-1"),$(s,"row",!0),$(s,"body-row",!0),this._columnTree&&this.__initRow(s,this._columnTree[this._columnTree.length-1],"body",!1,!0),e.push(s)}return this._columnTree&&this._columnTree[this._columnTree.length-1].forEach(i=>{i.isConnected&&i._cells&&(i._cells=[...i._cells])}),e}_createCell(t,e){let s=`vaadin-grid-cell-content-${this._contentIndex=this._contentIndex+1||0}`,n=document.createElement("vaadin-grid-cell-content");n.setAttribute("slot",s);let o=document.createElement(t);o.id=s.replace("-content-","-"),o.setAttribute("role",t==="td"?"gridcell":"columnheader"),!ps&&!dt&&(o.addEventListener("mouseenter",l=>{this.$.scroller.hasAttribute("scrolling")||this._showTooltip(l)}),o.addEventListener("mouseleave",()=>{this._hideTooltip()}),o.addEventListener("mousedown",()=>{this._hideTooltip(!0)}));let a=document.createElement("slot");if(a.setAttribute("name",s),e?._focusButtonMode){let l=document.createElement("div");l.setAttribute("role","button"),l.setAttribute("tabindex","-1"),o.appendChild(l),o._focusButton=l,o.focus=function(d){o._focusButton.focus(d)},l.appendChild(a)}else o.setAttribute("tabindex","-1"),o.appendChild(a);return o._content=n,n.addEventListener("mousedown",()=>{if(lt){let l=d=>{let c=n.contains(this.getRootNode().activeElement),u=d.composedPath().includes(n);!c&&u&&o.focus({preventScroll:!0}),document.removeEventListener("mouseup",l,!0)};document.addEventListener("mouseup",l,!0)}else setTimeout(()=>{n.contains(this.getRootNode().activeElement)||o.focus({preventScroll:!0})})}),o}__initRow(t,e,i="body",s=!1,n=!1){let o=document.createDocumentFragment();oe(t,a=>{a._vacant=!0}),t.innerHTML="",i==="body"&&(t.__cells=[],t.__detailsCell=null),e.filter(a=>!a.hidden).toSorted((a,l)=>a._order-l._order).forEach((a,l,d)=>{let c;if(i==="body"){a._cells||(a._cells=[]),c=a._cells.find(p=>p._vacant),c||(c=this._createCell("td",a),a._onCellKeyDown&&c.addEventListener("keydown",a._onCellKeyDown.bind(a)),a._cells.push(c)),$(c,"cell",!0),$(c,"body-cell",!0),c.__parentRow=t,t.__cells.push(c);let u=t===this.$.sizer;if((!a._bodyContentHidden||u)&&t.appendChild(c),u&&(a._sizerCell=c),l===d.length-1&&this.rowDetailsRenderer){this._detailsCells||(this._detailsCells=[]);let p=this._detailsCells.find(g=>g._vacant)||this._createCell("td");this._detailsCells.indexOf(p)===-1&&this._detailsCells.push(p),p._content.parentElement||o.appendChild(p._content),this._configureDetailsCell(p),p.__parentRow=t,t.appendChild(p),t.__detailsCell=p,this.__a11ySetRowDetailsCell(t,p),p._vacant=!1}n||(a._cells=[...a._cells])}else{let u=i==="header"?"th":"td";s||a.localName==="vaadin-grid-column-group"?(c=a[`_${i}Cell`],c||(c=this._createCell(u),a._onCellKeyDown&&c.addEventListener("keydown",a._onCellKeyDown.bind(a))),c._column=a,t.appendChild(c),a[`_${i}Cell`]=c):(a._emptyCells||(a._emptyCells=[]),c=a._emptyCells.find(p=>p._vacant)||this._createCell(u),c._column=a,t.appendChild(c),a._emptyCells.indexOf(c)===-1&&a._emptyCells.push(c)),$(c,"cell",!0),$(c,`${i}-cell`,!0)}c._content.parentElement||o.appendChild(c._content),c._vacant=!1,c._column=a}),i!=="body"&&this.__debounceUpdateHeaderFooterRowVisibility(t),this.appendChild(o),this._frozenCellsChanged(),this._updateFirstAndLastColumnForRow(t)}__debounceUpdateHeaderFooterRowVisibility(t){t.__debounceUpdateHeaderFooterRowVisibility=w.debounce(t.__debounceUpdateHeaderFooterRowVisibility,T,()=>this.__updateHeaderFooterRowVisibility(t))}__updateHeaderFooterRowVisibility(t){if(!t)return;let e=Array.from(t.children).filter(i=>{let s=i._column;if(s._emptyCells&&s._emptyCells.indexOf(i)>-1)return!1;if(t.parentElement===this.$.header){if(s.headerRenderer)return!0;if(s.header===null)return!1;if(s.path||s.header!==void 0)return!0}else if(s.footerRenderer)return!0;return!1});t.hidden!==!e.length&&(t.hidden=!e.length),t.parentElement===this.$.header&&(this.$.table.toggleAttribute("has-header",this.$.header.querySelector("tr:not([hidden])")),this.__updateHeaderFooterRowParts("header")),t.parentElement===this.$.footer&&(this.$.table.toggleAttribute("has-footer",this.$.footer.querySelector("tr:not([hidden])")),this.__updateHeaderFooterRowParts("footer")),this._resetKeyboardNavigation(),this.__a11yUpdateGridSize(this.size,this._columnTree,this.__emptyState)}__updateVirtualizerElement(t,e){this._preventScrollerRotatingCellFocus(t,e),this._columnTree&&(t.index=e,this.__ensureRowItem(t),this.__ensureRowHierarchy(t),this.__updateRow(t))}_columnTreeChanged(t){this._renderColumnTree(t),this.__updateColumnsBodyContentHidden()}__updateRowOrderParts(t){pe(t,{first:t.index===0,last:t.index===this._flatSize-1,odd:t.index%2!==0,even:t.index%2===0})}__updateRowStateParts(t,{item:e,expanded:i,selected:s,detailsOpened:n}){pe(t,{expanded:i,collapsed:this.__isRowExpandable(t),selected:s,nonselectable:this.__isItemSelectable(e)===!1,"details-opened":n})}__computeEmptyState(t,e){return t===0&&e}_renderColumnTree(t){for(z(this.$.items,e=>{this.__initRow(e,t[t.length-1],"body",!1,!0),this.__updateRow(e)});this.$.header.children.length<t.length;){let e=document.createElement("tr");e.setAttribute("role","row"),e.setAttribute("tabindex","-1"),$(e,"row",!0),$(e,"header-row",!0),this.$.header.appendChild(e);let i=document.createElement("tr");i.setAttribute("role","row"),i.setAttribute("tabindex","-1"),$(i,"row",!0),$(i,"footer-row",!0),this.$.footer.appendChild(i)}for(;this.$.header.children.length>t.length;)this.$.header.removeChild(this.$.header.firstElementChild),this.$.footer.removeChild(this.$.footer.firstElementChild);z(this.$.header,(e,i)=>{this.__initRow(e,t[i],"header",i===t.length-1)}),z(this.$.footer,(e,i)=>{this.__initRow(e,t[t.length-1-i],"footer",i===0)}),this.__initRow(this.$.sizer,t[t.length-1]),this.__updateHeaderFooterRowParts("header"),this.__updateHeaderFooterRowParts("footer"),this._resizeHandler(),this._frozenCellsChanged(),this._updateFirstAndLastColumn(),this._resetKeyboardNavigation(),this.__a11yUpdateHeaderRows(),this.__a11yUpdateFooterRows(),this.generateCellPartNames(),this.__updateHeaderAndFooter()}__updateHeaderFooterRowParts(t){let e=[...this.$[t].querySelectorAll("tr:not([hidden])")];[...this.$[t].children].forEach(i=>{$(i,`first-${t}-row`,i===e.at(0)),$(i,`last-${t}-row`,i===e.at(-1)),V(i).forEach(s=>{$(s,`first-${t}-row-cell`,i===e.at(0)),$(s,`last-${t}-row-cell`,i===e.at(-1))})})}__updateRowLoading(t,e){let i=V(t);ut(t,"loading",e),ht(i,"loading-row-cell",e),e&&this._generateCellPartNames(t)}__updateRow(t){this.__a11yUpdateRowRowindex(t),this.__updateRowOrderParts(t);let e=this.__getRowItem(t);if(e)this.__updateRowLoading(t,!1);else{this.__updateRowLoading(t,!0);return}t._item=e;let i=this.__getRowModel(t);this._toggleDetailsCell(t,i.detailsOpened),this.__a11yUpdateRowLevel(t,i.level),this.__a11yUpdateRowSelected(t,i.selected),this.__updateRowStateParts(t,i),this._generateCellPartNames(t,i),this._filterDragAndDrop(t,i),this.__updateDragSourceParts(t,i),z(t,s=>{if(!(s._column&&!s._column.isConnected)&&s._renderer){let n=s._column||this;s._renderer.call(n,s._content,n,i)}}),this._updateDetailsCellHeight(t),this.__a11yUpdateRowExpanded(t,i.expanded)}_resizeHandler(){this._updateDetailsCellHeights(),this.__updateHorizontalScrollPosition()}__getRowModel(t){return{index:t.index,item:t._item,level:this.__getRowLevel(t),expanded:this._isExpanded(t._item),selected:this._isSelected(t._item),hasChildren:this._hasChildren(t._item),detailsOpened:!!this.rowDetailsRenderer&&this._isDetailsOpened(t._item)}}_showTooltip(t){if(this._tooltipController.node?.isConnected){let i=t.target;if(!this.__isCellFullyVisible(i))return;this._tooltipController.setTarget(i),this._tooltipController.setContext(this.getEventContext(t)),this._tooltipController.open({focus:t.type==="focusin",hover:t.type==="mouseenter"})}}__isCellFullyVisible(t){if(t.hasAttribute("frozen")||t.hasAttribute("frozen-to-end"))return!0;let{left:e,right:i}=this.getBoundingClientRect(),s=[...t.parentNode.children].find(a=>a.hasAttribute("last-frozen"));if(s){let a=s.getBoundingClientRect();e=this.__isRTL?e:a.right,i=this.__isRTL?a.left:i}let n=[...t.parentNode.children].find(a=>a.hasAttribute("first-frozen-to-end"));if(n){let a=n.getBoundingClientRect();e=this.__isRTL?a.right:e,i=this.__isRTL?i:a.left}let o=t.getBoundingClientRect();return o.left>=e&&o.right<=i}_hideTooltip(t){this._tooltipController.close(t)}requestContentUpdate(){this.__updateHeaderAndFooter(),this.__updateVisibleRows()}__updateHeaderAndFooter(){(this._columnTree||[]).forEach(t=>{t.forEach(e=>{e._renderHeaderAndFooter&&e._renderHeaderAndFooter()})})}__updateVisibleRows(t,e){this.__virtualizer?.update(t,e)}__updateMinHeight(){let e=this.$.header.clientHeight,i=this.$.footer.clientHeight,s=this.$.table.offsetHeight-this.$.table.clientHeight,n=e+36+i+s;this.__minHeightStyleSheet||(this.__minHeightStyleSheet=new CSSStyleSheet,this.shadowRoot.adoptedStyleSheets.push(this.__minHeightStyleSheet)),this.__minHeightStyleSheet.replaceSync(`:host { --_grid-min-height: ${n}px; }`)}};var ks=class extends Un(M(A(C(k(b))))){static get is(){return"vaadin-grid"}static get styles(){return _n}render(){return h`
      <div
        id="scroller"
        ?safari="${this._safari}"
        ?ios="${this._ios}"
        ?loading="${this.loading}"
        ?column-reordering-allowed="${this.columnReorderingAllowed}"
        ?empty-state="${this.__emptyState}"
      >
        <table
          id="table"
          role="treegrid"
          aria-multiselectable="true"
          tabindex="0"
          aria-label="${ne(this.accessibleName)}"
        >
          <caption id="sizer" part="row"></caption>
          <thead id="header" role="rowgroup"></thead>
          <tbody id="items" role="rowgroup"></tbody>
          <tbody id="emptystatebody">
            <tr id="emptystaterow">
              <td part="empty-state" class="empty-state" id="emptystatecell" tabindex="0">
                <slot name="empty-state" id="emptystateslot"></slot>
              </td>
            </tr>
          </tbody>
          <tfoot id="footer" role="rowgroup"></tfoot>
        </table>

        <div part="reorder-ghost" class="reorder-ghost"></div>
      </div>

      <slot name="tooltip"></slot>

      <div id="focusexit" tabindex="0"></div>
    `}};x(ks);var qn=m`
  :host {
    display: inline-flex;
    max-width: 100%;
    pointer-events: none;
  }

  /* Don't expand/collapse when clicking #level-spacer */
  [part],
  slot {
    pointer-events: auto;
  }

  :host([hidden]) {
    display: none !important;
  }

  :host(:not([leaf])) {
    cursor: var(--vaadin-clickable-cursor);
  }

  #level-spacer,
  [part='toggle'] {
    flex: none;
  }

  #level-spacer {
    width: calc(var(--_level, 0) * var(--vaadin-grid-tree-toggle-level-offset, 16px));
  }

  /* Baseline alignment */
  #level-spacer::before {
    content: '\\2003' / '';
    display: inline-block;
    width: 0;
  }

  [part='toggle'] {
    margin-inline-end: var(--vaadin-gap-s);
  }

  [part='toggle']::before {
    content: '';
    display: block;
    width: var(--vaadin-icon-size, 1lh);
    height: var(--vaadin-icon-size, 1lh);
    background: currentColor;
    mask: var(--_vaadin-icon-chevron-down) 50% / var(--vaadin-icon-visual-size, 100%) no-repeat;
  }

  :host(:not([expanded])) [part='toggle']::before {
    rotate: -90deg;
  }

  :host(:not([expanded]):dir(rtl)) [part='toggle']::before {
    rotate: 90deg;
  }

  @media (prefers-reduced-motion: no-preference) {
    [part='toggle']::before {
      transition: var(--_non-focused-row-none, rotate 120ms);
    }
  }

  :host([leaf]) [part='toggle'] {
    visibility: hidden;
  }

  slot {
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    flex: 1;
  }

  @media (forced-colors: active) {
    [part='toggle']::before {
      background: CanvasText;
    }
  }
`;var Wn=r=>class extends r{static get properties(){return{level:{type:Number,value:0,observer:"_levelChanged",sync:!0},leaf:{type:Boolean,value:!1,reflectToAttribute:!0},expanded:{type:Boolean,value:!1,reflectToAttribute:!0,notify:!0,sync:!0}}}constructor(){super(),this.addEventListener("click",t=>this._onClick(t))}_onClick(t){this.leaf||xs(t.target)||t.target instanceof HTMLLabelElement||(t.preventDefault(),this.expanded=!this.expanded)}_levelChanged(t){let e=Number(t).toString();this.style.setProperty("--_level",e)}};var As=class extends Wn(A(P(C(k(b))))){static get is(){return"vaadin-grid-tree-toggle"}static get styles(){return qn}render(){return h`
      <span id="level-spacer"></span>
      <span part="toggle"></span>
      <slot></slot>
    `}};x(As);var Gn=m`
  :host {
    display: block;
    width: 100%; /* prevent collapsing inside non-stretching column flex */
    height: var(--vaadin-progress-bar-height, 0.5lh);
    contain: layout size;
  }

  :host([hidden]) {
    display: none !important;
  }

  [part='bar'] {
    box-sizing: border-box;
    height: 100%;
    --_padding: var(--vaadin-progress-bar-padding, 0px);
    padding: var(--_padding);
    background: var(--vaadin-progress-bar-background, var(--vaadin-background-container));
    border-radius: var(--vaadin-progress-bar-border-radius, var(--vaadin-radius-m));
    border: var(--vaadin-progress-bar-border-width, 1px) solid
      var(--vaadin-progress-bar-border-color, var(--vaadin-border-color-secondary));
  }

  [part='value'] {
    box-sizing: border-box;
    height: 100%;
    width: calc(var(--vaadin-progress-value) * 100%);
    background: var(--vaadin-progress-bar-value-background, var(--vaadin-border-color));
    border-radius: calc(
      var(--vaadin-progress-bar-border-radius, var(--vaadin-radius-m)) - var(
          --vaadin-progress-bar-border-width,
          1px
        ) - var(--_padding)
    );
    transition: width 150ms;
  }

  /* Indeterminate progress */
  :host([indeterminate]) [part='value'] {
    --_w-min: clamp(8px, 5%, 16px);
    --_w-max: clamp(16px, 20%, 128px);
    animation: indeterminate var(--vaadin-progress-bar-animation-duration, 1s) linear infinite alternate;
    width: var(--_w-min);
  }

  :host([indeterminate][aria-valuenow]) [part='value'] {
    animation-delay: 150ms;
  }

  @keyframes indeterminate {
    0% {
      animation-timing-function: ease-in;
    }

    20% {
      margin-inline-start: 0%;
      width: var(--_w-max);
    }

    50% {
      margin-inline-start: calc(50% - var(--_w-max) / 2);
    }

    80% {
      width: var(--_w-max);
      margin-inline-start: calc(100% - var(--_w-max));
      animation-timing-function: ease-out;
    }

    100% {
      width: var(--_w-min);
      margin-inline-start: calc(100% - var(--_w-min));
    }
  }

  @keyframes indeterminate-reduced {
    100% {
      opacity: 0.2;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    [part='value'] {
      transition: none;
    }

    :host([indeterminate]) [part='value'] {
      width: 25%;
      animation: indeterminate-reduced 2s linear infinite alternate;
    }
  }

  @media (forced-colors: active) {
    [part='bar'] {
      border-width: max(1px, var(--vaadin-progress-bar-border-width));
    }

    [part='value'] {
      background: CanvasText !important;
    }
  }
`;var Kn=r=>class extends r{static get properties(){return{value:{type:Number,observer:"_valueChanged"},min:{type:Number,value:0,observer:"_minChanged"},max:{type:Number,value:1,observer:"_maxChanged"},indeterminate:{type:Boolean,value:!1,reflectToAttribute:!0}}}static get observers(){return["_normalizedValueChanged(value, min, max)"]}ready(){super.ready(),this.setAttribute("role","progressbar")}_normalizedValueChanged(e,i,s){let n=this._normalizeValue(e,i,s);this.style.setProperty("--vaadin-progress-value",n)}_valueChanged(e){this.setAttribute("aria-valuenow",e)}_minChanged(e){this.setAttribute("aria-valuemin",e)}_maxChanged(e){this.setAttribute("aria-valuemax",e)}_normalizeValue(e,i,s){let n;return!e&&e!==0?n=0:i>=s?n=1:(n=(e-i)/(s-i),n=Math.min(Math.max(n,0),1)),n}};var $s=class extends Kn(M(A(C(k(b))))){static get is(){return"vaadin-progress-bar"}static get styles(){return Gn}render(){return h`
      <div part="bar">
        <div part="value"></div>
      </div>
    `}};x($s);var Yn=m`
  :host {
    display: flex;
    align-items: center;
    --_radius: var(--vaadin-input-field-border-radius, var(--vaadin-radius-m));
    border-radius:
      /* See https://developer.mozilla.org/en-US/docs/Web/CSS/border-radius */
      var(--vaadin-input-field-top-start-radius, var(--_radius))
      var(--vaadin-input-field-top-end-radius, var(--_radius))
      var(--vaadin-input-field-bottom-end-radius, var(--_radius))
      var(--vaadin-input-field-bottom-start-radius, var(--_radius));
    border: var(--vaadin-input-field-border-width, 1px) solid
      var(--vaadin-input-field-border-color, var(--vaadin-border-color));
    box-sizing: border-box;
    cursor: text;
    padding: var(
      --vaadin-input-field-padding,
      var(--vaadin-padding-block-container) var(--vaadin-padding-inline-container)
    );
    gap: var(--vaadin-input-field-gap, var(--vaadin-gap-s));
    background: var(--vaadin-input-field-background, var(--vaadin-background-color));
    color: var(--vaadin-input-field-value-color, var(--vaadin-text-color));
    font-size: var(--vaadin-input-field-value-font-size, inherit);
    line-height: var(--vaadin-input-field-value-line-height, inherit);
    font-weight: var(--vaadin-input-field-value-font-weight, 400);
  }

  :host([dir='rtl']) {
    --_radius: var(--vaadin-input-field-border-radius, var(--vaadin-radius-m));
    border-radius:
      /* Don't use logical props, see https://github.com/vaadin/vaadin-time-picker/issues/145 */
      var(--vaadin-input-field-top-end-radius, var(--_radius))
      var(--vaadin-input-field-top-start-radius, var(--_radius))
      var(--vaadin-input-field-bottom-start-radius, var(--_radius))
      var(--vaadin-input-field-bottom-end-radius, var(--_radius));
  }

  :host([hidden]) {
    display: none !important;
  }

  /* Reset the native input styles */
  ::slotted(:is(input, textarea)) {
    appearance: none;
    align-self: stretch;
    box-sizing: border-box;
    flex: auto;
    white-space: nowrap;
    overflow: hidden;
    width: 100%;
    height: auto;
    outline: none;
    margin: 0;
    padding: 0;
    border: 0;
    border-radius: 0;
    min-width: 0;
    font: inherit;
    font-size: 1em;
    color: inherit;
    background: transparent;
    cursor: inherit;
    text-align: inherit;
    caret-color: var(--vaadin-input-field-value-color);
  }

  ::slotted(*) {
    flex: none;
  }

  slot[name$='fix'] {
    cursor: auto;
  }

  ::slotted(:is(input, textarea))::placeholder {
    /* Use ::slotted(:is(input, textarea):placeholder-shown) to style the placeholder */
    /* because ::slotted(...)::placeholder does not work in Safari. */
    font: inherit;
    color: inherit;
  }

  ::slotted(:is(input, textarea):placeholder-shown) {
    color: var(--vaadin-input-field-placeholder-color, var(--vaadin-text-color-secondary));
  }

  :host(:focus-within) {
    outline: var(--vaadin-focus-ring-width) solid var(--vaadin-focus-ring-color);
    outline-offset: calc(var(--vaadin-input-field-border-width, 1px) * -1);
  }

  :host([invalid]) {
    --vaadin-input-field-border-color: var(--vaadin-input-field-error-color, var(--vaadin-text-color));
  }

  :host([readonly]) {
    border-style: dashed;
  }

  :host([readonly]:focus-within) {
    outline-style: dashed;
    --vaadin-input-field-border-color: transparent;
  }

  :host([disabled]) {
    --vaadin-input-field-value-color: var(--vaadin-input-field-disabled-text-color, var(--vaadin-text-color-disabled));
    --vaadin-input-field-background: var(
      --vaadin-input-field-disabled-background,
      var(--vaadin-background-container-strong)
    );
    --vaadin-input-field-border-color: transparent;
  }

  :host([theme~='align-start']) slot:not([name])::slotted(*) {
    text-align: start;
  }

  :host([theme~='align-center']) slot:not([name])::slotted(*) {
    text-align: center;
  }

  :host([theme~='align-end']) slot:not([name])::slotted(*) {
    text-align: end;
  }

  :host([theme~='align-left']) slot:not([name])::slotted(*) {
    text-align: left;
  }

  :host([theme~='align-right']) slot:not([name])::slotted(*) {
    text-align: right;
  }

  @media (forced-colors: active) {
    :host {
      --vaadin-input-field-background: Field;
      --vaadin-input-field-value-color: FieldText;
      --vaadin-input-field-placeholder-color: GrayText;
    }

    :host([disabled]) {
      --vaadin-input-field-value-color: GrayText;
      --vaadin-icon-color: GrayText;
    }
  }
`;var Ts=class extends A(P(C(k(b)))){static get is(){return"vaadin-input-container"}static get styles(){return Yn}static get properties(){return{disabled:{type:Boolean,reflectToAttribute:!0},readonly:{type:Boolean,reflectToAttribute:!0},invalid:{type:Boolean,reflectToAttribute:!0}}}render(){return h`
      <slot name="prefix"></slot>
      <slot></slot>
      <slot name="suffix"></slot>
    `}ready(){super.ready(),this.addEventListener("pointerdown",t=>{t.target===this&&t.preventDefault()}),this.addEventListener("click",t=>{t.target===this&&this.shadowRoot.querySelector("slot:not([name])").assignedNodes({flatten:!0}).forEach(e=>e.focus&&e.focus())})}};x(Ts);var Jn=m`
  :host {
    align-items: center;
    border-radius: var(--vaadin-item-border-radius, var(--vaadin-radius-m));
    box-sizing: border-box;
    cursor: var(--vaadin-clickable-cursor);
    display: flex;
    column-gap: var(--vaadin-item-gap, var(--vaadin-gap-s));
    height: var(--vaadin-item-height, auto);
    padding: var(--vaadin-item-padding, var(--vaadin-padding-block-container) var(--vaadin-padding-inline-container));
    -webkit-tap-highlight-color: transparent;
  }

  :host([focus-ring]) {
    outline: var(--vaadin-focus-ring-width) solid var(--vaadin-focus-ring-color);
    outline-offset: calc(var(--vaadin-focus-ring-width) / -1);
  }

  :host([disabled]) {
    cursor: var(--vaadin-disabled-cursor);
    opacity: 0.5;
    pointer-events: var(--_vaadin-item-disabled-pointer-events, none);
  }

  :host([hidden]) {
    display: none !important;
  }

  [part='checkmark'] {
    color: var(--vaadin-item-checkmark-color, inherit);
    display: var(--vaadin-item-checkmark-display, none);
    visibility: hidden;
  }

  [part='checkmark']::before {
    content: '';
    display: block;
    background: currentColor;
    height: var(--vaadin-icon-size, 1lh);
    mask: var(--_vaadin-icon-checkmark) 50% / var(--vaadin-icon-visual-size, 100%) no-repeat;
    width: var(--vaadin-icon-size, 1lh);
  }

  :host([selected]) [part='checkmark'] {
    visibility: visible;
  }

  [part='content'] {
    flex: 1;
    display: flex;
    align-items: center;
    column-gap: inherit;
    justify-content: var(--vaadin-item-text-align, start);
  }

  @media (forced-colors: active) {
    [part='checkmark']::before {
      background: CanvasText;
    }
  }
`;var Xn=r=>class extends De(ze(r)){static get properties(){return{_hasVaadinItemMixin:{value:!0},selected:{type:Boolean,value:!1,reflectToAttribute:!0,observer:"_selectedChanged",sync:!0},_value:String}}get _activeKeys(){return["Enter"," "]}get value(){return this._value??this.textContent.trim()}set value(e){this._value=e}ready(){super.ready();let e=this.getAttribute("value");e!==null&&(this.value=e),this.__shouldAllowFocusWhenDisabled()&&this.style.setProperty("--_vaadin-item-disabled-pointer-events","auto")}focus(e){this.disabled&&!this.__shouldAllowFocusWhenDisabled()||super.focus(e)}_shouldSetActive(e){return!this.disabled&&!(e.type==="keydown"&&e.defaultPrevented)}_selectedChanged(e){this.setAttribute("aria-selected",e)}_disabledChanged(e){super._disabledChanged(e),e&&(this.selected=!1,this.__shouldAllowFocusWhenDisabled()||this.blur())}_onKeyDown(e){super._onKeyDown(e),this._activeKeys.includes(e.key)&&!e.defaultPrevented&&(e.preventDefault(),this.click())}__shouldAllowFocusWhenDisabled(){return!1}};var Is=class extends Xn(A(P(C(k(b))))){static get is(){return"vaadin-select-item"}static get styles(){return Jn}static get properties(){return{role:{type:String,value:"option",reflectToAttribute:!0}}}render(){return h`
      <span part="checkmark" aria-hidden="true"></span>
      <div part="content">
        <slot></slot>
      </div>
    `}};x(Is);var Qn=r=>class extends J(r){get focused(){return(this._getItems()||[]).find(Le)}get _vertical(){return!0}get _tabNavigation(){return!1}focus(e){let i=this._getFocusableIndex();i>=0&&this._focus(i,e)}_getFocusableIndex(){let e=this._getItems();return Array.isArray(e)?this._getAvailableIndex(e,0,null,i=>!re(i)):-1}_getItems(){return Array.from(this.children)}_onKeyDown(e){if(super._onKeyDown(e),e.metaKey||e.ctrlKey)return;let{key:i,shiftKey:s}=e,n=this._getItems()||[],o=n.indexOf(this.focused),a,l,c=!this._vertical&&this.getAttribute("dir")==="rtl"?-1:1;this.__isPrevKeyPressed(i,s)?(l=-c,a=o-c):this.__isNextKeyPressed(i,s)?(l=c,a=o+c):i==="Home"?(l=1,a=0):i==="End"&&(l=-1,a=n.length-1),a=this._getAvailableIndex(n,a,l,u=>!re(u)),!(this._tabNavigation&&i==="Tab"&&(a>o&&e.shiftKey||a<o&&!e.shiftKey||a===o))&&a>=0&&(e.preventDefault(),this._focus(a,{focusVisible:!0,preventScroll:!0},!0))}__isPrevKeyPressed(e,i){return this._vertical?e==="ArrowUp":e==="ArrowLeft"||this._tabNavigation&&e==="Tab"&&i}__isNextKeyPressed(e,i){return this._vertical?e==="ArrowDown":e==="ArrowRight"||this._tabNavigation&&e==="Tab"&&!i}_focus(e,i,s=!1){let n=this._getItems();this._focusItem(n[e],i,s)}_focusItem(e,i){e&&e.focus(i)}_getAvailableIndex(e,i,s,n){let o=e.length,a=i;for(let l=0;typeof a=="number"&&l<o;l+=1,a+=s||1){a<0?a=o-1:a>=o&&(a=0);let d=e[a];if(this._isItemFocusable(d)&&this.__isMatchingItem(d,n))return a}return-1}__isMatchingItem(e,i){return typeof i=="function"?i(e):!0}_isItemFocusable(e){return!e.hasAttribute("disabled")}};var Zn=r=>class extends Qn(r){static get properties(){return{disabled:{type:Boolean,value:!1,reflectToAttribute:!0},selected:{type:Number,reflectToAttribute:!0,notify:!0,sync:!0},orientation:{type:String,reflectToAttribute:!0,value:""},items:{type:Array,readOnly:!0,notify:!0},_searchBuf:{type:String,value:""}}}static get observers(){return["_enhanceItems(items, orientation, selected, disabled)"]}get _isRTL(){return!this._vertical&&this.getAttribute("dir")==="rtl"}get _scrollerElement(){return console.warn(`Please implement the '_scrollerElement' property in <${this.localName}>`),this}get _vertical(){return this.orientation!=="horizontal"}focus(e){this._observer&&this._observer.flush();let i=Array.isArray(this.items)?this.items:[],s=this._getAvailableIndex(i,0,null,n=>n.tabIndex===0&&!re(n));s>=0?this._focus(s,e):super.focus(e)}ready(){super.ready(),this.addEventListener("click",i=>this._onClick(i));let e=this.shadowRoot.querySelector("slot:not([name])");this._observer=new G(e,()=>{this._setItems(this._filterItems([...this.children]))})}_getItems(){return this.items}_enhanceItems(e,i,s,n){if(!n&&e){this.setAttribute("aria-orientation",i||"vertical"),e.forEach(a=>{i?a.setAttribute("orientation",i):a.removeAttribute("orientation")}),this._setFocusable(s<0||!s?0:s);let o=e[s];e.forEach(a=>{a.selected=a===o}),o&&!o.disabled&&this._scrollToItem(s)}}_filterItems(e){return e.filter(i=>i._hasVaadinItemMixin)}_onClick(e){if(e.metaKey||e.shiftKey||e.ctrlKey||e.defaultPrevented)return;let i=this._filterItems(e.composedPath())[0],s;i&&!i.disabled&&(s=this.items.indexOf(i))>=0&&(this.selected=s)}_searchKey(e,i){this._searchReset=w.debounce(this._searchReset,O.after(500),()=>{this._searchBuf=""}),this._searchBuf+=i.toLowerCase(),this.items.some(n=>this.__isMatchingKey(n))||(this._searchBuf=i.toLowerCase());let s=this._searchBuf.length===1?e+1:e;return this._getAvailableIndex(this.items,s,1,n=>this.__isMatchingKey(n)&&getComputedStyle(n).display!=="none")}__isMatchingKey(e){return e.textContent.replace(/[^\p{L}\p{Nd}]/gu,"").toLowerCase().startsWith(this._searchBuf)}_onKeyDown(e){if(e.metaKey||e.ctrlKey)return;let i=e.key,s=this.items.indexOf(this.focused);if(/[\p{L}\p{Nd}]/u.test(i)&&i.length===1){let n=this._searchKey(s,i);n>=0&&this._focus(n);return}super._onKeyDown(e)}_setFocusable(e){e=this._getAvailableIndex(this.items,e,1);let i=this.items[e];this.items.forEach(s=>{s.tabIndex=s===i?0:-1})}_focus(e,i){this.items.forEach((s,n)=>{s.focused=n===e}),this._setFocusable(e),this._scrollToItem(e),super._focus(e,i??{preventScroll:!0})}_scrollToItem(e){let i=this._getItems()[e];i&&i.scrollIntoView({block:"nearest",inline:"nearest"})}_scroll(e){if(this._vertical)this._scrollerElement.scrollTop+=e;else{let i=this.getAttribute("dir")||"ltr",s=pi(this._scrollerElement,i)+e;zn(this._scrollerElement,i,s)}}_isItemFocusable(e){return e.disabled&&e.__shouldAllowFocusWhenDisabled?e.__shouldAllowFocusWhenDisabled():super._isItemFocusable(e)}};var eo=m`
  :host {
    --vaadin-item-checkmark-display: block;
    display: flex;
  }

  :host([hidden]) {
    display: none !important;
  }

  [part='items'] {
    height: 100%;
    overflow-y: auto;
    width: 100%;
  }

  [part='items'] ::slotted(hr) {
    border-color: var(--vaadin-divider-color, var(--vaadin-border-color-secondary));
    border-width: 0 0 1px;
    margin: 4px 8px;
    margin-inline-start: calc(var(--vaadin-icon-size, 1lh) + var(--vaadin-item-gap, var(--vaadin-gap-s)) + 8px);
  }
`;var Rs=class extends Zn(A(P(C(k(b))))){static get is(){return"vaadin-select-list-box"}static get styles(){return eo}static get properties(){return{orientation:{readOnly:!0}}}get _scrollerElement(){return this.shadowRoot.querySelector('[part="items"]')}render(){return h`
      <div part="items">
        <slot></slot>
      </div>
    `}ready(){super.ready(),this.setAttribute("role","listbox")}};x(Rs);var to=m`
  :host {
    align-items: flex-start;
    justify-content: flex-start;
  }

  [part='overlay'] {
    min-width: var(--vaadin-select-overlay-width, var(--_vaadin-select-overlay-default-width));
  }

  [part='content'] {
    padding: var(--vaadin-item-overlay-padding, 4px);
  }

  [part='backdrop'] {
    background: transparent;
  }
`;var Ps={start:"top",end:"bottom"},Ms={start:"left",end:"right"},io=new ResizeObserver(r=>{setTimeout(()=>{r.forEach(t=>{t.target.__overlay&&t.target.__overlay._updatePosition()})})}),so=r=>class extends r{static get properties(){return{positionTarget:{type:Object,value:null,sync:!0},horizontalAlign:{type:String,value:"start",sync:!0},verticalAlign:{type:String,value:"top",sync:!0},noHorizontalOverlap:{type:Boolean,value:!1,sync:!0},noVerticalOverlap:{type:Boolean,value:!1,sync:!0},requiredVerticalSpace:{type:Number,value:0,sync:!0}}}constructor(){super(),this._hasOverlayPositionMixin=!0,this.__onScroll=this.__onScroll.bind(this),this._updatePosition=this._updatePosition.bind(this)}connectedCallback(){super.connectedCallback(),this.opened&&this.__addUpdatePositionEventListeners()}disconnectedCallback(){super.disconnectedCallback(),this.__removeUpdatePositionEventListeners()}updated(e){if(super.updated(e),e.has("positionTarget")){let s=e.get("positionTarget");this.__oldContentWidth=void 0,this.__oldContentHeight=void 0,(!this.positionTarget&&s||this.positionTarget&&!s&&this.__margins)&&this.__resetPosition()}(e.has("opened")||e.has("positionTarget"))&&this.__updatePositionSettings(this.opened,this.positionTarget),["horizontalAlign","verticalAlign","noHorizontalOverlap","noVerticalOverlap","requiredVerticalSpace"].some(s=>e.has(s))&&this._updatePosition()}__addUpdatePositionEventListeners(){window.visualViewport.addEventListener("resize",this._updatePosition),window.visualViewport.addEventListener("scroll",this.__onScroll,!0),this.__positionTargetAncestorRootNodes=ur(this.positionTarget),this.__positionTargetAncestorRootNodes.forEach(e=>{e.addEventListener("scroll",this.__onScroll,!0)}),this.positionTarget&&(this.__observePositionTargetMove=sn(this.positionTarget,()=>{this._updatePosition()}))}__removeUpdatePositionEventListeners(){window.visualViewport.removeEventListener("resize",this._updatePosition),window.visualViewport.removeEventListener("scroll",this.__onScroll,!0),this.__positionTargetAncestorRootNodes&&(this.__positionTargetAncestorRootNodes.forEach(e=>{e.removeEventListener("scroll",this.__onScroll,!0)}),this.__positionTargetAncestorRootNodes=null),this.__observePositionTargetMove&&(this.__observePositionTargetMove(),this.__observePositionTargetMove=null)}__updatePositionSettings(e,i){if(this.__removeUpdatePositionEventListeners(),i&&(i.__overlay=null,io.unobserve(i),e&&(this.__addUpdatePositionEventListeners(),i.__overlay=this,io.observe(i))),e){let s=getComputedStyle(this);this.__margins||(this.__margins={},["top","bottom","left","right"].forEach(n=>{this.__margins[n]=parseInt(s[n],10)})),this._updatePosition(),requestAnimationFrame(()=>this._updatePosition())}}__onScroll(e){e.target instanceof Node&&this._deepContains(e.target)||this._updatePosition()}__resetPosition(){this.__margins=null,Object.assign(this.style,{justifyContent:"",alignItems:"",top:"",bottom:"",left:"",right:""}),L(this,"bottom-aligned",!1),L(this,"top-aligned",!1),L(this,"end-aligned",!1),L(this,"start-aligned",!1)}_updatePosition(){if(!this.positionTarget||!this.opened||!this.__margins)return;let e=this.positionTarget.getBoundingClientRect();if(e.width===0&&e.height===0&&this.opened){this.opened=!1;return}let i=this.__shouldAlignStartVertically(e);this.style.justifyContent=i?"flex-start":"flex-end";let s=this.__isRTL,n=this.__shouldAlignStartHorizontally(e,s),o=!s&&n||s&&!n;this.style.alignItems=o?"flex-start":"flex-end";let a=this.getBoundingClientRect(),l=this.__calculatePositionInOneDimension(e,a,this.noVerticalOverlap,Ps,this,i),d=this.__calculatePositionInOneDimension(e,a,this.noHorizontalOverlap,Ms,this,n);Object.assign(this.style,l,d),L(this,"bottom-aligned",!i),L(this,"top-aligned",i),L(this,"end-aligned",!o),L(this,"start-aligned",o)}__shouldAlignStartHorizontally(e,i){let s=Math.max(this.__oldContentWidth||0,this.$.overlay.offsetWidth);this.__oldContentWidth=this.$.overlay.offsetWidth;let n=Math.min(window.innerWidth,document.documentElement.clientWidth),o=!i&&this.horizontalAlign==="start"||i&&this.horizontalAlign==="end";return this.__shouldAlignStart(e,s,n,this.__margins,o,this.noHorizontalOverlap,Ms)}__shouldAlignStartVertically(e){let i=this.requiredVerticalSpace||Math.max(this.__oldContentHeight||0,this.$.overlay.offsetHeight);this.__oldContentHeight=this.$.overlay.offsetHeight;let s=Math.min(window.innerHeight,document.documentElement.clientHeight),n=this.verticalAlign==="top";return this.__shouldAlignStart(e,i,s,this.__margins,n,this.noVerticalOverlap,Ps)}__shouldAlignStart(e,i,s,n,o,a,l){let d=s-e[a?l.end:l.start]-n[l.end],c=e[a?l.start:l.end]-n[l.start],u=o?d:c,g=u>(o?c:d)||u>i;return o===g}__adjustBottomProperty(e,i,s){let n;if(e===i.end){if(i.end===Ps.end){let o=Math.min(window.innerHeight,document.documentElement.clientHeight);if(s>o&&this.__oldViewportHeight){let a=this.__oldViewportHeight-o;n=s-a}this.__oldViewportHeight=o}if(i.end===Ms.end){let o=Math.min(window.innerWidth,document.documentElement.clientWidth);if(s>o&&this.__oldViewportWidth){let a=this.__oldViewportWidth-o;n=s-a}this.__oldViewportWidth=o}}return n}__calculatePositionInOneDimension(e,i,s,n,o,a){let l=a?n.start:n.end,d=a?n.end:n.start,c=parseFloat(o.style[l]||getComputedStyle(o)[l]),u=this.__adjustBottomProperty(l,n,c),p=i[a?n.start:n.end]-e[s===a?n.end:n.start],g=u?`${u}px`:`${c+p*(a?-1:1)}px`;return{[l]:g,[d]:""}}};var ro=r=>class extends so(ri(P(r))){static get observers(){return["_updateOverlayWidth(opened, positionTarget)"]}ready(){super.ready(),this.restoreFocusOnClose=!0}get _contentRoot(){return this._rendererRoot}get _rendererRoot(){if(!this.__savedRoot){let e=document.createElement("div");e.setAttribute("slot","overlay"),this.owner.appendChild(e),this.__savedRoot=e}return this.__savedRoot}_shouldCloseOnOutsideClick(e){return!0}_mouseDownListener(e){super._mouseDownListener(e),e.preventDefault()}_getMenuElement(){return Array.from(this._rendererRoot.children).find(e=>e.localName!=="style")}_updateOverlayWidth(e,i){e&&i&&this.style.setProperty("--_vaadin-select-overlay-default-width",`${i.offsetWidth}px`)}requestContentUpdate(){if(super.requestContentUpdate(),this.owner){let e=this._getMenuElement();this.owner._assignMenuElement(e)}}};var Os=class extends ro(A(C(k(b)))){static get is(){return"vaadin-select-overlay"}static get styles(){return[ct,to]}render(){return h`
      <div id="backdrop" part="backdrop" ?hidden="${!this.withBackdrop}"></div>
      <div part="overlay" id="overlay">
        <div part="content" id="content">
          <slot></slot>
        </div>
      </div>
    `}updated(t){super.updated(t),t.has("renderer")&&this.requestContentUpdate()}};x(Os);var no=m`
  :host {
    min-height: 1lh;
    outline: none;
    overflow: hidden;
    white-space: nowrap;
    width: 100%;
    display: flex;
    align-items: center;
  }

  ::slotted(*) {
    padding: 0;
    cursor: inherit;
  }

  .vaadin-button-container,
  [part='label'] {
    display: contents;
  }

  :host([placeholder]) {
    color: var(--vaadin-input-field-placeholder-color, var(--vaadin-text-color-secondary));
  }

  :host([disabled]) {
    pointer-events: none;
  }
`;var Ds=class extends Ne(A(C(k(b)))){static get is(){return"vaadin-select-value-button"}static get styles(){return no}render(){return h`
      <div class="vaadin-button-container">
        <span part="label">
          <slot></slot>
        </span>
      </div>
    `}};x(Ds);var oo=m`
  [part$='button'] {
    color: var(--vaadin-input-field-button-text-color, var(--vaadin-text-color-secondary));
    cursor: var(--vaadin-clickable-cursor);
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
    -webkit-user-select: none;
    user-select: none;
    /* Ensure minimum click target (WCAG) */
    padding: max(0px, (24px - var(--vaadin-icon-size, 1lh)) / 2);
    margin: min(0px, (24px - var(--vaadin-icon-size, 1lh)) / -2);
  }

  /* Icon */
  [part$='button']::before {
    background: currentColor;
    content: '';
    display: block;
    height: var(--vaadin-icon-size, 1lh);
    width: var(--vaadin-icon-size, 1lh);
    mask-size: var(--vaadin-icon-visual-size, 100%);
    mask-position: 50%;
    mask-repeat: no-repeat;
  }

  :host(:is(:not([clear-button-visible][has-value]), [disabled], [readonly])) [part~='clear-button'] {
    display: none;
  }

  [part~='clear-button']::before {
    mask-image: var(--_vaadin-icon-cross);
  }

  :host(:is([readonly], [disabled])) [part$='button'] {
    color: var(--vaadin-text-color-disabled);
    cursor: var(--vaadin-disabled-cursor);
  }

  @media (forced-colors: active) {
    [part$='button']::before {
      background: CanvasText;
    }

    :host([disabled]) [part$='button'] {
      color: GrayText;
    }

    :host([disabled]) [part$='button']::before {
      background: GrayText;
    }
  }
`;var _i=[Wt,oo];var ao=m`
  :host {
    position: relative;
  }

  ::slotted([slot='value']) {
    flex: 1;
  }

  ::slotted(div[slot='overlay']) {
    display: contents;
  }

  :host(:not([focus-ring])) [part='input-field'] {
    outline: none;
  }

  :host([readonly]:not([focus-ring])) [part='input-field'] {
    --vaadin-input-field-border-color: inherit;
  }

  [part='input-field'],
  :host(:not([readonly])) ::slotted([slot='value']) {
    cursor: var(--vaadin-clickable-cursor);
  }

  [part~='toggle-button']::before {
    mask-image: var(--_vaadin-icon-chevron-down);
  }

  :host([readonly]) [part~='toggle-button'] {
    display: none;
  }

  :host([theme~='align-start']) {
    --vaadin-item-text-align: start;
  }

  :host([theme~='align-center']) {
    --vaadin-item-text-align: center;
  }

  :host([theme~='align-end']) {
    --vaadin-item-text-align: end;
  }

  :host([theme~='align-left']) {
    --vaadin-item-text-align: left;
  }

  :host([theme~='align-right']) {
    --vaadin-item-text-align: right;
  }

  :host([theme~='align-start']) ::slotted([slot='value']) {
    justify-content: start;
  }

  :host([theme~='align-center']) ::slotted([slot='value']) {
    justify-content: center;
  }

  :host([theme~='align-end']) ::slotted([slot='value']) {
    justify-content: end;
  }

  :host([theme~='align-left']) ::slotted([slot='value']) {
    justify-content: left;
  }

  :host([theme~='align-right']) ::slotted([slot='value']) {
    justify-content: right;
  }
`;var mi=class{constructor(t,e){this.query=t,this.callback=e,this._boundQueryHandler=this._queryHandler.bind(this)}hostConnected(){this._removeListener(),this._mediaQuery=window.matchMedia(this.query),this._addListener(),this._queryHandler(this._mediaQuery)}hostDisconnected(){this._removeListener()}_addListener(){this._mediaQuery&&this._mediaQuery.addListener(this._boundQueryHandler)}_removeListener(){this._mediaQuery&&this._mediaQuery.removeListener(this._boundQueryHandler),this._mediaQuery=null}_queryHandler(t){typeof this.callback=="function"&&this.callback(t.matches)}};var gi=class extends D{constructor(t){super(t,"value","vaadin-select-value-button",{initializer:(e,i)=>{i._setFocusElement(e),i.ariaTarget=e,i.stateTarget=e,e.setAttribute("aria-haspopup","listbox")}})}};var lo=r=>class extends ce(he(J(He(r)))){static get properties(){return{items:{type:Array,observer:"__itemsChanged"},opened:{type:Boolean,value:!1,notify:!0,observer:"_openedChanged",reflectToAttribute:!0,sync:!0},renderer:{type:Object},value:{type:String,value:"",notify:!0,observer:"_valueChanged",sync:!0},name:{type:String},placeholder:{type:String},readonly:{type:Boolean,value:!1,reflectToAttribute:!0},noVerticalOverlap:{type:Boolean,value:!1},_phone:Boolean,_phoneMediaQuery:{value:"(max-width: 450px), (max-height: 450px)"},_inputContainer:Object,_items:Object}}static get delegateAttrs(){return[...super.delegateAttrs,"invalid"]}static get observers(){return["_updateAriaExpanded(opened, focusElement)","_updateSelectedItem(value, _items, placeholder, focusElement)"]}constructor(){super(),this._itemId=`value-${this.localName}-${jt()}`,this._srLabelController=new Ve(this),this._srLabelController.slotName="sr-label"}disconnectedCallback(){super.disconnectedCallback(),this.opened=!1}ready(){super.ready(),this._inputContainer=this.shadowRoot.querySelector('[part~="input-field"]'),this._overlayElement=this.$.overlay,this._valueButtonController=new gi(this),this.addController(this._valueButtonController),this.addController(this._srLabelController),this.addController(new mi(this._phoneMediaQuery,e=>{this._phone=e})),this._tooltipController=new N(this),this._tooltipController.setPosition("top"),this._tooltipController.setAriaTarget(this.focusElement),this.addController(this._tooltipController)}updated(e){super.updated(e),e.has("_phone")&&this.toggleAttribute("phone",this._phone)}requestContentUpdate(){this._overlayElement&&this._overlayElement.requestContentUpdate()}_requiredChanged(e){super._requiredChanged(e),e===!1&&this._requestValidation()}__itemsChanged(e,i){(e||i)&&this.requestContentUpdate()}_assignMenuElement(e){e&&e!==this.__lastMenuElement&&(this._menuElement=e,this.__initMenuItems(e),e.addEventListener("items-changed",()=>{this.__initMenuItems(e)}),e.addEventListener("selected-changed",()=>this.__updateValueButton()),e.addEventListener("keydown",i=>this._onKeyDownInside(i),!0),e.addEventListener("click",i=>{let s=i.composedPath().find(n=>n._hasVaadinItemMixin);this.__dispatchChangePending=s?.value!==void 0&&s.value!==this.value,this.opened=!1},!0),this.__lastMenuElement=e),this._menuElement&&this._menuElement.items&&this._updateSelectedItem(this.value,this._menuElement.items)}__initMenuItems(e){e.items&&(this._items=e.items)}_valueChanged(e,i){this.toggleAttribute("has-value",!!e),i!==void 0&&!this.__dispatchChangePending&&this._requestValidation()}_onClick(e){this.disabled||(e.preventDefault(),this.opened=!this.readonly)}_onEscape(e){this.opened&&(e.stopPropagation(),this.opened=!1)}_onToggleMouseDown(e){e.preventDefault(),this.opened||this.focusElement.focus()}_onKeyDown(e){if(super._onKeyDown(e),!(e.altKey||e.shiftKey||e.ctrlKey||e.metaKey)&&e.target===this.focusElement&&!this.readonly&&!this.disabled&&!this.opened){if(/^(Enter|SpaceBar|\s|ArrowDown|Down|ArrowUp|Up)$/u.test(e.key))e.preventDefault(),this.opened=!0;else if(/[\p{L}\p{Nd}]/u.test(e.key)&&e.key.length===1){let s=this._menuElement.selected??-1,n=this._menuElement._searchKey(s,e.key);n>=0&&(this.__dispatchChangePending=!0,this._updateAriaLive(!0),this._menuElement.selected=n)}}}_onKeyDownInside(e){e.key==="Tab"&&(this.focusElement.setAttribute("tabindex","-1"),this._overlayElement.restoreFocusOnClose=!1,this.opened=!1,setTimeout(()=>{this.focusElement.setAttribute("tabindex","0"),this._overlayElement.restoreFocusOnClose=!0}))}_openedChanged(e,i){if(e){if(this.disabled||this.readonly){this.opened=!1;return}this._updateAriaLive(!1);let s=this.hasAttribute("focus-ring");this._openedWithFocusRing=s,s&&this.removeAttribute("focus-ring")}else i&&(this._openedWithFocusRing&&this.setAttribute("focus-ring",""),!this.__dispatchChangePending&&!this._keyboardActive&&this._requestValidation())}_updateAriaExpanded(e,i){i&&i.setAttribute("aria-expanded",e?"true":"false")}_updateAriaLive(e){this.focusElement&&(e?this.focusElement.setAttribute("aria-live","polite"):this.focusElement.removeAttribute("aria-live"))}__attachSelectedItem(e){let i,s=e.getAttribute("label");s?i=this.__createItemElement({label:s}):i=e.cloneNode(!0),i._sourceItem=e,this.__appendValueItemElement(i,this.focusElement),i.selected=!0}__createItemElement(e){let i=document.createElement(e.component||"vaadin-select-item");return e.label&&(i.textContent=e.label),e.value&&(i.value=e.value),e.disabled&&(i.disabled=e.disabled),e.className&&(i.className=e.className),i}__appendValueItemElement(e,i){i.appendChild(e),e.removeAttribute("tabindex"),e.removeAttribute("aria-selected"),e.removeAttribute("role"),e.removeAttribute("focused"),e.removeAttribute("focus-ring"),e.removeAttribute("active"),e.setAttribute("id",this._itemId)}_accessibleNameChanged(e){this._srLabelController.setLabel(e),this._setCustomAriaLabelledBy(e?this._srLabelController.defaultId:null)}_accessibleNameRefChanged(e){this._setCustomAriaLabelledBy(e)}_setCustomAriaLabelledBy(e){let i=this._getLabelIdWithItemId(e);this._fieldAriaController.setLabelId(i,!0)}_getLabelIdWithItemId(e){let s=(this._items?this._items[this._menuElement.selected]:!1)||this.placeholder?this._itemId:"";return e?`${e} ${s}`.trim():null}__updateValueButton(){let e=this.focusElement;if(!e)return;e.innerHTML="";let i=this._items?this._items[this._menuElement.selected]:void 0;if(e.removeAttribute("placeholder"),this._hasContent(i))this.__attachSelectedItem(i);else if(this.placeholder){let n=this.__createItemElement({label:this.placeholder});this.__appendValueItemElement(n,e),e.setAttribute("placeholder","")}!this._valueChanging&&i&&(this._selectedChanging=!0,this.value=i.value||"",this.__dispatchChangePending&&this.__dispatchChange(),delete this._selectedChanging);let s=i||this.placeholder?{newId:this._itemId}:{oldId:this._itemId};ue(e,"aria-labelledby",s),(this.accessibleName||this.accessibleNameRef)&&this._setCustomAriaLabelledBy(this.accessibleNameRef||this._srLabelController.defaultId)}_hasContent(e){if(!e)return!1;let i=!!(e.hasAttribute("label")?e.getAttribute("label"):e.textContent.trim()),s=e.childElementCount>0;return i||s}_updateSelectedItem(e,i,s){if(i){let n=e==null?e:e.toString();this._menuElement.selected=i.reduce((o,a,l)=>o===void 0&&a.value===n?l:o,void 0),this._selectedChanging||(this._valueChanging=!0,this.__updateValueButton(),delete this._valueChanging)}else s&&this.__updateValueButton()}_shouldRemoveFocus(e){return!this.contains(e.relatedTarget)}_setFocused(e){super._setFocused(e),!e&&document.hasFocus()&&this._requestValidation()}checkValidity(){return!this.required||this.readonly||!!this.value}__defaultRenderer(e,i){if(!this.items||this.items.length===0){e.textContent="";return}let s=e.firstElementChild;s||(s=document.createElement("vaadin-select-list-box"),e.appendChild(s)),s.textContent="",this.items.forEach(n=>{s.appendChild(this.__createItemElement(n))})}__dispatchChange(){this._requestValidation(),this.dispatchEvent(new CustomEvent("change",{bubbles:!0})),this.__dispatchChangePending=!1}};var Ls=class extends lo(M(A(C(k(b))))){static get is(){return"vaadin-select"}static get styles(){return[_i,Ot,ao]}render(){return h`
      <div class="vaadin-select-container">
        <div part="label" @click="${this._onClick}">
          <slot name="label"></slot>
          <span part="required-indicator" aria-hidden="true" @click="${this.focus}"></span>
        </div>

        <vaadin-input-container
          part="input-field"
          .readonly="${this.readonly}"
          .disabled="${this.disabled}"
          .invalid="${this.invalid}"
          theme="${ne(this._theme)}"
          @click="${this._onClick}"
        >
          <slot name="prefix" slot="prefix"></slot>
          <slot name="value"></slot>
          <div
            part="field-button toggle-button"
            slot="suffix"
            aria-hidden="true"
            @mousedown="${this._onToggleMouseDown}"
          ></div>
        </vaadin-input-container>

        <div part="helper-text">
          <slot name="helper"></slot>
        </div>

        <div part="error-message">
          <slot name="error-message"></slot>
        </div>
      </div>

      <vaadin-select-overlay
        id="overlay"
        .owner="${this}"
        .positionTarget="${this._inputContainer}"
        .opened="${this.opened}"
        .withBackdrop="${this._phone}"
        .renderer="${this.renderer||this.__defaultRenderer}"
        ?phone="${this._phone}"
        theme="${ne(this._theme)}"
        ?no-vertical-overlap="${this.noVerticalOverlap}"
        exportparts="backdrop, overlay, content"
        @opened-changed="${this._onOpenedChanged}"
        @vaadin-overlay-open="${this._onOverlayOpen}"
      >
        <slot name="overlay"></slot>
      </vaadin-select-overlay>

      <slot name="tooltip"></slot>
      <div class="sr-only">
        <slot name="sr-label"></slot>
      </div>
    `}_onOpenedChanged(t){this.opened=t.detail.value}_onOverlayOpen(){this._menuElement&&this._menuElement.focus({focusVisible:X()})}};x(Ls);var co=r=>class extends Be(J(r)){static get properties(){return{clearButtonVisible:{type:Boolean,reflectToAttribute:!0,value:!1}}}get clearElement(){return console.warn(`Please implement the 'clearElement' property in <${this.localName}>`),null}ready(){super.ready(),this.clearElement&&(this.clearElement.addEventListener("mousedown",e=>this._onClearButtonMouseDown(e)),this.clearElement.addEventListener("click",e=>this._onClearButtonClick(e)))}_onClearButtonClick(e){e.preventDefault(),this._onClearAction()}_onClearButtonMouseDown(e){this._shouldKeepFocusOnClearMousedown()&&e.preventDefault(),We||this.inputElement.focus()}_onEscape(e){super._onEscape(e),this.clearButtonVisible&&this.value&&!this.readonly&&(e.stopPropagation(),this._onClearAction())}_onClearAction(){this._inputElementValue="",this.inputElement.dispatchEvent(new Event("input",{bubbles:!0,composed:!0})),this.inputElement.dispatchEvent(new Event("change",{bubbles:!0}))}_shouldKeepFocusOnClearMousedown(){return Le(this.inputElement)}};var Qa=r=>class extends he(Qt(Be(r))){static get constraints(){return["required"]}static get delegateAttrs(){return[...super.delegateAttrs,"required"]}ready(){super.ready(),this._createConstraintsObserver()}checkValidity(){return this.inputElement&&this._hasValidConstraints(this.constructor.constraints.map(e=>this[e]))?this.inputElement.checkValidity():!this.invalid}_hasValidConstraints(e){return e.some(i=>this.__isValidConstraint(i))}_createConstraintsObserver(){this._createMethodObserver(`_constraintsChanged(stateTarget, ${this.constructor.constraints.join(", ")})`)}_constraintsChanged(e,...i){if(!e)return;let s=this._hasValidConstraints(i),n=this.__previousHasConstraints&&!s;(this._hasValue||this.invalid)&&s?this._requestValidation():n&&!this.manualValidation&&this._setInvalid(!1),this.__previousHasConstraints=s}_onChange(e){e.stopPropagation(),this._requestValidation(),this.dispatchEvent(new CustomEvent("change",{detail:{sourceEvent:e},bubbles:e.bubbles,cancelable:e.cancelable}))}__isValidConstraint(e){return!!e||e===0}},ho=I(Qa);var uo=r=>class extends Gt(ce(ho(He(co(J(r)))))){static get properties(){return{allowedCharPattern:{type:String,observer:"_allowedCharPatternChanged"},autoselect:{type:Boolean,value:!1},name:{type:String,reflectToAttribute:!0},placeholder:{type:String,reflectToAttribute:!0},readonly:{type:Boolean,value:!1,reflectToAttribute:!0},title:{type:String,reflectToAttribute:!0}}}static get delegateAttrs(){return[...super.delegateAttrs,"name","type","placeholder","readonly","invalid","title"]}constructor(){super(),this._boundOnPaste=this._onPaste.bind(this),this._boundOnDrop=this._onDrop.bind(this),this._boundOnBeforeInput=this._onBeforeInput.bind(this)}get slotStyles(){let e=this.localName;return[`
          /* Needed for Safari, where ::slotted(...)::placeholder does not work */
          ${e} > :is(input[slot='input'], textarea[slot='textarea'])::placeholder {
            font: inherit;
            color: inherit;
          }

          /* Override built-in autofill styles */
          ${e} > input[slot='input']:autofill {
            -webkit-text-fill-color: var(--vaadin-input-field-autofill-color, black) !important;
            background-clip: text !important;
          }

          ${e}:has(> input[slot='input']:autofill)::part(input-field) {
            --vaadin-input-field-background: var(--vaadin-input-field-autofill-background, lightyellow) !important;
            --vaadin-input-field-value-color: var(--vaadin-input-field-autofill-color, black) !important;
            --vaadin-input-field-button-text-color: var(--vaadin-input-field-autofill-color, black) !important;
          }
        `]}_onFocus(e){super._onFocus(e),this.autoselect&&this.inputElement&&this.inputElement.select()}_addInputListeners(e){super._addInputListeners(e),e.addEventListener("paste",this._boundOnPaste),e.addEventListener("drop",this._boundOnDrop),e.addEventListener("beforeinput",this._boundOnBeforeInput)}_removeInputListeners(e){super._removeInputListeners(e),e.removeEventListener("paste",this._boundOnPaste),e.removeEventListener("drop",this._boundOnDrop),e.removeEventListener("beforeinput",this._boundOnBeforeInput)}_onKeyDown(e){super._onKeyDown(e),this.allowedCharPattern&&!this.__shouldAcceptKey(e)&&e.target===this.inputElement&&(e.preventDefault(),this._markInputPrevented())}_markInputPrevented(){this.setAttribute("input-prevented",""),this._preventInputDebouncer=w.debounce(this._preventInputDebouncer,O.after(200),()=>{this.removeAttribute("input-prevented")})}__shouldAcceptKey(e){return e.metaKey||e.ctrlKey||!e.key||e.key.length!==1||this.__allowedCharRegExp.test(e.key)}_onPaste(e){if(this.allowedCharPattern){let i=e.clipboardData.getData("text");this.__allowedTextRegExp.test(i)||(e.preventDefault(),this._markInputPrevented())}}_onDrop(e){if(this.allowedCharPattern){let i=e.dataTransfer.getData("text");this.__allowedTextRegExp.test(i)||(e.preventDefault(),this._markInputPrevented())}}_onBeforeInput(e){this.allowedCharPattern&&e.data&&!this.__allowedTextRegExp.test(e.data)&&(e.preventDefault(),this._markInputPrevented())}_allowedCharPatternChanged(e){if(e)try{this.__allowedCharRegExp=new RegExp(`^${e}$`,"u"),this.__allowedTextRegExp=new RegExp(`^${e}*$`,"u")}catch(i){console.error(i)}}};var po=r=>class extends uo(r){static get properties(){return{autocomplete:{type:String},autocorrect:{type:String,reflectToAttribute:!0},autocapitalize:{type:String,reflectToAttribute:!0}}}static get delegateAttrs(){return[...super.delegateAttrs,"autocapitalize","autocomplete","autocorrect"]}_inputElementChanged(e){super._inputElementChanged(e),e&&(e.value&&e.value!==this.value&&(console.warn(`Please define value on the <${this.localName}> component!`),e.value=""),this.value&&(e.value=this.value))}_setFocused(e){super._setFocused(e),!e&&document.hasFocus()&&this._requestValidation()}_onInput(e){super._onInput(e),this.invalid&&this._requestValidation()}_valueChanged(e,i){super._valueChanged(e,i),i!==void 0&&this.invalid&&this._requestValidation()}};var fo=r=>class extends po(r){static get properties(){return{maxlength:{type:Number},minlength:{type:Number},pattern:{type:String}}}static get delegateAttrs(){return[...super.delegateAttrs,"maxlength","minlength","pattern"]}static get constraints(){return[...super.constraints,"maxlength","minlength","pattern"]}constructor(){super(),this._setType("text")}get clearElement(){return this.$.clearButton}ready(){super.ready(),this.addController(new je(this,e=>{this._setInputElement(e),this._setFocusElement(e),this.stateTarget=e,this.ariaTarget=e})),this.addController(new Ue(this.inputElement,this._labelController))}};var zs=class extends fo(A(M(C(k(b))))){static get is(){return"vaadin-text-field"}static get styles(){return[_i]}render(){return h`
      <div class="vaadin-field-container">
        <div part="label">
          <slot name="label"></slot>
          <span part="required-indicator" aria-hidden="true" @click="${this.focus}"></span>
        </div>

        <vaadin-input-container
          part="input-field"
          .readonly="${this.readonly}"
          .disabled="${this.disabled}"
          .invalid="${this.invalid}"
          theme="${ne(this._theme)}"
        >
          <slot name="prefix" slot="prefix"></slot>
          <slot name="input"></slot>
          ${this._renderSuffix()}
        </vaadin-input-container>

        <div part="helper-text">
          <slot name="helper"></slot>
        </div>

        <div part="error-message">
          <slot name="error-message"></slot>
        </div>
        <slot name="tooltip"></slot>
      </div>
    `}ready(){super.ready(),this._tooltipController=new N(this),this._tooltipController.setPosition("top"),this._tooltipController.setAriaTarget(this.inputElement),this.addController(this._tooltipController)}_renderSuffix(){return h`
      <slot name="suffix" slot="suffix"></slot>
      <div id="clearButton" part="field-button clear-button" slot="suffix" aria-hidden="true"></div>
    `}};x(zs);var _={},_o={expand:"button.expand_diff",collapse:"button.collapse_diff",expandAll:"button.expand_all",collapseAll:"button.collapse_all",selectAll:"button.select_all",selectNone:"button.select_none",wrapLines:"button.wrap_lines",unwrapLines:"button.unwrap_lines",wrapAllLines:"button.wrap_all_lines",unwrapAllLines:"button.unwrap_all_lines",changeList:"heading.change_list",deletedDevicesPreview:"heading.deleted_devices_preview",retainedDevicesPreview:"heading.retained_devices_preview",gitAccess:"heading.git_access",applyPreview:"heading.git_to_ha",savePreview:"heading.ha_to_git",apply:"action.apply",deleteRetainedDevices:"action.delete_retained_devices",removeDeletedEntries:"action.remove_deleted_entries",revertDeletedDevices:"action.revert_changes",save:"action.save",useGitVersion:"action.use_git_version",useHaVersion:"action.use_ha_version",retryApply:"action.retry_apply",acknowledgeBackup:"action.acknowledge_backup",backupRequired:"message.backup_required",confirmDeletedDevicesDelete:"confirm.deleted_devices_delete",confirmRetainedDevicesDelete:"confirm.retained_devices_delete",reloadHaOps:"action.reload_ha_ops",acknowledgeRisksContinue:"action.acknowledge_risks_continue",versionMismatchTitle:"heading.version_mismatch",versionMismatchWarning:"warning.version_mismatch",includeFile:"label.include_preview_file",area:"label.area",id:"label.id",entityId:"label.entity_id",generatedAt:"label.generated_at",identifiers:"label.identifiers",name:"label.name",manufacturerModel:"label.manufacturer_model",originalName:"label.original_name",originalDeviceClass:"label.original_device_class",retainedDiscoveryTopics:"label.retained_discovery_topics",source:"label.source",deleteLabel:"label.delete",commitSubject:"label.commit_subject",versionChoice:"label.preview_version_choice",loadingDiff:"message.loading_diff",loadingPreviewDiff:"message.loading_preview_diff",unavailableDiff:"text.diff_detail_unavailable",noDeletedDevices:"text.no_deleted_devices",noRetainedDevices:"text.no_retained_devices",retainedPreviewNotice:"notice.retained_devices_preview",retainedDeleteNotice:"notice.retained_devices_delete",deletedDevicesLabel:"label.deleted_devices",deletedEntitiesLabel:"label.deleted_entities",deletedDevicesAndEntitiesLabel:"label.deleted_devices_and_entities",activeEntitiesLabel:"label.active_entities",entitiesToRemoveLabel:"label.entities_to_remove",deletedDevicesPendingNotice:"notice.deleted_devices_pending",pendingDeletedDevicesMessage:"message.pending_deleted_devices",pendingDeletedDevicesRemoved:"text.cleanup_removed",pendingDeletedDevicesTitle:"heading.pending_deleted_devices_diff",pendingDiffUnavailable:"error.pending_diff_unavailable",advancedRawDiff:"heading.advanced_raw_diff",registryChanges:"heading.registry_changes",registryAdded:"text.registry_added",registryRemoved:"text.registry_removed",registryChanged:"text.registry_changed",registryFields:"text.registry_fields",registryReview:"text.registry_review",rawDiffLoadsOnExpand:"text.raw_diff_loads_on_expand",deletedDeviceGroupActiveCount:"text.deleted_device_group_active_count",deletedDeviceGroupRemoveCount:"text.deleted_device_group_remove_count",deletedDevicePreviousZigbee2mqttApp:"text.deleted_device_previous_zigbee2mqtt_app",conflictDiffTitle:"title.conflict_diff",statusDone:"status.done",statusPendingDecision:"status.pending_decision",confirm:"action.confirm",confirmChanges:"action.confirm_changes"},S=(r,t={})=>{let e=_.catalog?.[r]||r;for(let[i,s]of Object.entries(t))e=e.replaceAll(`{${i}}`,String(s));return e},mo=new Set(["native_inspect_save","native_inspect_apply","native_rollback_apply","native_leave_apply","native_verify_apply","native_reboot_host"]),go=new Set(["native_prepare","native_confirm_selection","native_preview","native_review_save","native_save","native_inspect_save","native_history","native_history_diff","native_review_restore","native_review_apply","native_apply","native_inspect_apply","native_rollback_apply","native_leave_apply","native_verify_apply","native_reboot_host","disk_usage","deleted_devices_preview","retained_devices_preview","retained_devices_delete","select_retained_device","deleted_devices_delete","deleted_devices_confirm","deleted_devices_revert"]),Za=new Set(["deleted_devices_confirm","deleted_devices_revert"]);function _e(r){let t=String(r||"").trim();return!!t&&t!=="unknown"}function el(r,t){let e=r.currentTarget,i=e.checked;return e.checked=!!t,i}function tl(r){return r.startsWith("@@")?"hunk":r.startsWith("+++")||r.startsWith("---")?"meta":r.startsWith("+")?"add":r.startsWith("-")?"del":r.startsWith("diff --git")?"meta":"ctx"}function il(r,t){let e=0,i=Math.min(r.length,t.length);for(;e<i&&r[e]===t[e];)e+=1;let s=0,n=Math.min(r.length,t.length)-e;for(;s<n&&r[r.length-s-1]===t[t.length-s-1];)s+=1;return[[e,r.length-s],[e,t.length-s]]}var xo=/\\(?:U[0-9A-Fa-f]{8}|u[0-9A-Fa-f]{4})/g;function sl(r){let t=Number.parseInt(r.slice(2),16);if(t>=55296&&t<=57343)return null;try{return String.fromCodePoint(t)}catch{return null}}function rl(r,t){let[e,i]=t;for(let s of r.matchAll(xo))s.index<i&&e<s.index+s[0].length&&(e=Math.min(e,s.index),i=Math.max(i,s.index+s[0].length));return[e,i]}function mt(r){let t=[],e=0;for(let i of r.matchAll(xo)){i.index>e&&t.push(r.slice(e,i.index));let s=sl(i[0]);t.push(s?h`<span class="unicode-escape" title=${s} data-unicode-char=${s}>${i[0]}</span>`:i[0]),e=i.index+i[0].length}return e<r.length&&t.push(r.slice(e)),t}function nl(r,t){let[e,i]=rl(r,t);return e>=i?mt(r):[...mt(r.slice(0,e)),h`<span class="diff-changed">${mt(r.slice(e,i))}</span>`,...mt(r.slice(i))]}function _t(r,t=null){let e=tl(r),i={add:"diff-add",del:"diff-del",hunk:"diff-hunk",meta:"diff-file",ctx:"diff-context"}[e],s=t&&(e==="add"||e==="del")?[r.slice(0,1),...nl(r.slice(1),t)]:mt(r||" ");return h`<span class=${`line ${e} diff-line ${i}`}>${s}</span>`}function ol(r){let t=String(r||"").split(`
`),e=[],i=0;for(;i<t.length;){let s=[],n=[],o=i;for(;o<t.length&&t[o].startsWith("-")&&!t[o].startsWith("---");)s.push(t[o]),o+=1;for(;o<t.length&&t[o].startsWith("+")&&!t[o].startsWith("+++");)n.push(t[o]),o+=1;if(s.length||n.length){let a=Math.min(s.length,n.length);for(let l=0;l<a;l+=1){let[d,c]=il(s[l].slice(1),n[l].slice(1));e.push(_t(s[l],d)),e.push(_t(n[l],c))}for(let l of s.slice(a))e.push(_t(l));for(let l of n.slice(a))e.push(_t(l));i=o}else e.push(_t(t[i])),i+=1}return e}function al(){if(globalThis.crypto?.randomUUID)return globalThis.crypto.randomUUID();let r=new Uint8Array(16);if(globalThis.crypto?.getRandomValues)globalThis.crypto.getRandomValues(r);else for(let e=0;e<r.length;e+=1)r[e]=Math.floor(Math.random()*256);r[6]=r[6]&15|64,r[8]=r[8]&63|128;let t=Array.from(r,e=>e.toString(16).padStart(2,"0")).join("");return`${t.slice(0,8)}-${t.slice(8,12)}-${t.slice(12,16)}-${t.slice(16,20)}-${t.slice(20)}`}function Q(){let r=new URL(window.location.href);if(!r.pathname.endsWith("/")){let t=r.pathname.lastIndexOf("/"),e=r.pathname.slice(t+1);r.pathname=e&&!e.includes(".")?`${r.pathname}/`:r.pathname.slice(0,t+1)}return r}function ll(){let r=new URL("ws",Q());return r.protocol=window.location.protocol==="https:"?"wss:":"ws:",r.href}var Ns=class extends b{static properties={severity:{type:String,reflect:!0},label:{type:String},accessibleLabel:{type:String,attribute:"accessible-label"}};static styles=m`
    :host {
      display: inline-flex; flex: none; font-family: var(--ha-font, system-ui, sans-serif);
      --status-color: var(--ha-success, #43a047);
      --status-background-tint: 14%; --status-border-tint: 30%;
    }
    :host([severity="error"]) { --status-color: var(--ha-error, #db4437); }
    :host([severity="running"]), :host([severity="conflicts"]) { --status-color: var(--ha-info, #039be5); }
    :host([severity="warning"]), :host([severity="pending"]), :host([severity="pending decision"]),
    :host([severity="interrupted"]), :host([severity="transport"]) { --status-color: var(--ha-warning, #f9ab00); }
    :host([severity="neutral"]), :host([severity="version"]) { --status-color: var(--ha-muted, #6b7280); }
    :host([severity="version"]) { --status-background-tint: 10%; --status-border-tint: 28%; }
    vaadin-badge {
      height: auto; min-width: 0; margin: 0; text-transform: uppercase;
      --vaadin-badge-padding: 6px 12px;
      --vaadin-badge-font-size: .8rem;
      --vaadin-badge-font-weight: 400;
      --vaadin-badge-font-family: inherit;
      --vaadin-badge-line-height: normal;
      --vaadin-badge-border-radius: 999px;
      --vaadin-badge-border-width: 1px;
      --vaadin-badge-background: color-mix(in srgb, var(--status-color) var(--status-background-tint), transparent);
      --vaadin-badge-border-color: color-mix(in srgb, var(--status-color) var(--status-border-tint), transparent);
      --vaadin-badge-text-color: var(--status-color);
    }
  `;constructor(){super(),this.severity="idle",this.label="",this.accessibleLabel=""}get badgeTheme(){return this.severity==="error"?"error":["warning","pending","pending decision","interrupted","transport"].includes(this.severity)?"warning":["running","conflicts","version","neutral"].includes(this.severity)?"":"success"}render(){return h`<vaadin-badge theme=${this.badgeTheme} aria-label=${this.accessibleLabel||f}>${this.label}</vaadin-badge>`}};customElements.define("ha-ops-status-badge",Ns);var Bs=class extends b{static properties={lines:{type:Array},status:{type:String},operation:{type:Object},journal:{type:Array},applyOutcome:{attribute:!1},lineContext:{type:String},writeWarnings:{attribute:!1},connection:{type:String},csrf:{type:String},supervisorLines:{state:!0},logNotice:{state:!0},logsEnabled:{state:!0},logLoading:{state:!0}};static styles=m`
    :host { display: contents; }
    vaadin-button[disabled] { background:#e9ecef !important; color:#7b838b !important; border:1px solid #ced4da !important; opacity:1 !important; }
    vaadin-button[disabled]::part(label) { color:#7b838b; }
    pre { box-sizing: border-box; min-height:160px; height: 100%; margin: 0; overflow: auto; white-space: pre-wrap; }
  `;constructor(){super(),this.lines=[],this.status="idle",this.supervisorLines=[],this.logNotice="",this.logsEnabled=!1,this.logLoading=!1,this.logEpoch=0,this.seenLogIds=new Set,this.logEntries=[],this.seenEntries=new Set,this.historicalWarnings=new Set}appendEntry(t){this.seenEntries.has(t.key)||(this.seenEntries.add(t.key),this.logEntries.push(t))}willUpdate(){let t=this.writeWarnings||[];!this.writeBaselineSeen&&Array.isArray(this.writeWarnings)&&(this.historicalWarnings=new Set(t.filter(n=>!n.active).map(n=>n.operation_id)),this.writeBaselineSeen=!0);let e=this.operation?.operation_id||this.applyOutcome?.command_id,i=(this.journal||[]).map(n=>({key:JSON.stringify(["phase",e,n.at,n.phase]),at:n.at,text:`${n.at} Apply: ${n.phase.replaceAll("_"," ")}`}));for(let n of t)this.historicalWarnings.has(n.operation_id)||i.push({key:JSON.stringify(["write",n.operation_id]),at:n.at,warning:n});i.sort((n,o)=>n.at.localeCompare(o.at));for(let n of i)this.appendEntry(n);let s=this.applyOutcome;s?.message&&this.appendEntry({key:JSON.stringify(["outcome",s.command_id,s.message]),text:s.message});for(let[n,o]of this.lines.entries())o&&this.appendEntry({key:JSON.stringify(["plain",this.lineContext,n,o]),text:o})}writeWarning(t){let e=t.policy==="restore"?"restore the selected files in":"apply the reviewed changes to";return h`<span data-testid="native-live-write-warning" data-operation-id=${t.operation_id}>${t.at} HA Ops is about to ${e} your live Home Assistant configuration. These changes may interrupt access. If you lose access, see <a href="https://www.home-assistant.io/docs/locked_out/" target="_blank" rel="noopener noreferrer">I’m locked out!</a></span>`}render(){return h`${this.operation?h`<vaadin-button data-testid="load-supervisor-logs" ?disabled=${!["connected","http"].includes(this.connection)||this.logLoading} @click=${()=>this.toggleRelevantLogs()}>${this.logsEnabled?"Stop refreshing Supervisor Logs":"Load relevant Supervisor Logs"}</vaadin-button>`:f}
      ${this.logNotice?h`<p role="status">${this.logNotice}</p>`:f}
      <pre data-testid="operation-log" aria-label="Operation log">${this.logEntries.map((t,e)=>h`${e?`
`:""}${t.warning?this.writeWarning(t.warning):t.text}`)}</pre>`}stopRelevantLogs(){this.logsEnabled=!1,this.logEpoch++,clearTimeout(this.logTimer),this.logController?.abort(),this.logController=null,this.logLoading=!1}disconnectedCallback(){this.stopRelevantLogs(),super.disconnectedCallback?.()}toggleRelevantLogs(){if(!(!this.operation||!["connected","http"].includes(this.connection)||this.logLoading)){if(this.logsEnabled){this.stopRelevantLogs();return}this.logsEnabled=!0,this.fetchRelevantLogs()}}async fetchRelevantLogs(){if(!this.logsEnabled||this.logLoading||!this.operation||!["connected","http"].includes(this.connection))return;let t=this.operation.operation_id,e=this.logEpoch;this.logLoading=!0;let i=new AbortController;this.logController=i;let s=setTimeout(()=>i.abort(),12e3);try{let n=await fetch(new URL("native-apply-logs",Q()),{method:"POST",headers:{"Content-Type":"application/json",...window.haOpsDirect?{"X-CSRF-Token":this.csrf||""}:{}},body:JSON.stringify({operation_id:t}),signal:i.signal}),o=await n.json();if(e!==this.logEpoch||t!==this.operation?.operation_id||!this.logsEnabled||!["connected","http"].includes(this.connection))return;if([401,403].includes(n.status)){this.stopRelevantLogs(),this.logNotice="Supervisor log refresh stopped. Reopen protected authorization before loading logs again.";return}if(!n.ok||!o.ok)throw Error("Relevant timestamped Supervisor logs are unavailable.");for(let d of o.lines||[])this.seenLogIds.has(d.id)||(this.seenLogIds.add(d.id),this.appendEntry({key:JSON.stringify(["supervisor",t,d.id]),text:String(d.text),supervisor:!0}));let a=this.logEntries.filter(d=>d.supervisor).slice(-500);for(;a.map(d=>d.text).join(`
`).length>65536;)a.shift();let l=new Set(a);this.logEntries=this.logEntries.filter(d=>!d.supervisor||l.has(d)?!0:(this.seenEntries.delete(d.key),!1)),this.supervisorLines=a.map(d=>d.text),this.seenLogIds.size>2e3?(this.seenLogIds=new Set((o.lines||[]).map(d=>d.id)),this.logNotice="Bounded display history; earlier entries may be omitted."):this.logNotice=[o.interval,o.warning].filter(Boolean).join(" ")}catch{e===this.logEpoch&&this.logsEnabled&&(this.logNotice="Relevant timestamped Supervisor logs are unavailable; local progress is preserved.")}finally{clearTimeout(s),e===this.logEpoch&&(this.logLoading=!1,this.logController=null,this.logsEnabled&&(this.logTimer=setTimeout(()=>this.fetchRelevantLogs(),5e3)))}}firstUpdated(){let t=this.renderRoot.querySelector("pre"),e=null;try{e=JSON.parse(sessionStorage.getItem("haOpsLogScrollState")||"null")}catch{}requestAnimationFrame(()=>{t.scrollTop=e?.sticky===!1?Math.min(e.scrollTop||0,t.scrollHeight-t.clientHeight):t.scrollHeight}),t.addEventListener("scroll",()=>{let i=t.scrollHeight-t.scrollTop-t.clientHeight<=4;sessionStorage.setItem("haOpsLogScrollState",JSON.stringify({sticky:i,scrollTop:t.scrollTop}))},{passive:!0})}updated(t){t?.has("operation")&&t.get("operation")?.operation_id!==this.operation?.operation_id&&(this.stopRelevantLogs(),this.supervisorLines=[],this.seenLogIds=new Set,this.logNotice=""),(!this.operation||!["connected","http"].includes(this.connection))&&this.stopRelevantLogs();let e=this.renderRoot.querySelector("pre"),i=null;try{i=JSON.parse(sessionStorage.getItem("haOpsLogScrollState")||"null")}catch{}(!i||i.sticky!==!1)&&requestAnimationFrame(()=>{e.scrollTop=e.scrollHeight})}};customElements.define("ha-ops-log",Bs);var Gw=m`
    vaadin-button[disabled] {
      background: #e5e7eb;
      color: #6b7280;
      border: 1px solid #d1d5db;
      opacity: 1;
      cursor: default;
      --vaadin-button-background: #e5e7eb;
      --vaadin-button-text-color: #6b7280;
      --vaadin-button-border-color: #d1d5db;
    }
    vaadin-button[disabled]::part(label) { color: #6b7280; }
`;function dl(r,t){let e=new Set(["accepted","running","failed_unknown"]);return Object.values(r.command_records||{}).some(i=>t.includes(i.command)&&e.has(i.status))}function vo(r,t,e=null){let i=g=>typeof g=="string"&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(g),s=r?.command_records||{},n=r?.active_operation?.command==="native_apply"?r.active_operation.command_id:t?.apply_operation?.operation_id,o=n||t?.apply_status?.command_id;if(e&&o&&o!==e.ownerId)return null;let a=e?.ownerId||n||t?.apply_status?.command_id;if(!i(a))return null;let l=e?.id;if(!l){let g=Object.entries(s).filter(([E,y])=>i(E)&&y?.command_id===E&&y.command==="native_rollback_apply"&&y.recovery_owner===a&&Number.isFinite(Date.parse(y.accepted_at)));g.sort(([E,y],[Y,H])=>Date.parse(H.accepted_at)-Date.parse(y.accepted_at)||Y.localeCompare(E)),l=g[0]?.[0]}if(!i(l))return null;let d=(g,E,y=!1)=>({commandId:l,ownerId:a,kind:g,message:E,settled:y,revision:r?.state_revision}),c=()=>d("unknown","Roll Back outcome is unconfirmed. Checking the stored outcome; the request is not repeated."),u=s[l],p=s[a];return!u||u.command_id!==l||u.command!=="native_rollback_apply"||u.recovery_owner!==a||!p||p.command_id!==a||p.command!=="native_apply"?c():["accepted","running"].includes(u.status)?d("running","Roll Back is running. Checking the stored outcome; the request is not repeated."):u.status!=="terminal"||typeof u.result?.ok!="boolean"||typeof u.result.message!="string"||!u.result.message.trim()?c():u.result.ok===!1?u.result.original_resolution_durable===!0?p.status!=="terminal"||p.result?.ok!==!0||typeof p.result.message!="string"||!p.result.message.trim()?c():d("interrupted",`${u.result.message} Stored Apply outcome: ${p.result.message}`,!0):d("failed",u.result.message,!0):p.status!=="terminal"||p.result?.ok!==!0||typeof p.result.message!="string"||!p.result.message.trim()?c():d("completed",p.result.message,!0)}function bo(r,t="last_deleted_devices"){let e=Number(r[`${t}_device_count`]||0),i=Number(r[`${t}_entity_count`]||0);return e&&i?_.deletedDevicesAndEntitiesLabel:i?_.deletedEntitiesLabel:_.deletedDevicesLabel}function yo(r){return!!(r.deleted_devices_pending_confirmation&&r.deleted_devices_rollback_path)||(r.deleted_devices_pending_diff="",r.deleted_devices_pending_diff_error=""),r}function cl(r){if(!r?.length)return h`<p>${_.noDeletedDevices}</p>`;let t={area:["area",_.area,o=>o.area||""],id:["id",_.id,o=>o.id||""],"entity-id":["entity-id",_.entityId,o=>o.entity_id||""],name:["name",_.name,o=>o.recovered_name||""],device:["device","Manufacturer and Model",o=>{let a=[o.recovered_model,o.recovered_model_id].filter(Boolean).join(" / ");return[o.recovered_manufacturer,a].filter(Boolean).join(`
`)}],identifiers:["identifiers",_.identifiers,o=>(o.recovered_identifiers||[]).slice(0,3).map(a=>Array.isArray(a)?a.join(":"):String(a)).join(", ")],"original-name":["original-name",_.originalName,o=>o.original_name||""],source:["source",_.source,o=>[String(o.source_commit||"").slice(0,12),o.source_path].filter(Boolean).join(" ")]},e=["id","original-name","area","device"],i=["identifiers","name","entity-id","source"],s=(o,a)=>o.map(l=>{let[d,c]=t[l];return h`<div class=${`deleted-device-header-cell deleted-device-cell-${a} deleted-device-col-${l}`}>${c}</div>`}),n=(o,a,l)=>o.map(d=>{let[c,u,p]=t[d],g=String(p(a));return h`<div class=${`deleted-device-cell deleted-device-cell-${l} deleted-device-cell-${d} deleted-device-col-${d}`}>
          ${["id","entity-id","identifiers","source"].includes(d)?h`<code>${g}</code>`:g}
        </div>`});return h`
    <div class="table-scroll">
      <div class="deleted-devices-table">
        <div class="deleted-device-header">
          ${s(e,"primary")}
          ${s(i,"secondary")}
        </div>
        ${r.map(o=>h`<div class="deleted-device-row">
          ${n(e,o,"primary")}
          ${n(i,o,"secondary")}
        </div>`)}
      </div>
    </div>
  `}function hl(r){return r?.entity_id||r?.name||r?.id||""}function Fs(r,t){return t?.length?h`<p class="deleted-entity-label">${r}</p><ul>${t.map(e=>h`<li>${hl(e)}</li>`)}</ul>`:f}function wo(r){if(!r||typeof r!="object")return h`<p>${_.noDeletedDevices}</p>`;let t=r.device_groups||[],e=r.orphan_entity_groups||[];return!t.length&&!e.length?h`<p>${_.noDeletedDevices}</p>`:h`
    <div class="deleted-devices-tree">
      ${(r.warnings||[]).map(i=>h`<p class="action-hint">${i}</p>`)}
      ${t.map(i=>{let s=i.device||{},n=i.counts||{},o=[s.manufacturer,s.model,s.model_id].filter(Boolean).join(" / "),a=[s.label||s.id||_.deletedDevicesLabel,o,s.area].filter(Boolean).join(" \xB7 "),l=Number(n.deleted_entities||0),d=Number(n.active_entities||0),c=[(_.deletedDeviceGroupRemoveCount||"{deleted} entities to remove").replace("{deleted}",String(l))];d>0&&c.push((_.deletedDeviceGroupActiveCount||"{active} active entities").replace("{active}",String(d)));let u=c.join(", "),p=[String(s.source_commit||"").slice(0,12),s.source_path].filter(Boolean).join(" "),g=(s.identifiers||[]).slice(0,3).map(y=>Array.isArray(y)?y.join(":"):String(y)).join(", "),E=i.presentation_reason||{};return h`
          <vaadin-details class="deleted-device-group" opened>
            <vaadin-details-summary slot="summary">
              <div class="deleted-device-summary-row">
                <span class="deleted-device-summary-left">
                  <span class="deleted-device-summary-main">${a}</span>
                  <span class="deleted-device-summary-meta">${u}</span>
                </span>
                ${g?h`<code class="deleted-device-summary-identifier">${g}</code>`:f}
              </div>
            </vaadin-details-summary>
            ${p?h`<p><small>${p}</small></p>`:f}
            ${E.kind==="previous_zigbee2mqtt_app"?h`<p class="action-hint">${(_.deletedDevicePreviousZigbee2mqttApp||"Historical presentation only: these entities are associated with previous Zigbee2MQTT App/Supervisor slug {old_slug}; current App slug is {current_slug}.").replace("{old_slug}",E.old_slug||"").replace("{current_slug}",E.current_slug||"")}</p>`:f}
            ${Fs(_.entitiesToRemoveLabel||"Entities to remove",i.deleted_entities||[])}
            ${Fs(_.activeEntitiesLabel||"Active entities",i.active_entities||[])}
          </vaadin-details>
        `})}
      ${e.map(i=>h`
        <vaadin-details class="deleted-device-group orphan-entities" opened>
          <vaadin-details-summary slot="summary">
            <span class="deleted-device-summary-main">${i.label||_.deletedEntitiesLabel}</span>
          </vaadin-details-summary>
          ${Fs(_.entitiesToRemoveLabel||"Entities to remove",i.deleted_entities||[])}
        </vaadin-details>
      `)}
    </div>
  `}var Vs=class extends b{static properties={opened:{type:Boolean},diff:{type:String},diffState:{type:String}};static styles=m`
    :host { display: block; min-width: 0; max-width: 100%; margin-top: .85rem; }
    vaadin-details { border: 1px solid var(--ha-ops-border, #d0d7de); border-radius: 8px; overflow: hidden; min-width: 0; max-width: 100%; }
    vaadin-details::part(content) { min-width: 0; max-width: 100%; overflow: hidden; }
    vaadin-details-summary { width: 100%; }
    pre { box-sizing: border-box; width: 100%; max-width: 100%; min-width: 0; margin: 0; padding: .75rem; overflow-x: auto; overflow-y: auto; white-space: pre-wrap; overflow-wrap: anywhere; border-top: 1px solid var(--ha-ops-border, #d0d7de); background: var(--ha-ops-code-bg, #f6f8fa); }
    .line { display: block; min-width: 0; white-space: pre-wrap; overflow-wrap: anywhere; color: var(--ha-ops-code-text, #24292f); }
    .diff-add { color: var(--ha-ops-diff-add-text, #116329); background: var(--ha-ops-diff-add-bg, #dafbe1); }
    .diff-del { color: var(--ha-ops-diff-del-text, #82071e); background: var(--ha-ops-diff-del-bg, #ffebe9); }
    .diff-hunk { color: var(--ha-ops-diff-hunk-text, #0550ae); background: var(--ha-ops-diff-hunk-bg, #ddf4ff); }
    .diff-file, .diff-context { background: transparent; }
    [role="status"] { padding: .75rem; color: var(--ha-ops-muted-text, #57606a); }
  `;constructor(){super(),this.opened=!1,this.diff="",this.diffState="idle"}render(){return h`
      <vaadin-details .opened=${this.opened} @opened-changed=${this.onOpenedChanged}>
        <vaadin-details-summary slot="summary">${_.advancedRawDiff||"Advanced raw diff"}</vaadin-details-summary>
        ${this.diffState==="loaded"?h`<pre aria-label=${_.conflictDiffTitle||"Conflict diff"}>${ol(this.diff)}</pre>`:h`<div role="status">${this.diffState==="error"?this.diff:_.rawDiffLoadsOnExpand||"Raw registry diff loads only when this section is expanded."}</div>`}
      </vaadin-details>
    `}async onOpenedChanged(t){let e=!!t.detail.value;if(this.opened=e,!(!e||this.diffState==="loaded"||this.diffState==="loading")){this.diffState="loading";try{let i=await fetch("pending-deleted-devices-diff-get"),s=await i.json();if(!i.ok||!s.ok)throw new Error(s.message||"Raw diff unavailable");this.diff=s.diff||"",this.diffState="loaded"}catch(i){this.diff=i.message,this.diffState="error"}}}};customElements.define("ha-ops-pending-raw-diff",Vs);function ul(r,t,e){return r?.length?h`
    <div class="table-scroll">
      <table class="retained-devices-table">
        <colgroup><col class="checkbox-col"><col><col><col><col></colgroup>
        <thead><tr>
          <th class="checkbox-col" aria-label=${_.deleteLabel}></th>
          <th>${_.identifiers}</th>
          <th>${_.name}</th>
          <th>${_.manufacturerModel}</th>
          <th>${_.retainedDiscoveryTopics}</th>
        </tr></thead>
        <tbody>
          ${r.map(i=>h`<tr>
            <td class="checkbox-col">
              <vaadin-checkbox aria-label=${`${_.deleteLabel} ${i.name||i.identity||""}`}
                .checked=${!!i.selected} ?disabled=${t}
                @change=${s=>{let n=el(s,i.selected);e(i.identity,n)}}></vaadin-checkbox>
            </td>
            <td><code>${String(i.identifiers||"")}</code></td>
            <td>${i.name||""}</td>
            <td>${[i.manufacturer,i.model].filter(Boolean).join(" | ")}</td>
            <td><pre>${(i.retained_topics||[]).join(`
`)}</pre></td>
          </tr>`)}
        </tbody>
      </table>
    </div>
  `:h`<p>${_.noRetainedDevices}</p>`}var Hs=class extends b{static properties={refreshState:{attribute:!1},rollbackReceipt:{attribute:!1},recoveryConfirm:{state:!0},recoveryTick:{state:!0},history:{state:!0},historyDiff:{state:!0},historySelected:{state:!0},applyReview:{state:!0},applyConfirmOpen:{state:!0},applyAck:{state:!0},applyParentsAck:{state:!0},applyBackupAck:{state:!0},applyMessage:{state:!0},saveReview:{state:!0},saveSubject:{state:!0},parentsAck:{state:!0},scopeAck:{state:!0},saveConfirmOpen:{state:!0},saveMessage:{state:!0},config:{type:Object},blocked:{type:Boolean},connection:{type:String},backendVersion:{type:String},selectedFiles:{state:!0},runCommand:{},mode:{type:String},scopeDirty:{type:Boolean},draftChanged:{attribute:!1},treeErrors:{state:!0},openFiles:{state:!0},fileDetails:{state:!0},unwrappedFiles:{state:!0},draft:{state:!0},dirty:{state:!0},result:{state:!0,noAccessor:!0},error:{state:!0},pending:{state:!0},confirmOpen:{state:!0}};static styles=m`
    :host { display:block; margin: 16px 0; padding: 20px; border:1px solid var(--ha-border, #d7dce0); border-radius:12px; background:var(--ha-card-bg, white); color:var(--ha-text, #111827); overflow-wrap:anywhere;
      --vaadin-text-color: var(--ha-text, #111827); --vaadin-text-color-secondary: var(--ha-muted, #56616b);
      --vaadin-background-color: var(--ha-card-bg, white); --vaadin-background-container: var(--ha-card-bg, white);
      --vaadin-border-color: var(--ha-border, #d7dce0); --vaadin-border-color-secondary: var(--ha-border, #d7dce0);
    }
    h2 { margin-top:0; } code, pre { overflow-wrap:anywhere; } pre { white-space:pre-wrap; background:var(--ha-code-bg, #f4f6f8); color:var(--ha-text, #111827); padding:12px; overflow:auto; max-height:480px; }
    :host([mode="changes"]:not([shown])) { display:none; }
    .file-row { border-top:1px solid var(--ha-border, #d7dce0); display:grid; grid-template-columns:auto minmax(0,1fr); gap:8px; align-items:start; padding-block:4px; }
    .file-row > vaadin-checkbox { margin-top:5px; }
    .file-row vaadin-details { min-width:0; }
    .file-row vaadin-details-summary { overflow-wrap:anywhere; }
    .file-kind { color:var(--ha-muted, #56616b); padding-inline-start:6px; }
    .file-detail.unwrap pre { white-space:pre; overflow-wrap:normal; }
    vaadin-grid { height:min(480px,55vh); }
    vaadin-grid-tree-toggle { overflow-wrap:anywhere; white-space:normal; }
    .tree-icon { padding-inline-end:5px; }
    .intraline .added { background:color-mix(in srgb, var(--ha-success, #43a047) 25%, transparent); text-decoration:underline; }
    .intraline .removed { background:color-mix(in srgb, var(--ha-error, #db4437) 22%, transparent); text-decoration:line-through; }
    .fragment-key { font-size:.9em; } .hunk-label { display:block; color:var(--ha-muted, #56616b); }
    .actions { display:flex; flex-wrap:wrap; gap:8px; margin:12px 0; } .folder { margin:8px 0; } .children { margin-left:20px; }
    vaadin-button[disabled] { background:#e9ecef !important; color:#7b838b !important; border:1px solid #ced4da !important; opacity:1 !important; }
    vaadin-button[disabled]::part(label) { color:#7b838b; } .error { color:#a52222; } .muted { color:var(--ha-muted, #56616b); } dl { margin:8px 0; }
  `;constructor(){super(),this.history=null,this.historyDiff=null,this.historySelected=new Set,this.config={},this.draft={include:[],exclude:[]},this.dirty=!1,this.result=null,this.error="",this.pending=!1,this.confirmOpen=!1,this.displayEpoch=0,this.applyReview=null,this.applyConfirmOpen=!1,this.applyAck=!1,this.applyParentsAck=!1,this.applyBackupAck=!1,this.applyMessage="",this.saveReview=null,this.saveSubject="Save selected Home Assistant changes",this.parentsAck=!1,this.scopeAck=!1,this.saveConfirmOpen=!1,this.saveMessage="",this.mode="changes",this.scopeDirty=!1,this.treeErrors=new Map,this.treeEpoch=0,this.treeQueue=Promise.resolve()}get result(){return this._result}set result(t){let e=this._result;if(this._result=t,e!==t){this.applyReview=null,this.applyConfirmOpen=!1,this.saveReview=null,this.saveConfirmOpen=!1;for(let i of this.fileDetails?.values()||[])i.request?.controller?.abort();this.selectedFiles=new Set,this.openFiles=new Set,this.fileDetails=new Map,this.unwrappedFiles=new Set,this.detailQueue=Promise.resolve(),this.requestUpdate?.("result",e)}}invalidateReview(){this.displayEpoch++,this.applyReview=null,this.applyConfirmOpen=!1,this.saveReview=null,this.saveConfirmOpen=!1}invalidateResult(){this.history=null,this.historyDiff=null,this.historySelected=new Set,this.applyAck=!1,this.applyParentsAck=!1,this.applyBackupAck=!1,this.applyReview=null,this.applyConfirmOpen=!1,this.result=null,this.saveReview=null,this.saveConfirmOpen=!1,this.selectedFiles=new Set,this.displayEpoch++}connectedCallback(){super.connectedCallback?.(),this.invalidateResult(),this.recoveryTimer=setInterval(()=>{this.recoveryTick=performance.now(),this.config?.apply_operation?.lifecycle&&this.refreshRecoveryStatus()},1e3)}async refreshRecoveryStatus(){if(!(this.recoveryRefreshing||!["connected","http"].includes(this.connection))&&!(this.lastRecoveryRefresh&&performance.now()-this.lastRecoveryRefresh<3e3)){this.lastRecoveryRefresh=performance.now(),this.recoveryRefreshing=!0;try{await this.refreshState?.()}finally{this.recoveryRefreshing=!1}}}recoveryRemaining(t){let e=t?.recovery_status?.remaining??300;return Math.max(0,e-Math.floor(Math.max(0,performance.now()-(this.recoveryReceived||performance.now()))/1e3))}recoveryDeadline(t){let e=new Date(t?.lifecycle?.deadline*1e3);return Number.isFinite(e.getTime())?e.toISOString():"unavailable"}disconnectedCallback(){this.recoveryAction=null,clearInterval(this.recoveryTimer),this.recoveryConfirm=null,this.invalidateResult(),this.resetTreeReads(),super.disconnectedCallback?.()}fileChoiceBlocked(){return this.blocked||this.pending||!["connected","http"].includes(this.connection)||!this.result}toggleFile(t,e,i){let s=this.result?.patches?.some(o=>o.path===t);if(this.fileChoiceBlocked()||!s){i&&(i.checked=this.selectedFiles.has(t));return}let n=new Set(this.selectedFiles);e?n.add(t):n.delete(t),this.selectedFiles=n,this.applyReview=null,this.applyConfirmOpen=!1,this.saveReview=null,this.saveConfirmOpen=!1,i&&(i.checked=n.has(t))}metadataText(t){let e=i=>i?`UID ${i.uid}, GID ${i.gid}, mode ${i.mode}`:"unavailable";return`before ${e(t?.before)} \u2192 ${t?.after?e(t.after):t?.deleted?"deleted":"unavailable"}`}fileRows(){return(this.result?.patches||[]).map(({path:t,kind:e})=>{let i=this.fileDetails.get(t);return h`<section class="file-row" data-file-path=${t}>
        <vaadin-checkbox aria-label=${`Include preview file ${t}`} .checked=${et(this.selectedFiles.has(t))} ?disabled=${this.fileChoiceBlocked()}
          @change=${s=>this.toggleFile(t,s.target.checked,s.target)}></vaadin-checkbox>
        <vaadin-details .opened=${et(this.openFiles.has(t))} @opened-changed=${s=>this.expandFile(t,s.detail.value)}>
          <vaadin-details-summary slot="summary"><code>${t}</code> <span class="file-kind">${{added:"Added",deleted:"Deleted",modified:"Modified",metadata:"Metadata"}[e]||""}</span></vaadin-details-summary>
          ${i?.file?this.fileDetailTemplate(i.file):i?.error?h`<p role="alert">${i.error}</p>
            <vaadin-button @click=${()=>this.loadFile(t,!0)}>Retry diff</vaadin-button>`:this.openFiles.has(t)?h`<p role="status">Loading diff…</p>`:f}
        </vaadin-details>
      </section>`})}fileDetailTemplate(t){let e=this.unwrappedFiles.has(t.path);return h`<div class=${e?"file-detail unwrap":"file-detail"}>
      <vaadin-button theme="small" @click=${()=>this.wrapFile(t.path,e)}>${e?"Wrap Lines":"Unwrap Lines"}</vaadin-button>
      <p>${this.metadataText(t.metadata)}</p>
      <vaadin-details><vaadin-details-summary slot="summary">Associated parent metadata (observation only)</vaadin-details-summary>
        ${(t.parents||[]).map(i=>h`<p><code>${i.path}</code>: ${this.metadataText(i)}</p>`)}
      </vaadin-details>
      <p class="muted">${t.intraline?.reason||"Intraline display unavailable; inspect raw Git patch."}</p>
      ${t.intraline?.status==="available"?h`<p class="fragment-key">Git fragments: <ins>added</ins>, <del>removed</del>. Background and decoration also mark whitespace changes.</p>
        <pre class="intraline" aria-label="Git intraline fragments">${t.intraline.hunks.map(i=>h`<span class="hunk-label">${i.label}</span>${i.runs.map(s=>s.kind==="added"?h`<ins class="added" aria-label="Added text">${s.text}</ins>`:s.kind==="removed"?h`<del class="removed" aria-label="Removed text">${s.text}</del>`:s.text)}`)}</pre>`:f}
      <vaadin-details class="raw-file-patch"><vaadin-details-summary slot="summary">Raw Git patch: ${t.path}</vaadin-details-summary><pre class=${e?"unwrap":""}>${t.patch||"No content patch."}</pre></vaadin-details>
    </div>`}expandFile(t,e){if(!this.result||this.openFiles.has(t)===e)return;let i=new Set(this.openFiles);e?i.add(t):i.delete(t),this.openFiles=i,e?this.loadFile(t):this.cancelFile(t)}expandAllFiles(t){let e=this.result.patches.map(i=>i.path);if(this.openFiles=new Set(t?e:[]),t)for(let i of e)this.loadFile(i);else for(let i of e)this.cancelFile(i)}selectAllFiles(t){this.fileChoiceBlocked()||(this.selectedFiles=new Set(t?this.result.patches.map(e=>e.path):[]),this.applyReview=null,this.applyConfirmOpen=!1,this.saveReview=null,this.saveConfirmOpen=!1)}wrapFile(t,e){let i=new Set(this.unwrappedFiles);e?i.delete(t):i.add(t),this.unwrappedFiles=i}cancelFile(t){let e=this.fileDetails.get(t)?.request;if(!e)return;e.controller?.abort();let i=new Map(this.fileDetails);i.delete(t),this.fileDetails=i}async readNativeJson(t,e,i){let{signal:s}=e,n,o=new Promise((l,d)=>{n=()=>d(Error(i))});s.addEventListener("abort",n,{once:!0});let a=setTimeout(()=>e.abort(),12e3);try{let l=(async()=>{let d=await fetch(t,{cache:"no-store",signal:s}),c=await d.json();if(!d.ok||!c.ok)throw Error(c.message||i);return c})();return await Promise.race([l,o])}finally{clearTimeout(a),s.removeEventListener("abort",n)}}loadFile(t,e=!1){let i=this.result,s=this.fileDetails.get(t);if(!i?.ticket||s&&(!e||!s.error))return;let n={};this.fileDetails=new Map(this.fileDetails).set(t,{request:n});let o=()=>this.result===i&&this.fileDetails.get(t)?.request===n;this.detailQueue=this.detailQueue.then(async()=>{if(!o()||!this.openFiles.has(t))return;n.controller=new AbortController;let a=new URL("native-preview-file",Q());a.search=new URLSearchParams({ticket:i.ticket,direction:i.intent,path:t});let l;try{let d=await this.readNativeJson(a,n.controller,"Diff request timed out. Retry this file.");if(d.ticket!==i.ticket||d.intent!==i.intent||d.file?.path!==t)throw Error("The diff no longer matches this Preview. Run a fresh Preview.");l={file:d.file}}catch(d){l={error:d.message}}o()&&(this.fileDetails=new Map(this.fileDetails).set(t,l))})}updated(t){if(this.mode==="changes"&&this.toggleAttribute?.("shown",!!(this.result||this.error||this.pending||this.config?.apply_operation||this.config?.save_operation||this.applyMessage||this.saveMessage||this.rollbackReceipt)),this.mode==="structure"&&t.has("treeErrors")&&this.renderRoot.querySelector("vaadin-grid")?.requestContentUpdate(),t.has("scopeDirty")&&this.scopeDirty&&this.invalidateResult(),t.has("rollbackReceipt")&&this.showRollbackReceipt(),t.has("backendVersion")&&t.get("backendVersion")!==this.backendVersion&&this.invalidateResult(),t.has("blocked")&&this.blocked&&(this.confirmOpen=!1,this.saveConfirmOpen=!1,this.applyConfirmOpen=!1),t.has("config")&&this.config){this.recoveryReceived=performance.now(),t.get("config")?.apply_operation?.operation_id!==this.config.apply_operation?.operation_id&&(this.recoveryConfirm=null),!this.config.apply_operation&&this.config.apply_status&&!this.rollbackReceipt&&(this.applyMessage=this.config.apply_status.message?`Recorded Apply outcome: ${this.config.apply_status.message}`:""),t.get("config")?.save_operation&&!this.config.save_operation&&this.config.save_status&&(this.error=this.config.save_status.ok?"":this.config.save_status.message||"",this.saveMessage=this.config.save_status.ok&&this.config.save_status.message||"");let e=JSON.stringify([this.config.confirmed,this.config.prepared,this.config.error]);e!==this.readinessKey&&(this.readinessKey=e,this.invalidateResult());let i=JSON.stringify(this.config.selection);i!==this.selectionKey&&(this.selectionKey=i,this.draft=structuredClone(this.config.selection||{include:[],exclude:[]}),this.setDraftDirty(!1),this.invalidateResult()),this.source!==this.config.source&&(this.source=this.config.source,this.invalidateResult())}t.has("connection")&&!["connected","http"].includes(this.connection)&&(this.invalidateResult(),this.confirmOpen=!1)}provideTree=(t,e)=>{let i=this.treeEpoch;this.treeQueue=this.treeQueue.then(()=>{if(i===this.treeEpoch)return this.loadTreePage(t,e,i)})};async loadTreePage({parentItem:t,page:e,pageSize:i},s,n){let o=t?.path||"",a,l,d,c=new AbortController;this.treeRead=c;try{let u=new URL("native-tree",Q());o&&u.searchParams.set("path",o),u.searchParams.set("page",String(e)),u.searchParams.set("page_size",String(i));let p=await this.readNativeJson(u,c,"Folder request timed out. Refresh the tree to retry.");if(!Array.isArray(p.items)||!Number.isInteger(p.size))throw Error("Cannot load this folder.");({items:a,size:l}=p)}catch(u){a=[],l=e*i,d=u.message}finally{this.treeRead===c&&(this.treeRead=null)}n===this.treeEpoch&&(d&&(this.treeErrors=new Map(this.treeErrors).set(o,d)),s(a,l))}refreshTree(){this.resetTreeReads(),this.treeErrors=new Map,this.renderRoot.querySelector("vaadin-grid")?.clearCache()}resetTreeReads(){this.treeEpoch++,this.treeRead?.abort(),this.treeRead=null,this.treeQueue=Promise.resolve()}setDraftDirty(t){this.dirty=t,this.draftChanged?.(t)}folderSelected(t,e=this.draft){let i=!1,s=-1;for(let[n,o]of[[!0,e.include],[!1,e.exclude]])for(let a of o)(t===a||t.startsWith(a+"/"))&&a.length>s&&(i=n,s=a.length);return i}folderState(t){let e=this.folderSelected(t),i=[...this.draft.include,...this.draft.exclude].some(s=>s.startsWith(t+"/")&&this.folderSelected(s)!==e);return{checked:e,indeterminate:i}}toggleFolder(t,e){let i=n=>n!==t&&!n.startsWith(t+"/"),s={include:this.draft.include.filter(i),exclude:this.draft.exclude.filter(i)};this.folderSelected(t,s)!==e&&s[e?"include":"exclude"].push(t),s.include.sort(),s.exclude.sort(),this.draft=s,this.setDraftDirty(!0),this.invalidateResult()}async act(t,e={}){if(this.pending||this.blocked)return;this.pending=!0,this.invalidateResult(),this.error="",this.confirmOpen=!1;let i=this.displayEpoch;try{let s=await this.runCommand(t,t==="native_confirm_selection"?{include:this.draft.include,exclude:this.draft.exclude}:e);s?.native_result&&t==="native_preview"&&i===this.displayEpoch&&["connected","http"].includes(this.connection)&&(this.result=s.native_result),t==="native_confirm_selection"&&this.setDraftDirty(!1)}catch(s){this.error=s.message}finally{this.pending=!1}}setSaveAcknowledgement(t,e,i){let s=t==="parents"?"parentsAck":"scopeAck";if(this.blocked||this.pending||!this.saveReview||!["connected","http"].includes(this.connection)){i&&(i.checked=this[s]);return}this[s]=!!e,i&&(i.checked=this[s])}nativeSaveMessage(t){if(t?.native_result?.message)return t.native_result.message;let e=t?.command_record,i=e?.result;return e?.status==="terminal"?`${i?.message||"Recorded Save command completed."}${i?.commit?` Commit ${i.commit}`:""} No publication was repeated.`:"Save command is already accepted or its outcome is uncertain. Inspect publication status; no publication was repeated."}async reviewSave(){if(this.fileChoiceBlocked()||this.dirty)return;let t=this.displayEpoch,e=this.result;this.pending=!0,this.saveReview=null,this.saveMessage="",this.error="",this.parentsAck=!1,this.scopeAck=!1;try{let i=await this.runCommand("native_review_save",{selected:[...this.selectedFiles],subject:this.saveSubject,...this.result?.ticket?{preview_ticket:this.result.ticket}:{}});t===this.displayEpoch&&e===this.result&&["connected","http"].includes(this.connection)&&(this.saveReview=i?.native_result?.review_id?i.native_result:null,this.saveReview||(this.saveMessage="Review is diagnostic only; request a fresh Review Save."))}catch(i){this.error=i.message}finally{this.pending=!1}}async confirmSave(){if(this.blocked||this.pending||!this.saveReview)return;let t=this.saveReview;if(t.parent_required&&!this.parentsAck||t.scope_changed&&!this.scopeAck)return;let e={review_id:t.review_id,parents_ack:this.parentsAck,scope_ack:this.scopeAck};this.pending=!0,this.invalidateResult(),this.error="";try{let i=await this.runCommand("native_save",e);this.saveMessage=this.nativeSaveMessage(i)}catch(i){this.error=i.message}finally{this.pending=!1}}async inspectSave(){let t=this.config?.save_operation;if(!(this.pending||!t||!t.inspect_available||!["connected","http"].includes(this.connection))){this.pending=!0,this.invalidateResult(),this.error="";try{let e=await this.runCommand("native_inspect_save",{operation_id:t.operation_id});this.saveMessage=this.nativeSaveMessage(e)}catch(e){this.error=e.message}finally{this.pending=!1}}}async loadHistory(t=0){if(this.blocked||this.pending||this.dirty||!this.config?.prepared||!["connected","http"].includes(this.connection))return;let e=this.history;this.invalidateResult();let i=this.displayEpoch;this.pending=!0,this.error="";try{let s=await this.runCommand("native_history",t?{offset:t,source:e?.source,scope:e?.scope}:{});i===this.displayEpoch&&["connected","http"].includes(this.connection)&&(this.history=s?.native_result||null)}catch(s){this.error=s.message}finally{this.pending=!1}}async chooseHistory(t){if(this.blocked||this.pending||!["connected","http"].includes(this.connection)||!this.history?.commits.some(i=>i.commit===t))return;this.applyReview=null,this.applyConfirmOpen=!1,this.historyDiff=null,this.historySelected=new Set;let e=++this.displayEpoch;this.pending=!0,this.error="";try{let i=await this.runCommand("native_history_diff",{commit:t});e===this.displayEpoch&&["connected","http"].includes(this.connection)&&(this.historyDiff=i?.native_result||null)}catch(i){this.error=i.message}finally{this.pending=!1}}toggleHistory(t,e,i){if(this.blocked||this.pending||!["connected","http"].includes(this.connection)||!this.historyDiff?.paths.includes(t)){i&&(i.checked=this.historySelected.has(t));return}let s=new Set(this.historySelected);e?s.add(t):s.delete(t),this.historySelected=s,this.applyReview=null,this.applyConfirmOpen=!1}async reviewRestore(){if(this.blocked||this.pending||this.dirty||!this.historyDiff||!this.historySelected.size||!["connected","http"].includes(this.connection))return;let t=this.displayEpoch,e=this.historyDiff;this.applyReview=null,this.applyConfirmOpen=!1,this.applyAck=!1,this.applyParentsAck=!1,this.applyBackupAck=!1,this.pending=!0,this.error="";try{let i=await this.runCommand("native_review_restore",{commit:e.commit,selected:[...this.historySelected]});t===this.displayEpoch&&e===this.historyDiff&&["connected","http"].includes(this.connection)&&(this.applyReview=i?.native_result?.review_id?i.native_result:null)}catch(i){this.error=i.message}finally{this.pending=!1}}historyTemplate(t){return h`<vaadin-button data-testid="native-history" ?disabled=${t||this.dirty||!this.config?.prepared} @click=${()=>this.loadHistory()}>Git History</vaadin-button>
      ${this.history?h`<h3>Reachable Git history</h3><p>Prepared source: <code>${this.history.source}</code></p>
        ${this.history.commits.map(e=>h`<p><vaadin-button ?disabled=${t} @click=${()=>this.chooseHistory(e.commit)}>${e.subject} — ${e.date}</vaadin-button> <code>${e.commit}</code></p>`)}
        ${this.history.next_offset!==null?h`<vaadin-button ?disabled=${t} @click=${()=>this.loadHistory(this.history.next_offset)}>Next history page</vaadin-button>`:h`<p>End of reachable history.</p>`}`:f}
      ${this.historyDiff?h`<h3>Historical raw Git diff</h3><p>${this.historyDiff.semantics}: <code>${this.historyDiff.commit}</code></p><pre>${this.historyDiff.patch||"No selected-scope content changes in this commit."}</pre>
        <h4>Choose exact Restore files</h4><p>Restore replaces newer selected edits with this historical state. Files absent in the selected commit are deleted. Other files remain unchanged.</p>
        ${this.historyDiff.paths.map(e=>h`<p><vaadin-checkbox .label=${`Restore file: ${e}`} .checked=${this.historySelected.has(e)} ?disabled=${t} @change=${i=>this.toggleHistory(e,i.target.checked,i.target)}></vaadin-checkbox></p>`)}
        <vaadin-button data-testid="native-review-restore" ?disabled=${t||!this.historySelected.size} @click=${()=>this.reviewRestore()}>Restore Preview</vaadin-button>`:f}`}applyAttributesText(t){let e=i=>typeof i=="number"?i.toString(8).padStart(4,"0"):i;return JSON.stringify((t||[]).map(i=>({...i,current:i.current?{...i.current,mode:e(i.current.mode)}:null,changes:Object.fromEntries(Object.entries(i.changes||{}).map(([s,n])=>[s,s==="mode"?{before:e(n.before),after:e(n.after)}:n]))})),null,2)}setApplyAcknowledgement(t,e,i){if(["applyAck","applyParentsAck","applyBackupAck"].includes(t)){if(this.blocked||this.pending||!this.applyReview||!["connected","http"].includes(this.connection)||t==="applyBackupAck"&&!this.applyReview.backup_warning){i&&(i.checked=this[t]);return}this[t]=!!e,i&&(i.checked=this[t])}}async reviewApply(){if(this.fileChoiceBlocked()||this.dirty||!this.selectedFiles.size)return;let t=this.displayEpoch,e=this.result;this.pending=!0,this.applyReview=null,this.applyAck=!1,this.applyParentsAck=!1,this.applyBackupAck=!1,this.error="";try{let i=await this.runCommand("native_review_apply",{selected:[...this.selectedFiles],...this.result?.ticket?{preview_ticket:this.result.ticket}:{}});t===this.displayEpoch&&e===this.result&&["connected","http"].includes(this.connection)&&(this.applyReview=i?.native_result?.review_id?i.native_result:null)}catch(i){this.error=i.message}finally{this.pending=!1}}async confirmApply(){if(this.blocked||this.pending||!this.applyReview||this.applyReview.file_metadata_required&&!this.applyAck||this.applyReview.parent_required&&!this.applyParentsAck||this.applyReview.backup_unavailable||this.applyReview.backup_warning&&!this.applyBackupAck||!["connected","http"].includes(this.connection))return;let t={review_id:this.applyReview.review_id,metadata_ack:this.applyAck,backup_ack:this.applyBackupAck,parents_ack:this.applyParentsAck};this.pending=!0,this.invalidateResult(),this.error="";try{let e=await this.runCommand("native_apply",t);this.applyMessage=e?.native_result?.message||e?.message||"Apply command recorded; inspect recovery."}catch(e){this.error=e.message}finally{this.pending=!1}}recoveryActionCurrent(t){let e=this.config?.apply_operation?.operation_id||this.config?.apply_status?.command_id;return this.recoveryAction===t&&this.isConnected!==!1&&(!e||e===t.ownerId)}rollbackUnconfirmed(t){return!!(this.rollbackReceipt&&this.rollbackReceipt.ownerId===t?.operation_id&&!this.rollbackReceipt.settled)}showRollbackReceipt(){let t=this.rollbackReceipt,e=this.recoveryAction;!t||this.config?.apply_operation?.operation_id&&this.config.apply_operation.operation_id!==t.ownerId||t.settled&&e?.command==="native_rollback_apply"&&e.ownerId===t.ownerId&&(this.pending=!1,this.recoveryError?.action===e&&this.error===this.recoveryError.message&&(this.error="",this.recoveryError=null))}async resolveApply(t,e=!1){let i=this.config?.apply_operation;if(this.pending||!i?.available||!["connected","http"].includes(this.connection)||i.storage&&["native_leave_apply","native_verify_apply","native_reboot_host"].includes(t)||t==="native_reboot_host"&&(this.rebootAttempted===i.operation_id||!e||!i.recovery_status?.reboot_available||this.recoveryRemaining(i)>0)||t==="native_verify_apply"&&(!e||!i.recovery_status?.verify_available)||t==="native_rollback_apply"&&(i.recovery_status?.rollback_blocked||this.rollbackUnconfirmed(i)))return;t==="native_reboot_host"&&(this.rebootAttempted=i.operation_id);let s={command:t,ownerId:i.operation_id};this.recoveryAction=s,t==="native_rollback_apply"&&(this.applyMessage=""),this.recoveryConfirm=null,this.pending=!0,this.invalidateResult(),this.error="";try{let n=await this.runCommand(t,{operation_id:i.operation_id,...t==="native_reboot_host"?{confirmed:!0}:{}});if(!this.recoveryActionCurrent(s)||n?.observerDetached)return;t!=="native_rollback_apply"&&(this.applyMessage=[n?.native_result?.message||n?.message||"Recovery command recorded",n?.native_result?.reason].filter(Boolean).join(" ")),this.showRollbackReceipt()}catch(n){if(!this.recoveryActionCurrent(s))return;t==="native_rollback_apply"&&this.rollbackReceipt?.settled&&this.rollbackReceipt.ownerId===s.ownerId||(this.error=n.message,this.recoveryError={action:s,message:n.message})}finally{this.recoveryActionCurrent(s)&&(this.pending=!1)}}applyTemplate(t,e=!0){let i=this.applyReview,s=e?this.config?.apply_operation:null,n=i?.write_policy==="restore";return h`${e&&this.rollbackReceipt?h`<p role="status" aria-live="polite" data-testid="native-rollback-status" data-status=${this.rollbackReceipt.kind}>${this.rollbackReceipt.message}</p>`:f}${this.result&&this.result.intent!=="save"?h`<vaadin-button data-testid="native-review-apply" ?disabled=${t||this.dirty||!this.selectedFiles.size} @click=${()=>this.reviewApply()}>Review Apply</vaadin-button>`:f}
      ${i?h`<h3>${n?"Review exact historical Restore":"Review Apply to Home Assistant"}</h3>${n?h`<p>Historical target <code>${i.target_commit}</code></p>`:f}<p>${i.message}</p>${i.service_policy?h`<p data-testid="native-apply-lifecycle">${i.storage?"Stop Core, apply the exact reviewed .storage patch, check configuration, then start Core and verify readiness":"After validation: "+(i.service_policy.restart?"restart Core once and verify readiness":"use the reviewed reload policy")}. Recovery remains available if the outcome is uncertain.</p>`:f}<p>Source <code>${i.source}</code></p><pre>${i.patch||"Metadata only"}</pre>
        <pre>${this.applyAttributesText(i.attributes)}</pre><h4>Separate parent attribute group</h4><pre>${this.applyAttributesText(i.parent_changes)}</pre>
        <vaadin-checkbox label="Approve displayed parent attribute deltas and required new parent attributes" .checked=${this.applyParentsAck} ?disabled=${t} @change=${o=>this.setApplyAcknowledgement("applyParentsAck",o.target.checked,o.target)}></vaadin-checkbox>
        <vaadin-checkbox .label=${n?"Approve all exact historical file UID, GID and full modes":"Approve displayed file attribute deltas and required creation attributes"} .checked=${this.applyAck} ?disabled=${t} @change=${o=>this.setApplyAcknowledgement("applyAck",o.target.checked,o.target)}></vaadin-checkbox>
        <p>Backup admission: ${i.backup_status}</p>
        ${i.backup_warning?h`<vaadin-checkbox .label=${n?"Continue without a fresh backup for this exact Restore":"Continue without a fresh backup for this reviewed Apply"} .checked=${this.applyBackupAck} ?disabled=${t} @change=${o=>this.setApplyAcknowledgement("applyBackupAck",o.target.checked,o.target)}></vaadin-checkbox>`:f}
        <vaadin-button data-testid="native-confirm-apply" ?disabled=${t||i.file_metadata_required&&!this.applyAck||i.parent_required&&!this.applyParentsAck||i.backup_unavailable||i.backup_warning&&!this.applyBackupAck} @click=${()=>{!t&&this.applyReview&&(this.applyConfirmOpen=!0)}}>${n?"Confirm exact Restore":"Confirm Apply"}</vaadin-button>
        <vaadin-confirm-dialog .opened=${this.applyConfirmOpen} .header=${n?"Replace selected files exactly?":"Apply reviewed patch?"} .confirmText=${n?"Restore exact historical state":"Apply to Home Assistant"} cancel-button-visible @cancel=${()=>{this.applyConfirmOpen=!1,n&&this.chooseHistory(this.historyDiff?.commit)}} @confirm=${()=>this.confirmApply()}><p>${n?"Replace selected bytes, existence and required historical attributes. Newer selected edits are overwritten.":"Apply only this immutable patch and explicitly approved attributes."} ${i.storage?"Core is stopped before the recovery point is captured. Any selected change while stopping requires a new Review.":"A recovery point is captured first."} ${!i.storage&&i.service_policy?.restart?"Successful validation is followed by one Core restart; this replaces YAML and theme reloads.":""}</p></vaadin-confirm-dialog>`:f}
      ${s?h`<p>Native ${s.write_policy==="restore"?"exact Restore":"Apply"} ${s.phase}. Recovery is explicit; nothing repeats on reload.</p>
        ${s.storage?h`<p>Whole .storage recovery. Roll Back rewinds ALL storage changes since the stopped checkpoint, including credentials and integration settings. Core remains stopped. Private copies can enter whole-config backups. Stop/Start never repeat. Roll Back requires positively stopped Core and no pending Start; no automatic compensation. Stop: ${s.storage_lifecycle?.stop?.outcome||"no recorded request"}. Start: ${s.storage_lifecycle?.start?.outcome||"no recorded request"}. ${s.recovery_status?.reason||""}</p>`:f}
        <vaadin-button data-testid="native-inspect-apply" ?disabled=${this.pending||!s.available||!["connected","http"].includes(this.connection)} @click=${()=>this.resolveApply("native_inspect_apply")}>${s.write_policy==="restore"?"Inspect Restore":"Inspect Apply"}</vaadin-button>
        <vaadin-button data-testid="native-rollback-apply" ?disabled=${this.pending||this.rollbackUnconfirmed(s)||!s.available||s.recovery_status?.rollback_blocked||!["connected","http"].includes(this.connection)} @click=${()=>this.resolveApply("native_rollback_apply")}>Roll Back</vaadin-button>
        ${!s.storage&&s.lifecycle&&!["returned_success","returned_error","never_sent"].includes(s.lifecycle.outcome)?h`<p data-testid="native-calm-wait">Please allow Home Assistant time to recover. Last observed Core readiness: ${s.recovery_status?.core||"unknown"}. Elapsed: ${Math.max(0,300-this.recoveryRemaining(s))} seconds of the original 300-second wait. Original deadline: ${this.recoveryDeadline(s)}. No restart or reboot repeats automatically.</p><p>Restart response: ${s.lifecycle.outcome}. The original request is never repeated. ${s.recovery_status?.rollback_blocked?"Roll Back is blocked until a verified new host boot because the old restart could still execute.":""}</p>
          ${s.recovery_status?.reboot?h`<p>Host reboot attempt: ${s.recovery_status.reboot.outcome}. This attempt is consumed and will not repeat. ${!s.recovery_status.new_boot&&!["returned_error","never_sent"].includes(s.recovery_status.reboot.outcome)?"Core readiness cannot settle a possible host reboot; Verify waits for a positively new host boot.":""}</p>`:f}
          <vaadin-button data-testid="native-verify-apply" ?disabled=${this.pending||!s.available||!s.recovery_status?.verify_available||!["connected","http"].includes(this.connection)} @click=${()=>{!this.pending&&s.available&&s.recovery_status?.verify_available&&(this.recoveryConfirm="native_verify_apply")}}>Verify Apply</vaadin-button>
          <vaadin-button data-testid="native-reboot-host" ?disabled=${this.pending||this.rebootAttempted===s.operation_id||!s.available||!s.recovery_status?.reboot_available||this.recoveryRemaining(s)>0||!["connected","http"].includes(this.connection)} @click=${()=>{!this.pending&&s.available&&s.recovery_status?.reboot_available&&!this.recoveryRemaining(s)&&(this.recoveryConfirm="native_reboot_host")}}>${this.recoveryRemaining(s)>0?`Reboot HA (${this.recoveryRemaining(s)})`:"Reboot HA"}</vaadin-button>
          <vaadin-confirm-dialog .opened=${!!this.recoveryConfirm} .header=${this.recoveryConfirm==="native_reboot_host"?"Reboot Home Assistant host?":"Verify current Apply configuration?"} confirm-text="Confirm" cancel-button-visible @cancel=${()=>{this.recoveryConfirm=null}} @confirm=${()=>this.resolveApply(this.recoveryConfirm,!0)}><p>${this.recoveryConfirm==="native_reboot_host"?"Send one non-forced host reboot request. This interrupts Home Assistant and the other Apps on this host. The original recovery point remains. A lost response never enables a retry.":"Verify current selected files, attributes, Home Assistant configuration and readiness. This does not prove the original restart outcome or count. A late same-boot restart cannot be ruled out."}</p></vaadin-confirm-dialog>`:f}
        ${!s.storage&&!s.app_service&&(!s.lifecycle||["returned_success","returned_error","never_sent"].includes(s.lifecycle.outcome))?h`<vaadin-button data-testid="native-leave-apply" ?disabled=${this.pending||!s.available||!["connected","http"].includes(this.connection)} @click=${()=>this.resolveApply("native_leave_apply")}>Leave as Is</vaadin-button>`:f}`:f}
      ${this.applyMessage&&this.applyMessage!==this.rollbackReceipt?.message?h`<p role="status">${this.applyMessage}</p>`:f}`}saveTemplate(t){let e=this.saveReview;return h`${this.config?.save_operation?h`<p role="status">${this.config.save_operation.phase==="recovery_required"?"Native Save publication is fenced. Inspect checks evidence and never retries publication.":"Save is running. Other actions remain disabled."}</p><vaadin-button data-testid="native-inspect-save" ?disabled=${this.pending||!this.config.save_operation.inspect_available||!["connected","http"].includes(this.connection)} @click=${()=>this.inspectSave()}>Inspect Save publication</vaadin-button>`:f}
      ${this.saveMessage?h`<p role="status" data-testid="native-save-message">${this.saveMessage}</p>`:f}
      ${this.result&&this.result.intent!=="apply"?h`<vaadin-text-field label="Commit subject" .value=${this.saveSubject} ?disabled=${t} @value-changed=${i=>{this.saveSubject!==i.detail.value&&(this.saveSubject=i.detail.value,this.saveReview=null)}}></vaadin-text-field>
        <vaadin-button data-testid="native-review-save" ?disabled=${t||this.dirty} @click=${()=>this.reviewSave()}>Review Save</vaadin-button>`:f}
      ${e?h`<section data-testid="native-save-review"><h3>Review Save to Git</h3><p>Source <code>${e.source}</code>, branch <code>${e.branch}</code></p><p>Commit subject: ${e.subject}</p>
        <p>Only these selected files and the exact reviewed controls enter Git. Save never writes live Home Assistant files.</p>
        ${e.files.map(i=>h`<vaadin-details opened><vaadin-details-summary slot="summary">${i.path}</vaadin-details-summary><p>${this.metadataText(i.metadata)}</p><pre>${i.patch||"No content patch; file attributes are reviewed above."}</pre></vaadin-details>`)}
        <h4>Shared parent metadata changes</h4><p>These directory attributes are shared history observations, separate from file choices.</p>
        ${e.parent_changes.map(i=>h`<p><code>${i.path}</code>: ${this.metadataText(i)}</p>`)}
        ${e.parent_changes.length||e.parent_required?h`<vaadin-checkbox label="Include these shared parent attributes" .checked=${this.parentsAck} ?disabled=${t} @change=${i=>this.setSaveAcknowledgement("parents",i.target.checked,i.target)}></vaadin-checkbox><p>${e.parent_required?"Required: selected files need new parent records.":"Optional: leaving unchecked preserves historical parent attributes."}</p>`:h`<p>No parent attribute changes.</p>`}
        ${e.scope_changed?h`<h4>Atomic folder configuration and index-only exclusions</h4><p>These removals leave live files untouched.</p>${e.exclusions.map(i=>h`<p>Remove from Git index: <code>${i}</code></p>`)}
          <vaadin-checkbox label="Approve this complete folder/control and exclusion group" .checked=${this.scopeAck} ?disabled=${t} @change=${i=>this.setSaveAcknowledgement("scope",i.target.checked,i.target)}></vaadin-checkbox>
          <vaadin-details><vaadin-details-summary slot="summary">Exact folder control before / after</vaadin-details-summary><pre>${e.previous_scope_document||"No previous control document."}</pre><pre>${e.scope_document}</pre></vaadin-details>`:f}
        ${e.ambiguous_preserved.length?h`<p>Unproven old ownership: these repository entries are preserved.</p>${e.ambiguous_preserved.map(i=>h`<p><code>${i}</code></p>`)}`:f}
        <vaadin-details><vaadin-details-summary slot="summary">Exact permissions control before / after</vaadin-details-summary><pre>${e.previous_permissions||"No historical numeric metadata."}</pre><pre>${this.parentsAck?e.permissions_with_parents:e.permissions_preserved||"Parent acknowledgement required before this manifest can be saved."}</pre></vaadin-details>
        <vaadin-button data-testid="native-confirm-save" ?disabled=${t||e.parent_required&&!this.parentsAck||e.scope_changed&&!this.scopeAck} @click=${()=>{this.saveConfirmOpen=!0}}>Confirm Save to Git</vaadin-button>
      </section>`:f}
      <vaadin-confirm-dialog .opened=${this.saveConfirmOpen&&!t} header="Publish reviewed Save?" confirm-text="Save to Git" cancel-button-visible @confirm=${()=>this.confirmSave()} @cancel=${()=>{this.saveConfirmOpen=!1}}><p>Publish only the selected files and exact reviewed control groups to ${e?.branch||""}?</p><p>${e?.subject||""}</p><p>Live Home Assistant files remain unchanged.</p></vaadin-confirm-dialog>`}treeName=(t,e,i)=>{let s=t.firstElementChild;if(!s){s=document.createElement("vaadin-grid-tree-toggle"),s.addEventListener("expanded-changed",p=>{let g=p.detail.value;if(g===s.renderedExpanded||s.leaf)return;let E=this.renderRoot.querySelector("vaadin-grid");g?E.expandItem(s.treeItem):E.collapseItem(s.treeItem)});let u=document.createElement("span");u.className="tree-icon",u.setAttribute("aria-hidden","true"),s.append(u,document.createTextNode("")),t.append(s,document.createElement("span"))}let{item:n,expanded:o,level:a,hasChildren:l}=i;s.treeItem=n,s.renderedExpanded=o,s.dataset.treePath=n.path,s.level=a,s.leaf=!l,s.expanded=o;let d=n.kind==="directory"?"\u{1F4C1}":"\u{1F4C4}";s.firstChild.textContent!==d&&(s.firstChild.textContent=d),s.lastChild.textContent!==n.name&&(s.lastChild.textContent=n.name);let c=this.treeErrors.get(n.path);Ie(h`${n.reason?h`<span class="muted">${n.reason}</span>`:f}
      ${c?h`<p role="alert" class="error">${c}</p><vaadin-button theme="small" @click=${()=>this.refreshTree()}>Retry loading ${n.name}</vaadin-button>`:f}`,t.lastElementChild)};treeCheckbox(t,e){if(t.kind!=="directory")return f;let i=this.folderState(t.path);return h`<vaadin-checkbox aria-label=${`Track folder ${t.name}`} data-track-path=${t.path}
      .checked=${et(i.checked)} .indeterminate=${et(i.indeterminate)} ?disabled=${e||!t.selectable}
      @change=${s=>{this.blocked||this.pending||!t.selectable||this.toggleFolder(t.path,this.folderState(t.path).indeterminate||s.target.checked)}}></vaadin-checkbox>`}structureTemplate(t){let e=this.treeErrors.get("");return h`<h2>Tracked Structure</h2>
      <div class="actions">
        <vaadin-button data-testid="native-prepare" ?disabled=${t} @click=${()=>this.act("native_prepare")}>Refresh Git Source</vaadin-button>
        <vaadin-button data-testid="native-refresh-tree" ?disabled=${t} @click=${()=>this.refreshTree()}>Refresh Tree</vaadin-button>
      </div>
      <p>Source: <code>${this.config?.source||"Refresh Git Source required"}</code></p>
      ${e?h`<p role="alert" class="error">${e}</p>`:f}
      <vaadin-grid id="native-folders" data-testid="native-folders" aria-label="Tracked folder structure"
        item-id-path="path" item-has-children-path="hasChildren" .dataProvider=${this.provideTree}>
        <vaadin-grid-column header="Name" flex-grow="1" width="160px"
          .renderer=${this.treeName}></vaadin-grid-column>
        <vaadin-grid-column header="Track" flex-grow="0" width="75px"
          ${hr(i=>this.treeCheckbox(i,t),[t,this.draft])}></vaadin-grid-column>
      </vaadin-grid>
      <p>Include: <code>${this.draft.include.join(", ")||"(none)"}</code><br>Exclude: <code>${this.draft.exclude.join(", ")||"(none)"}</code></p>
      <div class="actions"><vaadin-button data-testid="native-confirm" ?disabled=${t||!this.dirty&&this.config?.confirmed}
        @click=${()=>{this.confirmOpen=!0}}>Confirm Selection</vaadin-button></div>
      <p role="status">${this.pending?"Working\u2026":this.dirty?"Confirm the updated selection.":this.config?.confirmed?"Folder configuration confirmed.":"Select and confirm the folders to track."}</p>
      ${this.error||this.config?.error?h`<p role="alert" class="error">${this.error||this.config.error}</p>`:f}
      <vaadin-confirm-dialog .opened=${this.confirmOpen&&!t} header="Confirm folder configuration" confirm-text="Confirm Selection" cancel-button-visible @confirm=${()=>this.act("native_confirm_selection")} @cancel=${()=>{this.confirmOpen=!1}}><p>Include recursively: ${this.draft.include.join(", ")||"(none)"}</p><p>Exclude recursively: ${this.draft.exclude.join(", ")||"(none)"}</p><p>This stores folder configuration only.</p></vaadin-confirm-dialog>`}render(){let t=this.blocked||this.pending||this.scopeDirty;if(this.mode==="structure")return this.structureTemplate(t);if(this.mode==="history")return h`<h2>Git History</h2>${this.historyTemplate(t)}${this.applyTemplate(t,!1)}
      ${this.error?h`<p role="alert" class="error">${this.error}</p>`:f}`;let e=this.result?.patches||[],i=e.length>0&&e.every(s=>this.unwrappedFiles.has(s.path));return h`<h2>Change List</h2>
      ${this.pending&&!this.result?h`<p role="status">Working…</p>`:f}
      ${this.error?h`<p role="alert" class="error">${this.error}</p>`:f}
      ${this.result?h`<section data-testid="native-result">
        <div class="actions">
          <vaadin-button theme="secondary" ?disabled=${!e.length} @click=${()=>{this.unwrappedFiles=new Set(i?[]:e.map(s=>s.path))}}>${i?"Wrap All Lines":"Unwrap All Lines"}</vaadin-button>
          <vaadin-button theme="secondary" ?disabled=${t||!e.length} @click=${()=>this.selectAllFiles(!0)}>Select All</vaadin-button>
          <vaadin-button theme="secondary" ?disabled=${t||!e.length} @click=${()=>this.selectAllFiles(!1)}>Select None</vaadin-button>
          <vaadin-button theme="secondary" ?disabled=${!e.length} @click=${()=>this.expandAllFiles(!0)}>Expand All</vaadin-button>
          <vaadin-button theme="secondary" ?disabled=${!e.length} @click=${()=>this.expandAllFiles(!1)}>Collapse All</vaadin-button>
        </div>
        <h3>${this.result.intent==="apply"?"Git to HA":"HA to Git"}</h3>
        <p role="status" data-testid="native-selected-count">Selected files: ${this.selectedFiles.size} / ${e.length}</p>
        ${e.length?this.fileRows():h`<p>No file changes found.</p>`}
        <vaadin-details><vaadin-details-summary slot="summary">Preview source and diagnostics</vaadin-details-summary>
          <p>Source: <code>${this.result.source}</code></p><p>${this.result.normalization}</p>
          ${this.result.policies.map(s=>h`<p><code>${s.path}</code>: ${s.status} (${s.source})</p>`)}
          ${[...this.result.blocked,...this.result.issues].map(s=>h`<p><code>${s.path}</code>: ${s.reason}${s.policy?` (${s.policy}:${s.line} ${s.pattern})`:""}</p>`)}
        </vaadin-details>
      </section>`:f}
      ${this.saveTemplate(t)}${this.applyTemplate(t)}`}};customElements.define("ha-ops-native-preview",Hs);var js=class extends b{static properties={connection:{type:String},revision:{type:Number},state:{type:Object},view:{type:Object},confirmOpen:{type:Boolean},confirmMessage:{type:String},clientVersion:{type:String},backendVersion:{type:String},versionMismatchOpen:{type:Boolean},acceptedCommandId:{type:String},uncertainCommandId:{type:String},clientError:{type:String},rollbackReceipt:{attribute:!1},scopeDirty:{state:!0}};static styles=m`
    :host { display: contents; }
    vaadin-confirm-dialog.version-mismatch {
      --vaadin-confirm-dialog-width: min(420px, calc(100vw - 32px));
      --vaadin-confirm-dialog-max-width: calc(100vw - 32px);
    }
    vaadin-confirm-dialog.version-mismatch::part(backdrop) {
      background: rgba(0, 0, 0, 0.33);
    }
    vaadin-confirm-dialog.version-mismatch vaadin-button.version-mismatch-ack {
      --vaadin-button-background: #f6f8fa;
      --vaadin-button-border-color: #8c959f;
      --vaadin-button-border-radius: 6px;
      --vaadin-button-border-width: 1px;
      --vaadin-button-text-color: #24292f;
      font-weight: 700;
      margin-inline-end: 8px;
    }
    vaadin-confirm-dialog.version-mismatch vaadin-button.version-mismatch-ack:hover {
      --vaadin-button-background: #eaeef2;
      --vaadin-button-border-color: #6e7781;
    }
    vaadin-confirm-dialog.version-mismatch vaadin-button.version-mismatch-ack:focus-visible {
      outline: 2px solid #0969da;
      outline-offset: 2px;
    }
    .deleted-device-summary-row {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 10px;
      min-width: 0;
      width: 100%;
    }
    vaadin-details-summary::part(content) {
      width: 100%;
      min-width: 0;
    }
    .deleted-device-summary-left {
      min-width: 0;
      flex: 1 1 auto;
    }
    .deleted-device-summary-main {
      display: block;
      font-size: 1rem;
      font-weight: 700;
      overflow-wrap: anywhere;
    }
    .deleted-device-summary-meta {
      display: block;
      color: var(--ha-ops-muted-text, #57606a);
      font-size: .9rem;
      font-weight: 400;
      margin-top: 2px;
      overflow-wrap: anywhere;
    }
    .deleted-device-summary-identifier {
      flex: 0 1 auto;
      max-width: 48%;
      color: var(--ha-ops-muted-text, #57606a);
      font-size: .85rem;
      font-weight: 400;
      overflow-wrap: anywhere;
      text-align: right;
      white-space: normal;
    }
    .deleted-device-group li {
      min-width: 0;
      overflow-wrap: anywhere;
      word-break: break-word;
    }
    @media (max-width: 640px) {
      .deleted-device-summary-row {
        flex-wrap: wrap;
      }
      .deleted-device-summary-identifier {
        flex-basis: 100%;
        max-width: 100%;
        text-align: left;
      }
    }
  `;constructor(){super(),this.connection="connecting",this.revision=0,this.state={},this.view={},this.confirmOpen=!1,this.confirmMessage="",this.clientVersion=_e(window.__HA_OPS_BOOT_VERSION__)?String(window.__HA_OPS_BOOT_VERSION__):null,this.backendVersion=this.clientVersion,this.acknowledgedBackendVersion=null,this.versionMismatchOpen=!1,this.socket=null,this.pending=new Map,this.nextRequestId=1,this.reconnectTimer=null,this.httpPollTimer=null,this.reconnectStableTimer=null,this.reconnectDelayMs=1200,this.replayPending=!0,this.queuedFrames=[],this.shouldReconnect=!1,this.acceptedCommandId=null,this.uncertainCommandId=null,this.commandIntent=null,this.rollbackRequest=null,this.rollbackReceipt=null,this.clientError=""}connectedCallback(){super.connectedCallback(),this.directMode=window.haOpsDirect===!0,this.shouldReconnect=!0,this.connect(),window.__HA_OPS_ENABLE_TEST_HOOKS__===!0&&(window.__haOpsTestCloseWs=()=>this.socket?.close())}disconnectedCallback(){this.reconnectTimer&&clearTimeout(this.reconnectTimer),this.httpPollTimer&&clearTimeout(this.httpPollTimer),this.reconnectStableTimer&&clearTimeout(this.reconnectStableTimer),this.shouldReconnect=!1,this.httpReadEpoch=(this.httpReadEpoch||0)+1,this.httpReadController?.abort(),this.rollbackRequest?.resolveJournal?.({observerDetached:!0}),this.forgetCommandIntent(),this.socket&&this.socket.close(),super.disconnectedCallback()}createRenderRoot(){return this}updated(){this.resizeObserver||this.observeLayout()}actionButton(t,e,{disabled:i=!1,confirm:s="",payload:n={},theme:o="secondary"}={}){return h`<vaadin-button theme=${o} ?disabled=${i||!!(this.directMode&&!mo.has(t))}
      @click=${()=>this.issue(t,n,s)}>${e}</vaadin-button>`}issue(t,e={},i=""){if(i){this.confirmCommand={command:t,payload:e},this.confirmMessage=i,this.confirmOpen=!0;return}let s=new URL(t.replaceAll("_","-"),Q()).href;this.dispatchCommand(t,s,e).catch(n=>this.handleCommandError(n))}mutationBlocked(){return!!(this.commandIntent||this.acceptedCommandId||this.uncertainCommandId)||this.replayPending||!["connected","http"].includes(this.connection)||this.isRunning()||!!this.state.active_operation||!!(this.state.deleted_devices_recovery_phase&&this.state.deleted_devices_recovery_phase!=="none")||!!this.state.docker_build_cache_prune_fence}gitAccessBlocked(){return this.directMode||this.mutationBlocked()||!!this.state.deleted_devices_pending_confirmation||this.versionMismatchOpen}renderGitAccess(){let t=this.view.git_access||{},e=t.mode||"none",i=e==="manual"?"notice.git_auth_manual":e==="generated"?"notice.git_auth_generated":"notice.git_auth_no_key",s=t.uses_ssh?e==="none"?"notice.git_auth_ssh_hint":"":"notice.git_auth_non_ssh";return h`<section class="card wide" data-testid="git-access-section">
      <h2>${S("heading.git_access")}</h2>
      <p>${S(i)}</p>
      ${s?h`<p>${S(s)}</p>`:f}
      <div class="actions"><div class="action-row">${this.actionButton("generate_key",S(e==="generated"?"action.regenerate_deploy_key":"action.generate_deploy_key"),{disabled:this.gitAccessBlocked()})}</div></div>
      ${e==="generated"?h`<p>${S("notice.git_auth_generated_hint")}</p>
        <pre>${t.public_key||""}</pre>`:f}
    </section>`}runNative=async(t,e,i)=>{if(["native_prepare","native_confirm_selection","native_preview","native_review_save","native_review_apply","native_history","native_history_diff","native_review_restore"].includes(t))for(let o of this.querySelectorAll("ha-ops-native-preview"))o.mode!==i&&o.invalidateReview();let n=await this.dispatchCommand(t,new URL(t.replaceAll("_","-"),Q()).href,e);return n?.view&&this.applyBaseline(n),n};startDirectionalPreview(t){let e=this.view.native;this.scopeDirty||!e?.prepared||!e?.confirmed||this.directMode||this.state.deleted_devices_pending_confirmation||this.mutationBlocked()||this.querySelector('[data-testid="change-list"]')?.act("native_preview",{direction:t})}render(){if(!Object.keys(this.view||{}).length)return h`<main><section class="card wide" role="status"><h1>HA Ops</h1><p>${this.clientError||"Loading\u2026"}</p></section></main>`;let t=this.mutationBlocked(),e=!!this.state.deleted_devices_pending_confirmation,i=t||e||this.directMode,s=e?"pending decision":this.state.last_status||"idle",n=this.connection==="unknown"?"unknown":s==="success"?_.statusDone||"done":s,o=this.view.native,a=[o?.prepared?"":"Refresh Git Source.",!o?.confirmed||this.scopeDirty?"Confirm Selection in Tracked Structure.":""].filter(Boolean).join(" "),l=i||!!a;return h`
      <main>
        <div class="top-grid">
          <section class="card control-card">
            <div class="title-row"><h1>${S("title.site")}</h1><div class="header-badges">
              <ha-ops-status-badge .severity=${s} .label=${n} data-status-code=${s} data-connection-state=${this.connection} data-testid="status-badge"></ha-ops-status-badge>
              <ha-ops-status-badge severity="version" .label=${this.backendVersion||""} data-testid="version-badge"></ha-ops-status-badge>
            </div></div>
            <p>Review and publish selected changes with the native Git workflow.</p>
            <dl>
              <dt>${S("field.branch")}</dt><dd><code>${this.view.branch||""}</code></dd>
              <dt>${S("field.auth_mode")}</dt><dd>${this.view.auth_mode||""}</dd>
              <dt>${S("field.last_run")}</dt><dd>${this.view.display_times?.last_run_at||this.state.last_run_at||""}</dd>
            </dl>
            <p id="client-status" class="client-status" role="status">${this.clientError}</p>
            <div class="actions">
              <section class="action-section"><h2>HA to Git</h2><div class="action-row">
                <vaadin-button data-testid="native-preview-save" ?disabled=${l}
                  aria-describedby=${a?"native-preview-warning":f} @click=${()=>this.startDirectionalPreview("save")}>Preview HA to Git</vaadin-button>
              </div></section>
              <section class="action-section"><h2>Git to HA</h2><div class="action-row">
                <vaadin-button data-testid="native-preview-apply" ?disabled=${l}
                  aria-describedby=${a?"native-preview-warning":f} @click=${()=>this.startDirectionalPreview("apply")}>Preview Git to HA</vaadin-button>
              </div></section>
              ${a?h`<p id="native-preview-warning" data-testid="native-preview-warning" role="status">
                <ha-ops-status-badge severity="warning" label="Warning"></ha-ops-status-badge> ${a}
              </p>`:f}
              <section class="action-section"><h2>${S("heading.disk_usage")}</h2><div class="action-row">
                ${this.actionButton("disk_usage",S("action.check_disk_usage"),{disabled:i})}
                ${this.actionButton("docker_build_cache_prune",S("action.clear_docker_build_cache"),{disabled:i||!this.view.docker_build_cache?.available,confirm:S("confirm.docker_build_cache_prune")})}
              </div></section>
              ${this.view.docker_build_cache?.available?this.state.docker_build_cache_prune_fence?h`<p class="muted" role="status">${S("docker_prune.disabled.fence")}</p>`:f:h`<p class="muted" role="status">${this.view.docker_build_cache?.reason||""} ${this.view.docker_build_cache?.remedy||""}</p>`}
              <section class="action-section"><h2>${S("heading.deleted_devices")}</h2><div class="action-row">
                ${this.actionButton("deleted_devices_preview",S("action.check_deleted_devices"),{disabled:i})}
              </div></section>
              <section class="action-section"><h2>${S("heading.retained_devices")}</h2><div class="action-row">
                ${this.actionButton("retained_devices_preview",S("action.check_retained_devices"),{disabled:i})}
              </div></section>
            </div>
          </section>
          <section class="card details-card"><div class="details-header"><h2>${S("heading.log")}</h2></div>
            <ha-ops-log .writeWarnings=${this.view.native_live_write_warnings||[]} .journal=${o?.apply_operation?.journal||o?.apply_status?.journal||[]}
              .operation=${o?.apply_operation} .applyOutcome=${o?.apply_status} .connection=${this.connection} .csrf=${this.directCsrf}
              .lineContext=${JSON.stringify([this.state.last_action,this.state.last_run_at])} .lines=${[...this.state.last_details||[],...this.state.last_message&&this.state.last_details?.at(-1)!==this.state.last_message?[this.state.last_message]:[]]} .status=${this.state.last_status||"idle"}></ha-ops-log>
          </section>
        </div>
        <ha-ops-native-preview mode="changes" data-testid="change-list" .refreshState=${()=>this.loadHttpBaseline()}
          .rollbackReceipt=${this.rollbackReceipt} .backendVersion=${this.backendVersion} .config=${o}
          .scopeDirty=${this.scopeDirty} .blocked=${i} .connection=${this.connection} .runCommand=${(d,c)=>this.runNative(d,c,"changes")}></ha-ops-native-preview>
        ${this.state.active_operation?.phase==="recovery_required"?h`
          <section class="card wide" role="alert" data-testid="operation-recovery">
            <h2>${S("heading.manual_recovery")}</h2>
            <p>${S("notice.operation_uncertain").replace("{command}",this.state.active_operation.command||"Operation")}</p>
            <p>${this.state.active_operation.evidence?.guidance||this.state.active_operation.message||S("notice.inspect_affected_state")}</p>
            ${this.state.active_operation.evidence?.kind?h`<p>${S("recovery.observed_kind",{kind:this.state.active_operation.evidence.kind.replaceAll("_"," ")})}</p>`:f}
            ${Number.isInteger(this.state.active_operation.evidence?.observed_path_count)?h`
              <p>${S("recovery.observed_paths",{count:this.state.active_operation.evidence.observed_path_count})}</p>`:f}
            ${typeof this.state.active_operation.evidence?.refs_match_pre=="boolean"?h`
              <p>${S("recovery.pre_refs_match",{value:S(this.state.active_operation.evidence.refs_match_pre?"text.yes":"text.no")})}</p>`:f}
            ${this.state.active_operation.evidence?.optional_snapshot_recorded?h`
              <p>${S("recovery.snapshot_available",{value:S(this.state.active_operation.evidence.optional_snapshot_available?"text.yes":"text.no")})}</p>`:f}
            ${this.state.active_operation.evidence?.affected_targets?.length?h`
              <p>${S("label.affected_targets").replace("{targets}",this.state.active_operation.evidence.affected_targets.join(", "))}</p>`:f}
          </section>`:f}
        ${this.view.docker_prune_recovery&&this.view.docker_prune_recovery.kind!=="idle"?h`
          <section class="card wide" role="alert" data-testid="docker-prune-recovery">
            <h2>${S("heading.disk_usage")}</h2>
            <p>${this.view.docker_prune_recovery?.kind==="corrupt"?S("message.docker_prune_ambiguity_corrupt"):this.view.docker_prune_recovery?.phase==="accepted"?S("message.docker_prune_phase_accepted"):this.view.docker_prune_recovery?.phase==="dispatching"?S("message.docker_prune_phase_dispatching"):S("message.docker_prune_ambiguity_valid")}</p>
            ${this.view.docker_prune_recovery?.phase==="resolution_required"?this.actionButton("docker_build_cache_prune_resolve",S("action.acknowledge_docker_prune"),{disabled:this.directMode||!!(this.acceptedCommandId||this.uncertainCommandId||this.replayPending)||!["connected","http"].includes(this.connection),payload:this.view.docker_prune_recovery.kind==="corrupt"?{mode:"corrupt",recovery_token:this.view.docker_prune_recovery.recovery_token}:{mode:"operation",operation_id:this.view.docker_prune_recovery.operation_id}}):f}
          </section>`:f}
        <div id="reactive-previews" data-testid="reactive-previews">${this.previewTemplate()}</div>
        ${this.renderGitAccess()}
        <section class="card wide"><h2>Direct HTTPS recovery</h2>
          ${this.directMode?h`<p>Recovery transport only. Normal Git and tool actions are disabled. Reload obtains a fresh protected session; commands never replay.</p>`:h`<p>${this.view.direct_access?.message||"Previously authorized browsers can use configured HTTPS recovery while Core is unavailable."}</p><vaadin-button data-testid="direct-allow-browser" ?disabled=${!this.view.direct_access?.available||this.directBusy} @click=${this.allowDirectBrowser}>Allow this browser</vaadin-button>`}
        </section>
        ${this.directMode?f:h`<ha-ops-native-preview mode="structure" data-testid="tracked-structure"
          .backendVersion=${this.backendVersion} .config=${o} .blocked=${i}
          .draftChanged=${d=>{this.scopeDirty=d}}
          .connection=${this.connection} .runCommand=${(d,c)=>this.runNative(d,c,"structure")}></ha-ops-native-preview>
        <ha-ops-native-preview mode="history" data-testid="git-history" .backendVersion=${this.backendVersion} .config=${o}
          .scopeDirty=${this.scopeDirty} .blocked=${i} .connection=${this.connection} .runCommand=${(d,c)=>this.runNative(d,c,"history")}></ha-ops-native-preview>`}
      </main>
      <vaadin-confirm-dialog
        .opened=${this.confirmOpen}
        .message=${this.confirmMessage}
        .confirmText=${_.confirm}
        cancel-button-visible
        @confirm=${this.confirmMutation}
        @cancel=${()=>{this.confirmOpen=!1,this.confirmCommand=null}}
      ></vaadin-confirm-dialog>
      <vaadin-confirm-dialog
        class="version-mismatch"
        .opened=${this.versionMismatchOpen}
        .header=${_.versionMismatchTitle||"New HA Ops Version Available"}
        .message=${this.versionMismatchMessage()}
        .confirmText=${_.reloadHaOps||"Reload HA Ops"}
        reject-button-visible
        @confirm=${this.reloadHaOps}
        @cancel=${this.acknowledgeVersionMismatch}
      >
        <vaadin-button
          slot="reject-button"
          class="version-mismatch-ack"
          theme="secondary"
          @click=${this.acknowledgeVersionMismatch}
        >
          ${_.acknowledgeRisksContinue||"Acknowledge Risks & Continue"}
        </vaadin-button>
      </vaadin-confirm-dialog>
    `}observeLayout(){let t=this.querySelector(".control-card"),e=this.querySelector(".details-card");if(!t||!e)return;let i=()=>{Math.abs(t.getBoundingClientRect().top-e.getBoundingClientRect().top)<2?e.style.setProperty("--details-card-height",`${t.getBoundingClientRect().height}px`):e.style.removeProperty("--details-card-height")};this.resizeObserver=new ResizeObserver(i),this.resizeObserver.observe(t),window.addEventListener("resize",i),i()}confirmMutation=()=>{let t=this.confirmCommand;this.confirmOpen=!1,this.confirmCommand=null,t&&this.issue(t.command,t.payload)};async allowDirectBrowser(){this.directBusy=!0,this.requestUpdate();let t;try{if(t=window.open("about:blank","_blank"),!t)throw Error("Popup blocked");t.opener=null;let e=t.document.createElement("meta");e.name="referrer",e.content="no-referrer",t.document.head.append(e)}catch{t&&!t.closed&&t.close(),this.clientError="Allow popups, then explicitly allow this browser again.",this.directBusy=!1,this.requestUpdate();return}try{let e=await fetch(new URL("api/direct-access/setup",Q()),{cache:"no-store"}),i=await e.json();if(!e.ok||!i.ok)throw Error(i.message||"HTTPS recovery unavailable.");let s=await fetch(new URL("api/direct-access/allow",Q()),{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({nonce:i.nonce,address:i.origin})}),n=await s.json();if(!s.ok||!n.ok)throw Error(n.message||"Browser authorization refused.");if(t.closed)throw Error("The recovery window was closed; explicitly allow this browser again.");t.location.replace(n.url)}catch(e){t.close(),this.clientError=e.message}finally{this.directBusy=!1,this.requestUpdate()}}async dispatchCommand(t,e,i={}){if(this.directMode&&!mo.has(t))throw new Error("Direct HTTPS permits existing recovery only.");if(this.commandIntent||t==="generate_key"&&this.gitAccessBlocked())return;let s={command_id:al(),command:t,generation:Number(this.state.operation_generation||0),payload:structuredClone(i)},n={id:s.command_id,generation:s.generation,command:t,sent:!1,recordSeen:!1};t==="native_rollback_apply"&&(n.ownerId=i.operation_id,n.journalPromise=new Promise(a=>{n.resolveJournal=a}),this.rollbackRequest=n,this.updateRollbackReceipt()),this.commandIntent=n,this.requestUpdate();let o=!1;try{let a=this.socket,l=t==="native_preview"||t==="native_review_apply";if(!l&&go.has(t)&&a&&a.readyState===window.WebSocket.OPEN&&!this.replayPending){let p=String(this.nextRequestId++),g=new Promise((Y,H)=>this.pending.set(p,{resolve:Y,reject:H,sent:!1,commandId:s.command_id})),E=this.pending.get(p);a.send(JSON.stringify({id:p,...s})),n.sent=!0,E.sent=!0;let y=await this.waitForRollbackJournal(n,g);if(y.observerDetached)return y;if(this.provenRollbackRefusal(n,y,y.status)&&(n.definitiveRefusal=y.message),!y.ok)throw o=!0,new Error(y.message||"Command rejected");return this.commandIntent===n&&(this.acceptedCommandId=s.command_id),this.reconcileAcceptedCommand(),this.requestUpdate(),Za.has(t)&&await this.pollCommandState(s.command_id),y}if(!l&&go.has(t)&&a&&a.readyState!==window.WebSocket?.CLOSED)throw new Error("Connection state is unknown; the command was not retried.");n.sent=!0;let d,c=fetch(e,{method:"POST",headers:{Accept:"application/json","Content-Type":"application/json","X-Requested-With":"fetch",...this.directMode?{"X-CSRF-Token":this.directCsrf||""}:{}},body:JSON.stringify(s)}).then(async p=>{d=p.status;let g=await p.json();return p.ok?g:{...g,ok:!1}}),u=await this.waitForRollbackJournal(n,c);if(u.observerDetached)return u;if(this.provenRollbackRefusal(n,u,d)&&(n.definitiveRefusal=u.message),!u.ok)throw o=!0,new Error(u.message||"Command rejected");return this.commandIntent===n&&(this.acceptedCommandId=s.command_id),this.reconcileAcceptedCommand(),this.requestUpdate(),t!=="native_rollback_apply"&&!u.journal_receipt&&await this.pollHttpCommand(s.command_id),u}catch(a){let l=this.commandIntent===n;if(t==="native_rollback_apply"&&n.sent){let d=vo(this.state,this.view.native,n);if(d?.settled)return this.rollbackJournalResult(d);if(n.transportError=a.message,n.definitiveRefusal&&!Object.hasOwn(this.state.command_records||{},n.id)){let c=this.updateRollbackReceipt();if(c?.settled)return this.rollbackJournalResult(c)}throw this.rollbackRequest===n&&(this.uncertainCommandId=n.id,this.scheduleHttpPoll(0)),a}throw!n.sent||o?(!n.sent&&this.rollbackRequest===n&&(this.rollbackRequest=null,this.updateRollbackReceipt()),l&&(this.commandIntent=null),this.acceptedCommandId===n.id&&(this.acceptedCommandId=null),this.uncertainCommandId===n.id&&(this.uncertainCommandId=null),this.reconcileAcceptedCommand(),this.requestUpdate()):l&&(this.uncertainCommandId=n.id,this.reconcileAcceptedCommand(),this.requestUpdate()),a}}provenRollbackRefusal(t,e,i){if(t.command!=="native_rollback_apply"||i!==409||e?.status!==409||e?.ok!==!1||e.schema_version!==1||typeof e.message!="string"||!e.message.trim())return!1;let s=e.unclaimed_rollback,n=e.state;return!!(s&&Object.keys(s).sort().join(",")==="command,command_id,generation,operation_id,state_revision"&&Number.isSafeInteger(s.generation)&&s.generation>=0&&s.command==="native_rollback_apply"&&s.command_id===t.id&&s.operation_id===t.ownerId&&s.generation===t.generation&&Number.isSafeInteger(s.state_revision)&&s.state_revision>=0&&s.state_revision===n?.state_revision&&n?.command_records&&typeof n.command_records=="object"&&!Array.isArray(n.command_records)&&!Object.hasOwn(n.command_records,t.id)&&!Object.hasOwn(this.state.command_records||{},t.id))}rollbackJournalResult(t){return{ok:t.kind==="completed",message:t.message,native_result:{message:t.message},journal_receipt:t}}updateRollbackReceipt(){let t=this.rollbackRequest;this.rollbackReceipt=vo(this.state,this.view.native,t),t?.definitiveRefusal&&!Object.hasOwn(this.state.command_records||{},t.id)&&this.rollbackReceipt?.kind==="unknown"&&(this.rollbackReceipt={commandId:t.id,ownerId:t.ownerId,kind:"failed",message:t.definitiveRefusal,settled:!0});let e=(this.state.active_operation?.command==="native_apply"?this.state.active_operation.command_id:this.view.native?.apply_operation?.operation_id)||this.view.native?.apply_status?.command_id;t&&e&&e!==t.ownerId&&(t.superseded=!0);let i=this.rollbackReceipt;return t&&i&&!i.settled&&Object.hasOwn(this.state.command_records||{},t.id)&&(t.definitiveRefusal=null,t.observationSettled=!1,t.sent&&!t.superseded&&(this.acceptedCommandId=t.id)),t&&i?.settled&&i.commandId===t.id&&i.ownerId===t.ownerId&&(t.observationSettled=!0,this.commandIntent===t&&(this.commandIntent=null),this.acceptedCommandId===t.id&&(this.acceptedCommandId=null),this.uncertainCommandId===t.id&&(this.uncertainCommandId=null),!this.httpAuthorizationFailed&&(this.clientError===t.transportError||this.clientError===this.rollbackObservationError)&&(this.clientError=""),t.resolveJournal?.(this.rollbackJournalResult(i))),i}waitForRollbackJournal(t,e){return t.command!=="native_rollback_apply"?e:(this.scheduleHttpPoll(0),Promise.race([e,t.journalPromise]))}async pollHttpCommand(t){await this.pollCommandState(t),(!this.socket||this.socket.readyState!==window.WebSocket.OPEN)&&this.setConnection("http")}async pollCommandState(t,e=1e4,i=100){let s=Date.now()+e;for(;Date.now()<s;){let n=await fetch("api/v1/state");if(!n.ok)throw new Error("Could not refresh HA Ops state.");this.applyBaseline(await n.json());let o=this.state.command_records?.[t]?.status;if(o==="terminal")return;if(o==="failed_unknown")throw new Error("Command outcome is unknown.");await new Promise(a=>setTimeout(a,i))}throw new Error("Command did not finish before the HTTP fallback timeout.")}connect(){if(this.directMode){this.socket=null,Promise.resolve(window.haOpsBootstrap).then(()=>this.loadHttpBaseline());return}if(this.reconnectTimer&&clearTimeout(this.reconnectTimer),this.reconnectTimer=null,this.setConnection("connecting"),this.replayPending=!0,typeof window.WebSocket!="function"){this.socket=null,this.loadHttpBaseline();return}let t=new WebSocket(ll());this.socket=t,t.addEventListener("open",()=>{this.setConnection("replaying"),t.send(JSON.stringify({id:String(this.nextRequestId++),command:"replay"}))}),t.addEventListener("message",e=>this.receive(JSON.parse(e.data))),t.addEventListener("close",()=>{if(!this.shouldReconnect)return;this.setConnection("reconnecting"),this.reconnectStableTimer&&clearTimeout(this.reconnectStableTimer);for(let i of this.pending.values())i.sent&&(this.uncertainCommandId=i.commandId),i.reject(new Error(i.sent?"Command outcome is unknown after disconnect.":"WebSocket unavailable."));this.pending.clear();let e=this.reconnectDelayMs;this.reconnectDelayMs=Math.min(this.reconnectDelayMs*2,3e4),this.reconnectTimer=setTimeout(()=>this.connect(),e)})}async loadHttpBaseline(){if(this.httpReadPromise)return this.httpReadPromise;if(!this.shouldReconnect||this.httpAuthorizationFailed)return;let t=this.httpReadEpoch,e=new AbortController;this.httpReadController=e;let i=!this.directMode&&this.socket?.readyState===window.WebSocket.OPEN&&this.connection==="connected"&&!this.replayPending,s=setTimeout(()=>e.abort(),5e3);return this.httpReadPromise=(async()=>{await Promise.resolve();try{if(this.directMode&&!this.directCsrf){let a=await fetch(new URL("api/session",Q()),{cache:"no-store",signal:e.signal});if([401,403].includes(a.status))throw this.httpAuthorizationFailed=!0,new Error("Authorization required. Allow this browser from Home Assistant again.");if(!a.ok)throw new Error("Could not refresh the protected browser session.");let l=await a.json();if(typeof l.csrf!="string"||!l.csrf)throw new Error("Protected browser session is unavailable.");if(!this.shouldReconnect||t!==this.httpReadEpoch)return;this.directCsrf=l.csrf}let n=await fetch(new URL("api/v1/state",Q()),{cache:"no-store",signal:e.signal});if(n.status===401||n.status===403)throw this.httpAuthorizationFailed=!0,new Error("Authorization required. Allow this browser from Home Assistant again.");if(!n.ok)throw new Error("Could not refresh HA Ops state.");let o=await n.json();if(!this.shouldReconnect||t!==this.httpReadEpoch||!this.applyBaseline(o))return;(this.directMode||!this.socket||this.socket.readyState!==window.WebSocket.OPEN)&&(this.replayPending=!1,this.setConnection("http"))}catch(n){if(!this.shouldReconnect||t!==this.httpReadEpoch)return;this.rollbackObservationError=n.message,i&&this.socket?.readyState===window.WebSocket.OPEN&&!this.httpAuthorizationFailed?(this.clientError=n.message,this.requestUpdate()):this.markUnknown(n),this.rollbackReceipt&&!this.rollbackReceipt.settled&&(this.rollbackReceipt={...this.rollbackReceipt,kind:"unknown",message:this.httpAuthorizationFailed?n.message:"Roll Back outcome is unconfirmed. Checking the stored outcome; the request is not repeated."})}finally{clearTimeout(s),this.httpReadController===e&&(this.httpReadController=null),this.httpReadPromise=null,this.scheduleHttpPoll()}})(),this.httpReadPromise}scheduleHttpPoll(t=2e3){if(this.httpPollTimer&&clearTimeout(this.httpPollTimer),this.httpPollTimer=null,!this.shouldReconnect||this.httpAuthorizationFailed)return;let e=this.rollbackRequest&&!this.rollbackRequest.observationSettled&&!this.rollbackRequest.superseded;!this.directMode&&this.socket?.readyState===window.WebSocket.OPEN&&!e||(this.httpPollTimer=setTimeout(()=>{this.httpPollTimer=null,this.loadHttpBaseline()},t))}receive(t){if(t.type==="ready"||t.type==="replay"){if(!this.applyBaseline(t))return;this.replayPending=!1,this.setConnection("connected"),this.reconnectStableTimer&&clearTimeout(this.reconnectStableTimer),this.reconnectStableTimer=setTimeout(()=>{this.reconnectDelayMs=1200,this.reconnectStableTimer=null},1e4);for(let e of this.queuedFrames.splice(0))this.receive(e);return}if(this.replayPending&&["state_patch","log_line","command_status"].includes(t.type)){this.queuedFrames.push(t);return}if(t.type==="state_patch"&&this.applyPatch(t),t.type==="state"&&this.applyBaseline(t),t.type==="result"&&t.id&&this.pending.has(t.id)){let e=this.pending.get(t.id);this.pending.delete(t.id),e.resolve(t)}}applyBaseline(t){if(!t.state)return!1;if(t.schema_version!==1)return this.markUnknown(new Error("Incompatible HA Ops response; reload the page.")),!1;let e=Number(t.revision??t.state_revision??t.state.state_revision??0);return!Number.isSafeInteger(e)||e<0?(this.markUnknown(new Error("Invalid HA Ops state revision; reload the page.")),!1):e<this.revision?!1:(_=Object.fromEntries(Object.entries(_o).map(([i,s])=>[i,t.text?.[s]||s])),_.catalog=t.text||{},this.view=t.view||{},!this.clientVersion&&_e(t.backend_version)&&(this.clientVersion=String(t.backend_version)),this.observeBackendVersion(t.backend_version),this.state=yo(structuredClone(t.state)),!this.httpAuthorizationFailed&&(!this.rollbackRequest||this.clientError===this.rollbackRequest.transportError||this.clientError===this.rollbackObservationError)&&(this.clientError=""),this.reconcileAcceptedCommand(),this.revision=e,!0)}applyPatch(t){if(t.schema_version!==1){this.markUnknown(new Error("Incompatible HA Ops response; reload the page."));return}this.observeBackendVersion(t.backend_version);let e=Number(t.base_revision),i=Number(t.revision);if(!(i<=this.revision)){if(t.state_complete===!0){this.applyBaseline({...t,state:t.patch});return}if(e!==this.revision){this.replayPending=!0,this.setConnection("replaying"),this.socket?.send(JSON.stringify({id:String(this.nextRequestId++),command:"replay"}));return}this.state=yo({...this.state,...t.patch||{}}),t.view&&(this.view=t.view),this.reconcileAcceptedCommand(),t.text&&(_=Object.fromEntries(Object.entries(_o).map(([s,n])=>[s,t.text[n]||n])),_.catalog=t.text),this.revision=i}}observeBackendVersion(t){if(_e(t)&&_e(this.backendVersion)&&String(t)!==this.backendVersion&&this.forgetCommandIntent(),!_e(t)||!_e(this.clientVersion)){this.backendVersion=_e(t)?String(t):this.backendVersion,this.versionMismatchOpen=!1;return}let e=String(t);this.backendVersion=e,this.versionMismatchOpen=e!==this.clientVersion&&this.acknowledgedBackendVersion!==e}versionMismatchMessage(){let t=this.backendVersion||"";return(_.versionMismatchWarning||"A new HA Ops version {version} is available. Correct client operation is not guaranteed until you reload HA Ops.").replaceAll("{version}",t)}reloadHaOps=()=>{window.location.reload()};acknowledgeVersionMismatch=()=>{_e(this.backendVersion)&&(this.acknowledgedBackendVersion=String(this.backendVersion)),this.versionMismatchOpen=!1};isRunning(){return this.state.last_status==="running"||Object.values(this.state.command_records||{}).some(t=>["accepted","running","failed_unknown"].includes(t.status))}forgetCommandIntent(){this.commandIntent?.sent&&(this.acceptedCommandId=this.commandIntent.id),this.commandIntent=null}previewEditBlocked(){return!!(this.commandIntent||this.acceptedCommandId||this.uncertainCommandId)||this.isRunning()||!!this.state.active_operation||!!(this.state.deleted_devices_recovery_phase&&this.state.deleted_devices_recovery_phase!=="none")||!!this.state.docker_build_cache_prune_fence}reconcileAcceptedCommand(){this.updateRollbackReceipt();let t=this.rollbackRequest?.id,e=this.commandIntent;if(e&&e.id!==t){let s=this.state.command_records?.[e.id];s&&s.command!==e.command||!s&&e.recordSeen?this.forgetCommandIntent():s?.status==="terminal"?this.commandIntent=null:s&&(e.recordSeen=!0)}if(this.uncertainCommandId&&this.uncertainCommandId!==t){let s=this.state.command_records?.[this.uncertainCommandId];s?.status==="terminal"?(this.uncertainCommandId=null,this.clientError=""):(s?.status==="accepted"||s?.status==="running")&&(this.acceptedCommandId=this.uncertainCommandId)}if(!this.acceptedCommandId||this.acceptedCommandId===t)return;this.state.command_records?.[this.acceptedCommandId]?.status==="terminal"&&(this.acceptedCommandId=null)}previewTemplate(){let t=dl(this.state,["deleted_devices_preview","retained_devices_preview","deleted_devices_delete","retained_devices_delete"]);return h`${this.renderDeletedPreview(t)}${this.renderRetainedPreview(t)}`}renderDeletedPreview(t){if(this.state.deleted_devices_pending_confirmation){let d=bo(this.state,"deleted_devices_pending"),c=Number(this.state.deleted_devices_pending_device_count||0)+Number(this.state.deleted_devices_pending_entity_count||0),u=(_.pendingDeletedDevicesTitle||"Pending {entries} cleanup").replace("{entries}",d),p=(_.pendingDeletedDevicesRemoved||"- {entries} removed by this cleanup: {count}").replace("{entries}",d).replace("{count}",String(c)).replace(/^\s*-\s*/,""),g=this.state.deleted_devices_pending_tree,E=this.state.deleted_devices_pending_tree_error||"",y=_.pendingDiffUnavailable||"Pending diff unavailable: {error}";return h`
        <section class="card wide" data-testid="deleted-devices-preview-section">
          <h2>${u}</h2>
          <p>${this.state.last_message||_.pendingDeletedDevicesMessage||"Deleted devices cleanup is waiting for your decision."}</p>
          <p>${p}</p>
          <p>${_.deletedDevicesPendingNotice||"Confirm Changes keeps this cleanup. Revert Changes restores only entries removed by this cleanup."}</p>
          ${g?wo(g):h`<p>${y.replace("{error}",E)}</p>`}
          <ha-ops-pending-raw-diff></ha-ops-pending-raw-diff>
          <div class="actions deletion-actions"><div class="action-row">
            ${this.actionButton("deleted_devices_confirm",_.confirmChanges||"Confirm Changes",{disabled:this.directMode||this.mutationBlocked(),theme:"primary"})}
            ${this.actionButton("deleted_devices_revert",_.revertDeletedDevices||"Revert Changes",{disabled:this.directMode||this.isRunning()})}
          </div></div>
        </section>
      `}let e=this.state.last_deleted_devices_rows||[],i=this.state.last_deleted_devices_tree,s=Number(this.state.last_deleted_devices_count||0);if(!(!!this.state.last_deleted_devices_generated_at||t&&this.state.last_action==="deleted_devices_preview"))return f;let o=this.directMode||this.isRunning()||!!this.state.deleted_devices_pending_confirmation||!s||!this.state.last_deleted_devices_fingerprint,a=bo(this.state),l=_.confirmDeletedDevicesDelete.replace("{entries}",a);return h`
      <section class="card wide" data-testid="deleted-devices-preview-section">
        <h2>${_.deletedDevicesPreview}</h2>
        <p>${_.generatedAt} <span data-transient="deleted-devices-generated">${this.view.display_times?.last_deleted_devices_generated_at||this.state.last_deleted_devices_generated_at||""}</span></p>
        <div data-transient="deleted-devices-preview">${i?wo(i):cl(e)}</div>
        ${s>0?h`
          <div class="actions deletion-actions"><div class="action-row">
            ${this.actionButton("deleted_devices_delete",_.removeDeletedEntries,{disabled:o,confirm:l,theme:"primary"})}
          </div></div>
        `:f}
      </section>
    `}renderRetainedPreview(t){let e=this.state.last_retained_devices_rows||[],i=e.filter(o=>o.selected).map(o=>o.identity);if(!(!!this.state.last_retained_devices_generated_at||t&&this.state.last_action==="retained_devices_preview"))return f;let n=this.directMode||this.isRunning()||!!this.state.deleted_devices_pending_confirmation||!e.length||!this.state.last_retained_devices_fingerprint;return h`
      <section class="card wide" data-testid="retained-devices-preview-section">
        <h2>${_.retainedDevicesPreview}</h2>
        <p class="muted">${_.retainedPreviewNotice}</p>
        <p class="muted">${_.retainedDeleteNotice}</p>
        <p>${_.generatedAt} <span data-transient="retained-devices-generated">${this.view.display_times?.last_retained_devices_generated_at||this.state.last_retained_devices_generated_at||""}</span></p>
          <div data-transient="retained-devices-preview">${ul(e,n,(o,a)=>this.issue("select_retained_device",{retained_preview_fingerprint:this.state.last_retained_devices_fingerprint||"",retained_preview_generated_at:this.state.last_retained_devices_generated_at||"",identity:o,selected:a}))}</div>
          ${e.length?h`<div class="actions deletion-actions"><div class="action-row">
            ${this.actionButton("retained_devices_delete",_.deleteRetainedDevices,{disabled:n||!i.length,payload:{retained_preview_fingerprint:this.state.last_retained_devices_fingerprint||"",retained_preview_generated_at:this.state.last_retained_devices_generated_at||"",candidate:i},confirm:_.confirmRetainedDevicesDelete,theme:"primary"})}
          </div></div>`:f}
      </section>
    `}markUnknown(t){this.setConnection("unknown"),this.clientError=t.message,this.requestUpdate()}handleCommandError(t){let e=t?.message||String(t);if(e.includes("unknown")||e.includes("Connection state")||e.includes("WebSocket unavailable")||e.includes("disconnect")){this.markUnknown(new Error(e));return}this.clientError=e,this.updateStatusBadge()}setConnection(t){["connecting","reconnecting","unknown"].includes(t)&&this.forgetCommandIntent(),t!=="http"&&this.httpPollTimer&&(clearTimeout(this.httpPollTimer),this.httpPollTimer=null),this.connection=t,this.updateStatusBadge()}isDegradedConnection(){return["reconnecting","http","unknown"].includes(this.connection)}updateStatusBadge(){this.requestUpdate()}};customElements.define("ha-ops-app",js);
/*! Bundled license information:

@lit/reactive-element/css-tag.js:
  (**
   * @license
   * Copyright 2019 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

@lit/reactive-element/reactive-element.js:
lit-html/lit-html.js:
lit-element/lit-element.js:
lit-html/directive.js:
lit-html/async-directive.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

lit-html/is-server.js:
  (**
   * @license
   * Copyright 2022 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

lit-html/directive-helpers.js:
lit-html/directives/live.js:
  (**
   * @license
   * Copyright 2020 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

@vaadin/component-base/src/async.js:
  (**
   * @license
   * Copyright (c) 2017 The Polymer Project Authors. All rights reserved.
   * This code may only be used under the BSD style license found at http://polymer.github.io/LICENSE.txt
   * The complete set of authors may be found at http://polymer.github.io/AUTHORS.txt
   * The complete set of contributors may be found at http://polymer.github.io/CONTRIBUTORS.txt
   * Code distributed by Google as part of the polymer project is also
   * subject to an additional IP rights grant found at http://polymer.github.io/PATENTS.txt
   *)

@vaadin/component-base/src/debounce.js:
@vaadin/component-base/src/gestures.js:
  (**
  @license
  Copyright (c) 2017 The Polymer Project Authors. All rights reserved.
  This code may only be used under the BSD style license found at http://polymer.github.io/LICENSE.txt
  The complete set of authors may be found at http://polymer.github.io/AUTHORS.txt
  The complete set of contributors may be found at http://polymer.github.io/CONTRIBUTORS.txt
  Code distributed by Google as part of the polymer project is also
  subject to an additional IP rights grant found at http://polymer.github.io/PATENTS.txt
  *)

@vaadin/lit-renderer/src/lit-renderer.js:
@vaadin/grid/src/vaadin-grid-helpers.js:
@vaadin/grid/src/vaadin-grid-column-mixin.js:
@vaadin/grid/src/vaadin-grid-column.js:
@vaadin/grid/src/styles/vaadin-grid-base-styles.js:
@vaadin/grid/src/vaadin-grid-a11y-mixin.js:
@vaadin/grid/src/vaadin-grid-active-item-mixin.js:
@vaadin/grid/src/vaadin-grid-array-data-provider-mixin.js:
@vaadin/grid/src/vaadin-grid-column-auto-width-mixin.js:
@vaadin/grid/src/vaadin-grid-column-reordering-mixin.js:
@vaadin/grid/src/vaadin-grid-column-resizing-mixin.js:
@vaadin/grid/src/vaadin-grid-data-provider-mixin.js:
@vaadin/grid/src/vaadin-grid-drag-and-drop-mixin.js:
@vaadin/grid/src/vaadin-grid-dynamic-columns-mixin.js:
@vaadin/grid/src/vaadin-grid-event-context-mixin.js:
@vaadin/grid/src/vaadin-grid-filter-mixin.js:
@vaadin/grid/src/vaadin-grid-keyboard-navigation-mixin.js:
@vaadin/grid/src/vaadin-grid-resize-mixin.js:
@vaadin/grid/src/vaadin-grid-row-details-mixin.js:
@vaadin/grid/src/vaadin-grid-scroll-mixin.js:
@vaadin/grid/src/vaadin-grid-selection-mixin.js:
@vaadin/grid/src/vaadin-grid-sort-mixin.js:
@vaadin/grid/src/vaadin-grid-styling-mixin.js:
@vaadin/grid/src/vaadin-grid-mixin.js:
@vaadin/grid/src/vaadin-grid.js:
@vaadin/grid/src/styles/vaadin-grid-tree-toggle-base-styles.js:
@vaadin/grid/src/vaadin-grid-tree-toggle-mixin.js:
@vaadin/grid/src/vaadin-grid-tree-toggle.js:
  (**
   * @license
   * Copyright (c) 2016 - 2026 Vaadin Ltd.
   * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
   *)

@vaadin/grid/src/lit/renderer-directives.js:
@vaadin/grid/src/lit/column-renderer-directives.js:
@vaadin/vaadin-themable-mixin/vaadin-theme-property-mixin.js:
@vaadin/vaadin-themable-mixin/vaadin-themable-mixin.js:
@vaadin/component-base/src/styles/style-props.js:
@vaadin/button/src/styles/vaadin-button-base-styles.js:
@vaadin/button/src/vaadin-button-mixin.js:
@vaadin/button/src/vaadin-button.js:
@vaadin/checkbox/src/styles/vaadin-checkbox-base-styles.js:
@vaadin/checkbox/src/vaadin-checkbox-mixin.js:
@vaadin/checkbox/src/vaadin-checkbox.js:
@vaadin/overlay/src/vaadin-overlay-focus-mixin.js:
@vaadin/overlay/src/vaadin-overlay-stack-mixin.js:
@vaadin/overlay/src/vaadin-overlay-mixin.js:
@vaadin/overlay/src/styles/vaadin-overlay-base-styles.js:
@vaadin/dialog/src/styles/vaadin-dialog-overlay-base-styles.js:
@vaadin/dialog/src/vaadin-dialog-size-mixin.js:
@vaadin/progress-bar/src/styles/vaadin-progress-bar-base-styles.js:
@vaadin/progress-bar/src/vaadin-progress-mixin.js:
@vaadin/progress-bar/src/vaadin-progress-bar.js:
@vaadin/item/src/styles/vaadin-item-base-styles.js:
@vaadin/item/src/vaadin-item-mixin.js:
@vaadin/select/src/vaadin-select-item.js:
@vaadin/a11y-base/src/list-mixin.js:
@vaadin/list-box/src/styles/vaadin-list-box-base-styles.js:
@vaadin/select/src/vaadin-select-list-box.js:
@vaadin/select/src/styles/vaadin-select-overlay-base-styles.js:
@vaadin/overlay/src/vaadin-overlay-position-mixin.js:
@vaadin/select/src/vaadin-select-overlay-mixin.js:
@vaadin/select/src/vaadin-select-overlay.js:
@vaadin/select/src/styles/vaadin-select-value-button-base-styles.js:
@vaadin/select/src/vaadin-select-value-button.js:
@vaadin/select/src/styles/vaadin-select-base-styles.js:
@vaadin/select/src/vaadin-select-base-mixin.js:
@vaadin/select/src/vaadin-select.js:
@vaadin/text-field/src/vaadin-text-field.js:
  (**
   * @license
   * Copyright (c) 2017 - 2026 Vaadin Ltd.
   * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
   *)

lit-html/directives/class-map.js:
lit-html/directives/if-defined.js:
  (**
   * @license
   * Copyright 2018 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

@vaadin/a11y-base/src/styles/sr-only-styles.js:
@vaadin/component-base/src/define.js:
@vaadin/component-base/src/dom-utils.js:
@vaadin/component-base/src/dir-mixin.js:
@vaadin/component-base/src/element-mixin.js:
@vaadin/component-base/src/polylit-mixin.js:
@vaadin/vaadin-themable-mixin/src/css-property-observer.js:
@vaadin/vaadin-themable-mixin/src/css-utils.js:
@vaadin/vaadin-themable-mixin/src/lumo-injector.js:
@vaadin/vaadin-themable-mixin/lumo-injection-mixin.js:
@vaadin/component-base/src/unique-id-utils.js:
@vaadin/component-base/src/slot-controller.js:
@vaadin/a11y-base/src/disabled-mixin.js:
@vaadin/a11y-base/src/keyboard-mixin.js:
@vaadin/a11y-base/src/active-mixin.js:
@vaadin/a11y-base/src/focus-utils.js:
@vaadin/a11y-base/src/focus-mixin.js:
@vaadin/a11y-base/src/tabindex-mixin.js:
@vaadin/field-base/src/styles/checkable-base-styles.js:
@vaadin/field-base/src/styles/field-base-styles.js:
@vaadin/a11y-base/src/delegate-focus-mixin.js:
@vaadin/component-base/src/slot-styles-mixin.js:
@vaadin/component-base/src/delegate-state-mixin.js:
@vaadin/field-base/src/input-mixin.js:
@vaadin/field-base/src/checked-mixin.js:
@vaadin/a11y-base/src/field-aria-controller.js:
@vaadin/field-base/src/error-controller.js:
@vaadin/field-base/src/helper-controller.js:
@vaadin/field-base/src/label-controller.js:
@vaadin/field-base/src/label-mixin.js:
@vaadin/field-base/src/validate-mixin.js:
@vaadin/field-base/src/field-mixin.js:
@vaadin/field-base/src/input-controller.js:
@vaadin/field-base/src/labelled-input-controller.js:
@vaadin/component-base/src/browser-utils.js:
@vaadin/a11y-base/src/focus-restoration-controller.js:
@vaadin/a11y-base/src/focus-trap-controller.js:
@vaadin/component-base/src/virtualizer-iron-list-adapter.js:
@vaadin/component-base/src/data-provider-controller/cache.js:
@vaadin/component-base/src/data-provider-controller/helpers.js:
@vaadin/component-base/src/data-provider-controller/data-provider-controller.js:
@vaadin/component-base/src/dir-utils.js:
@vaadin/component-base/src/overflow-controller.js:
@vaadin/input-container/src/styles/vaadin-input-container-base-styles.js:
@vaadin/input-container/src/vaadin-input-container.js:
@vaadin/field-base/src/styles/button-base-styles.js:
@vaadin/field-base/src/styles/input-field-shared-styles.js:
@vaadin/component-base/src/media-query-controller.js:
@vaadin/field-base/src/clear-button-mixin.js:
@vaadin/field-base/src/input-constraints-mixin.js:
@vaadin/field-base/src/input-control-mixin.js:
@vaadin/field-base/src/input-field-mixin.js:
@vaadin/text-field/src/vaadin-text-field-mixin.js:
  (**
   * @license
   * Copyright (c) 2021 - 2026 Vaadin Ltd.
   * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
   *)

@vaadin/vaadin-usage-statistics/vaadin-usage-statistics-collect.js:
  (*! vaadin-dev-mode:start
    (function () {
  'use strict';
  
  var _typeof = typeof Symbol === "function" && typeof Symbol.iterator === "symbol" ? function (obj) {
    return typeof obj;
  } : function (obj) {
    return obj && typeof Symbol === "function" && obj.constructor === Symbol && obj !== Symbol.prototype ? "symbol" : typeof obj;
  };
  
  var classCallCheck = function (instance, Constructor) {
    if (!(instance instanceof Constructor)) {
      throw new TypeError("Cannot call a class as a function");
    }
  };
  
  var createClass = function () {
    function defineProperties(target, props) {
      for (var i = 0; i < props.length; i++) {
        var descriptor = props[i];
        descriptor.enumerable = descriptor.enumerable || false;
        descriptor.configurable = true;
        if ("value" in descriptor) descriptor.writable = true;
        Object.defineProperty(target, descriptor.key, descriptor);
      }
    }
  
    return function (Constructor, protoProps, staticProps) {
      if (protoProps) defineProperties(Constructor.prototype, protoProps);
      if (staticProps) defineProperties(Constructor, staticProps);
      return Constructor;
    };
  }();
  
  var getPolymerVersion = function getPolymerVersion() {
    return window.Polymer && window.Polymer.version;
  };
  
  var StatisticsGatherer = function () {
    function StatisticsGatherer(logger) {
      classCallCheck(this, StatisticsGatherer);
  
      this.now = new Date().getTime();
      this.logger = logger;
    }
  
    createClass(StatisticsGatherer, [{
      key: 'frameworkVersionDetectors',
      value: function frameworkVersionDetectors() {
        return {
          'Flow': function Flow() {
            if (window.Vaadin && window.Vaadin.Flow && window.Vaadin.Flow.clients) {
              var flowVersions = Object.keys(window.Vaadin.Flow.clients).map(function (key) {
                return window.Vaadin.Flow.clients[key];
              }).filter(function (client) {
                return client.getVersionInfo;
              }).map(function (client) {
                return client.getVersionInfo().flow;
              });
              if (flowVersions.length > 0) {
                return flowVersions[0];
              }
            }
          },
          'Vaadin Framework': function VaadinFramework() {
            if (window.vaadin && window.vaadin.clients) {
              var frameworkVersions = Object.values(window.vaadin.clients).filter(function (client) {
                return client.getVersionInfo;
              }).map(function (client) {
                return client.getVersionInfo().vaadinVersion;
              });
              if (frameworkVersions.length > 0) {
                return frameworkVersions[0];
              }
            }
          },
          'AngularJs': function AngularJs() {
            if (window.angular && window.angular.version && window.angular.version) {
              return window.angular.version.full;
            }
          },
          'Angular': function Angular() {
            if (window.ng) {
              var tags = document.querySelectorAll("[ng-version]");
              if (tags.length > 0) {
                return tags[0].getAttribute("ng-version");
              }
              return "Unknown";
            }
          },
          'Backbone.js': function BackboneJs() {
            if (window.Backbone) {
              return window.Backbone.VERSION;
            }
          },
          'React': function React() {
            var reactSelector = '[data-reactroot], [data-reactid]';
            if (!!document.querySelector(reactSelector)) {
              // React does not publish the version by default
              return "unknown";
            }
          },
          'Ember': function Ember() {
            if (window.Em && window.Em.VERSION) {
              return window.Em.VERSION;
            } else if (window.Ember && window.Ember.VERSION) {
              return window.Ember.VERSION;
            }
          },
          'jQuery': function (_jQuery) {
            function jQuery() {
              return _jQuery.apply(this, arguments);
            }
  
            jQuery.toString = function () {
              return _jQuery.toString();
            };
  
            return jQuery;
          }(function () {
            if (typeof jQuery === 'function' && jQuery.prototype.jquery !== undefined) {
              return jQuery.prototype.jquery;
            }
          }),
          'Polymer': function Polymer() {
            var version = getPolymerVersion();
            if (version) {
              return version;
            }
          },
          'LitElement': function LitElement() {
            var version = window.litElementVersions && window.litElementVersions[0];
            if (version) {
              return version;
            }
          },
          'LitHtml': function LitHtml() {
            var version = window.litHtmlVersions && window.litHtmlVersions[0];
            if (version) {
              return version;
            }
          },
          'Vue.js': function VueJs() {
            if (window.Vue) {
              return window.Vue.version;
            }
          }
        };
      }
    }, {
      key: 'getUsedVaadinElements',
      value: function getUsedVaadinElements(elements) {
        var version = getPolymerVersion();
        var elementClasses = void 0;
        // NOTE: In case you edit the code here, YOU MUST UPDATE any statistics reporting code in Flow.
        // Check all locations calling the method getEntries() in
        // https://github.com/vaadin/flow/blob/master/flow-server/src/main/java/com/vaadin/flow/internal/UsageStatistics.java#L106
        // Currently it is only used by BootstrapHandler.
        if (version && version.indexOf('2') === 0) {
          // Polymer 2: components classes are stored in window.Vaadin
          elementClasses = Object.keys(window.Vaadin).map(function (c) {
            return window.Vaadin[c];
          }).filter(function (c) {
            return c.is;
          });
        } else {
          // Polymer 3: components classes are stored in window.Vaadin.registrations
          elementClasses = window.Vaadin.registrations || [];
        }
        elementClasses.forEach(function (klass) {
          var version = klass.version ? klass.version : "0.0.0";
          elements[klass.is] = { version: version };
        });
      }
    }, {
      key: 'getUsedVaadinThemes',
      value: function getUsedVaadinThemes(themes) {
        ['Lumo', 'Material'].forEach(function (themeName) {
          var theme;
          var version = getPolymerVersion();
          if (version && version.indexOf('2') === 0) {
            // Polymer 2: themes are stored in window.Vaadin
            theme = window.Vaadin[themeName];
          } else {
            // Polymer 3: themes are stored in custom element registry
            theme = customElements.get('vaadin-' + themeName.toLowerCase() + '-styles');
          }
          if (theme && theme.version) {
            themes[themeName] = { version: theme.version };
          }
        });
      }
    }, {
      key: 'getFrameworks',
      value: function getFrameworks(frameworks) {
        var detectors = this.frameworkVersionDetectors();
        Object.keys(detectors).forEach(function (framework) {
          var detector = detectors[framework];
          try {
            var version = detector();
            if (version) {
              frameworks[framework] = { version: version };
            }
          } catch (e) {}
        });
      }
    }, {
      key: 'gather',
      value: function gather(storage) {
        var storedStats = storage.read();
        var gatheredStats = {};
        var types = ["elements", "frameworks", "themes"];
  
        types.forEach(function (type) {
          gatheredStats[type] = {};
          if (!storedStats[type]) {
            storedStats[type] = {};
          }
        });
  
        var previousStats = JSON.stringify(storedStats);
  
        this.getUsedVaadinElements(gatheredStats.elements);
        this.getFrameworks(gatheredStats.frameworks);
        this.getUsedVaadinThemes(gatheredStats.themes);
  
        var now = this.now;
        types.forEach(function (type) {
          var keys = Object.keys(gatheredStats[type]);
          keys.forEach(function (key) {
            if (!storedStats[type][key] || _typeof(storedStats[type][key]) != _typeof({})) {
              storedStats[type][key] = { firstUsed: now };
            }
            // Discards any previously logged version number
            storedStats[type][key].version = gatheredStats[type][key].version;
            storedStats[type][key].lastUsed = now;
          });
        });
  
        var newStats = JSON.stringify(storedStats);
        storage.write(newStats);
        if (newStats != previousStats && Object.keys(storedStats).length > 0) {
          this.logger.debug("New stats: " + newStats);
        }
      }
    }]);
    return StatisticsGatherer;
  }();
  
  var StatisticsStorage = function () {
    function StatisticsStorage(key) {
      classCallCheck(this, StatisticsStorage);
  
      this.key = key;
    }
  
    createClass(StatisticsStorage, [{
      key: 'read',
      value: function read() {
        var localStorageStatsString = localStorage.getItem(this.key);
        try {
          return JSON.parse(localStorageStatsString ? localStorageStatsString : '{}');
        } catch (e) {
          return {};
        }
      }
    }, {
      key: 'write',
      value: function write(data) {
        localStorage.setItem(this.key, data);
      }
    }, {
      key: 'clear',
      value: function clear() {
        localStorage.removeItem(this.key);
      }
    }, {
      key: 'isEmpty',
      value: function isEmpty() {
        var storedStats = this.read();
        var empty = true;
        Object.keys(storedStats).forEach(function (key) {
          if (Object.keys(storedStats[key]).length > 0) {
            empty = false;
          }
        });
  
        return empty;
      }
    }]);
    return StatisticsStorage;
  }();
  
  var StatisticsSender = function () {
    function StatisticsSender(url, logger) {
      classCallCheck(this, StatisticsSender);
  
      this.url = url;
      this.logger = logger;
    }
  
    createClass(StatisticsSender, [{
      key: 'send',
      value: function send(data, errorHandler) {
        var logger = this.logger;
  
        if (navigator.onLine === false) {
          logger.debug("Offline, can't send");
          errorHandler();
          return;
        }
        logger.debug("Sending data to " + this.url);
  
        var req = new XMLHttpRequest();
        req.withCredentials = true;
        req.addEventListener("load", function () {
          // Stats sent, nothing more to do
          logger.debug("Response: " + req.responseText);
        });
        req.addEventListener("error", function () {
          logger.debug("Send failed");
          errorHandler();
        });
        req.addEventListener("abort", function () {
          logger.debug("Send aborted");
          errorHandler();
        });
        req.open("POST", this.url);
        req.setRequestHeader("Content-Type", "application/json");
        req.send(data);
      }
    }]);
    return StatisticsSender;
  }();
  
  var StatisticsLogger = function () {
    function StatisticsLogger(id) {
      classCallCheck(this, StatisticsLogger);
  
      this.id = id;
    }
  
    createClass(StatisticsLogger, [{
      key: '_isDebug',
      value: function _isDebug() {
        return localStorage.getItem("vaadin." + this.id + ".debug");
      }
    }, {
      key: 'debug',
      value: function debug(msg) {
        if (this._isDebug()) {
          console.info(this.id + ": " + msg);
        }
      }
    }]);
    return StatisticsLogger;
  }();
  
  var UsageStatistics = function () {
    function UsageStatistics() {
      classCallCheck(this, UsageStatistics);
  
      this.now = new Date();
      this.timeNow = this.now.getTime();
      this.gatherDelay = 10; // Delay between loading this file and gathering stats
      this.initialDelay = 24 * 60 * 60;
  
      this.logger = new StatisticsLogger("statistics");
      this.storage = new StatisticsStorage("vaadin.statistics.basket");
      this.gatherer = new StatisticsGatherer(this.logger);
      this.sender = new StatisticsSender("https://tools.vaadin.com/usage-stats/submit", this.logger);
    }
  
    createClass(UsageStatistics, [{
      key: 'maybeGatherAndSend',
      value: function maybeGatherAndSend() {
        var _this = this;
  
        if (localStorage.getItem(UsageStatistics.optOutKey)) {
          return;
        }
        this.gatherer.gather(this.storage);
        setTimeout(function () {
          _this.maybeSend();
        }, this.gatherDelay * 1000);
      }
    }, {
      key: 'lottery',
      value: function lottery() {
        return true;
      }
    }, {
      key: 'currentMonth',
      value: function currentMonth() {
        return this.now.getYear() * 12 + this.now.getMonth();
      }
    }, {
      key: 'maybeSend',
      value: function maybeSend() {
        var firstUse = Number(localStorage.getItem(UsageStatistics.firstUseKey));
        var monthProcessed = Number(localStorage.getItem(UsageStatistics.monthProcessedKey));
  
        if (!firstUse) {
          // Use a grace period to avoid interfering with tests, incognito mode etc
          firstUse = this.timeNow;
          localStorage.setItem(UsageStatistics.firstUseKey, firstUse);
        }
  
        if (this.timeNow < firstUse + this.initialDelay * 1000) {
          this.logger.debug("No statistics will be sent until the initial delay of " + this.initialDelay + "s has passed");
          return;
        }
        if (this.currentMonth() <= monthProcessed) {
          this.logger.debug("This month has already been processed");
          return;
        }
        localStorage.setItem(UsageStatistics.monthProcessedKey, this.currentMonth());
        // Use random sampling
        if (this.lottery()) {
          this.logger.debug("Congratulations, we have a winner!");
        } else {
          this.logger.debug("Sorry, no stats from you this time");
          return;
        }
  
        this.send();
      }
    }, {
      key: 'send',
      value: function send() {
        // Ensure we have the latest data
        this.gatherer.gather(this.storage);
  
        // Read, send and clean up
        var data = this.storage.read();
        data["firstUse"] = Number(localStorage.getItem(UsageStatistics.firstUseKey));
        data["usageStatisticsVersion"] = UsageStatistics.version;
        var info = 'This request contains usage statistics gathered from the application running in development mode. \n\nStatistics gathering is automatically disabled and excluded from production builds.\n\nFor details and to opt-out, see https://github.com/vaadin/vaadin-usage-statistics.\n\n\n\n';
        var self = this;
        this.sender.send(info + JSON.stringify(data), function () {
          // Revert the 'month processed' flag
          localStorage.setItem(UsageStatistics.monthProcessedKey, self.currentMonth() - 1);
        });
      }
    }], [{
      key: 'version',
      get: function get$1() {
        return '2.1.2';
      }
    }, {
      key: 'firstUseKey',
      get: function get$1() {
        return 'vaadin.statistics.firstuse';
      }
    }, {
      key: 'monthProcessedKey',
      get: function get$1() {
        return 'vaadin.statistics.monthProcessed';
      }
    }, {
      key: 'optOutKey',
      get: function get$1() {
        return 'vaadin.statistics.optout';
      }
    }]);
    return UsageStatistics;
  }();
  
  try {
    window.Vaadin = window.Vaadin || {};
    window.Vaadin.usageStatsChecker = window.Vaadin.usageStatsChecker || new UsageStatistics();
    window.Vaadin.usageStatsChecker.maybeGatherAndSend();
  } catch (e) {
    // Intentionally ignored as this is not a problem in the app being developed
  }
  
  }());
  
    vaadin-dev-mode:end **)

@vaadin/component-base/src/path-utils.js:
@vaadin/component-base/src/slot-observer.js:
@vaadin/a11y-base/src/aria-id-reference.js:
@vaadin/select/src/button-controller.js:
  (**
   * @license
   * Copyright (c) 2023 - 2026 Vaadin Ltd.
   * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
   *)

@vaadin/component-base/src/css-utils.js:
@vaadin/details/src/styles/vaadin-details-summary-base-styles.js:
  (**
   * @license
   * Copyright (c) 2025 - 2026 Vaadin Ltd.
   * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
   *)

@vaadin/component-base/src/warnings.js:
@vaadin/vaadin-themable-mixin/src/lumo-modules.js:
@vaadin/component-base/src/virtualizer.js:
@vaadin/grid/src/array-data-provider.js:
  (**
   * @license
   * Copyright (c) 2000 - 2026 Vaadin Ltd.
   * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
   *)

@vaadin/badge/src/styles/vaadin-badge-base-styles.js:
@vaadin/badge/src/vaadin-badge.js:
  (**
   * @license
   * Copyright (c) 2026 - 2026 Vaadin Ltd.
   * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
   *)

@vaadin/component-base/src/tooltip-controller.js:
@vaadin/a11y-base/src/announce.js:
@vaadin/component-base/src/slot-child-observe-controller.js:
@vaadin/a11y-base/src/keyboard-direction-mixin.js:
  (**
   * @license
   * Copyright (c) 2022 - 2026 Vaadin Ltd.
   * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
   *)

@vaadin/overlay/src/vaadin-overlay-utils.js:
  (**
   * @license
   * Copyright (c) 2024 - 2026 Vaadin Ltd.
   * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
   *)

@vaadin/confirm-dialog/src/styles/vaadin-confirm-dialog-overlay-base-styles.js:
@vaadin/confirm-dialog/src/vaadin-confirm-dialog-overlay.js:
@vaadin/confirm-dialog/src/vaadin-confirm-dialog-mixin.js:
@vaadin/confirm-dialog/src/vaadin-confirm-dialog.js:
  (**
   * @license
   * Copyright (c) 2018 - 2026 Vaadin Ltd.
   * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
   *)

@vaadin/details/src/vaadin-details-summary.js:
@vaadin/details/src/content-controller.js:
@vaadin/details/src/collapsible-mixin.js:
@vaadin/details/src/summary-controller.js:
@vaadin/details/src/vaadin-details-base-mixin.js:
@vaadin/details/src/vaadin-details.js:
  (**
   * @license
   * Copyright (c) 2019 - 2026 Vaadin Ltd.
   * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
   *)

@vaadin/component-base/src/iron-list-core.js:
  (**
   * @license
   * Copyright (c) 2016 The Polymer Project Authors. All rights reserved.
   * This code may only be used under the BSD style license found at http://polymer.github.io/LICENSE.txt
   * The complete set of authors may be found at http://polymer.github.io/AUTHORS.txt
   * The complete set of contributors may be found at http://polymer.github.io/CONTRIBUTORS.txt
   * Code distributed by Google as part of the polymer project is also
   * subject to an additional IP rights grant found at http://polymer.github.io/PATENTS.txt
   *)
*/
