var Oe=globalThis,De=Oe.ShadowRoot&&(Oe.ShadyCSS===void 0||Oe.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,bt=Symbol(),Di=new WeakMap,re=class{constructor(t,e,i){if(this._$cssResult$=!0,i!==bt)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=e}get styleSheet(){let t=this.o,e=this.t;if(De&&t===void 0){let i=e!==void 0&&e.length===1;i&&(t=Di.get(e)),t===void 0&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),i&&Di.set(e,t))}return t}toString(){return this.cssText}},v=s=>new re(typeof s=="string"?s:s+"",void 0,bt),m=(s,...t)=>{let e=s.length===1?s[0]:t.reduce((i,r,n)=>i+(o=>{if(o._$cssResult$===!0)return o.cssText;if(typeof o=="number")return o;throw Error("Value passed to 'css' function must be a 'css' function result: "+o+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(r)+s[n+1],s[0]);return new re(e,s,bt)},Le=(s,t)=>{if(De)s.adoptedStyleSheets=t.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let e of t){let i=document.createElement("style"),r=Oe.litNonce;r!==void 0&&i.setAttribute("nonce",r),i.textContent=e.cssText,s.appendChild(i)}},yt=De?s=>s:s=>s instanceof CSSStyleSheet?(t=>{let e="";for(let i of t.cssRules)e+=i.cssText;return v(e)})(s):s;var{is:Nr,defineProperty:Br,getOwnPropertyDescriptor:jr,getOwnPropertyNames:Fr,getOwnPropertySymbols:Vr,getPrototypeOf:zr}=Object,Pe=globalThis,Li=Pe.trustedTypes,qr=Li?Li.emptyScript:"",Hr=Pe.reactiveElementPolyfillSupport,ye=(s,t)=>s,wt={toAttribute(s,t){switch(t){case Boolean:s=s?qr:null;break;case Object:case Array:s=s==null?s:JSON.stringify(s)}return s},fromAttribute(s,t){let e=s;switch(t){case Boolean:e=s!==null;break;case Number:e=s===null?null:Number(s);break;case Object:case Array:try{e=JSON.parse(s)}catch{e=null}}return e}},Ne=(s,t)=>!Nr(s,t),Pi={attribute:!0,type:String,converter:wt,reflect:!1,useDefault:!1,hasChanged:Ne};Symbol.metadata??=Symbol("metadata"),Pe.litPropertyMetadata??=new WeakMap;var N=class extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??=[]).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,e=Pi){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(t,e),!e.noAccessor){let i=Symbol(),r=this.getPropertyDescriptor(t,i,e);r!==void 0&&Br(this.prototype,t,r)}}static getPropertyDescriptor(t,e,i){let{get:r,set:n}=jr(this.prototype,t)??{get(){return this[e]},set(o){this[e]=o}};return{get:r,set(o){let a=r?.call(this);n?.call(this,o),this.requestUpdate(t,a,i)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)??Pi}static _$Ei(){if(this.hasOwnProperty(ye("elementProperties")))return;let t=zr(this);t.finalize(),t.l!==void 0&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(ye("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(ye("properties"))){let e=this.properties,i=[...Fr(e),...Vr(e)];for(let r of i)this.createProperty(r,e[r])}let t=this[Symbol.metadata];if(t!==null){let e=litPropertyMetadata.get(t);if(e!==void 0)for(let[i,r]of e)this.elementProperties.set(i,r)}this._$Eh=new Map;for(let[e,i]of this.elementProperties){let r=this._$Eu(e,i);r!==void 0&&this._$Eh.set(r,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){let e=[];if(Array.isArray(t)){let i=new Set(t.flat(1/0).reverse());for(let r of i)e.unshift(yt(r))}else t!==void 0&&e.push(yt(t));return e}static _$Eu(t,e){let i=e.attribute;return i===!1?void 0:typeof i=="string"?i:typeof t=="string"?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(t=>t(this))}addController(t){(this._$EO??=new Set).add(t),this.renderRoot!==void 0&&this.isConnected&&t.hostConnected?.()}removeController(t){this._$EO?.delete(t)}_$E_(){let t=new Map,e=this.constructor.elementProperties;for(let i of e.keys())this.hasOwnProperty(i)&&(t.set(i,this[i]),delete this[i]);t.size>0&&(this._$Ep=t)}createRenderRoot(){let t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return Le(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(t=>t.hostConnected?.())}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach(t=>t.hostDisconnected?.())}attributeChangedCallback(t,e,i){this._$AK(t,i)}_$ET(t,e){let i=this.constructor.elementProperties.get(t),r=this.constructor._$Eu(t,i);if(r!==void 0&&i.reflect===!0){let n=(i.converter?.toAttribute!==void 0?i.converter:wt).toAttribute(e,i.type);this._$Em=t,n==null?this.removeAttribute(r):this.setAttribute(r,n),this._$Em=null}}_$AK(t,e){let i=this.constructor,r=i._$Eh.get(t);if(r!==void 0&&this._$Em!==r){let n=i.getPropertyOptions(r),o=typeof n.converter=="function"?{fromAttribute:n.converter}:n.converter?.fromAttribute!==void 0?n.converter:wt;this._$Em=r;let a=o.fromAttribute(e,n.type);this[r]=a??this._$Ej?.get(r)??a,this._$Em=null}}requestUpdate(t,e,i,r=!1,n){if(t!==void 0){let o=this.constructor;if(r===!1&&(n=this[t]),i??=o.getPropertyOptions(t),!((i.hasChanged??Ne)(n,e)||i.useDefault&&i.reflect&&n===this._$Ej?.get(t)&&!this.hasAttribute(o._$Eu(t,i))))return;this.C(t,e,i)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(t,e,{useDefault:i,reflect:r,wrapped:n},o){i&&!(this._$Ej??=new Map).has(t)&&(this._$Ej.set(t,o??e??this[t]),n!==!0||o!==void 0)||(this._$AL.has(t)||(this.hasUpdated||i||(e=void 0),this._$AL.set(t,e)),r===!0&&this._$Em!==t&&(this._$Eq??=new Set).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let t=this.scheduleUpdate();return t!=null&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[r,n]of this._$Ep)this[r]=n;this._$Ep=void 0}let i=this.constructor.elementProperties;if(i.size>0)for(let[r,n]of i){let{wrapped:o}=n,a=this[r];o!==!0||this._$AL.has(r)||a===void 0||this.C(r,void 0,n,a)}}let t=!1,e=this._$AL;try{t=this.shouldUpdate(e),t?(this.willUpdate(e),this._$EO?.forEach(i=>i.hostUpdate?.()),this.update(e)):this._$EM()}catch(i){throw t=!1,this._$EM(),i}t&&this._$AE(e)}willUpdate(t){}_$AE(t){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(t){}firstUpdated(t){}};N.elementStyles=[],N.shadowRootOptions={mode:"open"},N[ye("elementProperties")]=new Map,N[ye("finalized")]=new Map,Hr?.({ReactiveElement:N}),(Pe.reactiveElementVersions??=[]).push("2.1.2");var St=globalThis,Ni=s=>s,Be=St.trustedTypes,Bi=Be?Be.createPolicy("lit-html",{createHTML:s=>s}):void 0,Hi="$lit$",H=`lit$${Math.random().toFixed(9).slice(2)}$`,Ui="?"+H,Ur=`<${Ui}>`,Q=document,xe=()=>Q.createComment(""),ke=s=>s===null||typeof s!="object"&&typeof s!="function",Mt=Array.isArray,Wr=s=>Mt(s)||typeof s?.[Symbol.iterator]=="function",xt=`[ 	
\f\r]`,we=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,ji=/-->/g,Fi=/>/g,X=RegExp(`>|${xt}(?:([^\\s"'>=/]+)(${xt}*=${xt}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),Vi=/'/g,zi=/"/g,Wi=/^(?:script|style|textarea|title)$/i,Tt=s=>(t,...e)=>({_$litType$:s,strings:t,values:e}),d=Tt(1),So=Tt(2),Mo=Tt(3),B=Symbol.for("lit-noChange"),h=Symbol.for("lit-nothing"),qi=new WeakMap,Z=Q.createTreeWalker(Q,129);function Ki(s,t){if(!Mt(s)||!s.hasOwnProperty("raw"))throw Error("invalid template strings array");return Bi!==void 0?Bi.createHTML(t):t}var Kr=(s,t)=>{let e=s.length-1,i=[],r,n=t===2?"<svg>":t===3?"<math>":"",o=we;for(let a=0;a<e;a++){let l=s[a],c,f,u=-1,g=0;for(;g<l.length&&(o.lastIndex=g,f=o.exec(l),f!==null);)g=o.lastIndex,o===we?f[1]==="!--"?o=ji:f[1]!==void 0?o=Fi:f[2]!==void 0?(Wi.test(f[2])&&(r=RegExp("</"+f[2],"g")),o=X):f[3]!==void 0&&(o=X):o===X?f[0]===">"?(o=r??we,u=-1):f[1]===void 0?u=-2:(u=o.lastIndex-f[2].length,c=f[1],o=f[3]===void 0?X:f[3]==='"'?zi:Vi):o===zi||o===Vi?o=X:o===ji||o===Fi?o=we:(o=X,r=void 0);let b=o===X&&s[a+1].startsWith("/>")?" ":"";n+=o===we?l+Ur:u>=0?(i.push(c),l.slice(0,u)+Hi+l.slice(u)+H+b):l+H+(u===-2?a:b)}return[Ki(s,n+(s[e]||"<?>")+(t===2?"</svg>":t===3?"</math>":"")),i]},Ce=class s{constructor({strings:t,_$litType$:e},i){let r;this.parts=[];let n=0,o=0,a=t.length-1,l=this.parts,[c,f]=Kr(t,e);if(this.el=s.createElement(c,i),Z.currentNode=this.el.content,e===2||e===3){let u=this.el.content.firstChild;u.replaceWith(...u.childNodes)}for(;(r=Z.nextNode())!==null&&l.length<a;){if(r.nodeType===1){if(r.hasAttributes())for(let u of r.getAttributeNames())if(u.endsWith(Hi)){let g=f[o++],b=r.getAttribute(u).split(H),$=/([.?@])?(.*)/.exec(g);l.push({type:1,index:n,name:$[2],strings:b,ctor:$[1]==="."?Ct:$[1]==="?"?At:$[1]==="@"?$t:oe}),r.removeAttribute(u)}else u.startsWith(H)&&(l.push({type:6,index:n}),r.removeAttribute(u));if(Wi.test(r.tagName)){let u=r.textContent.split(H),g=u.length-1;if(g>0){r.textContent=Be?Be.emptyScript:"";for(let b=0;b<g;b++)r.append(u[b],xe()),Z.nextNode(),l.push({type:2,index:++n});r.append(u[g],xe())}}}else if(r.nodeType===8)if(r.data===Ui)l.push({type:2,index:n});else{let u=-1;for(;(u=r.data.indexOf(H,u+1))!==-1;)l.push({type:7,index:n}),u+=H.length-1}n++}}static createElement(t,e){let i=Q.createElement("template");return i.innerHTML=t,i}};function ne(s,t,e=s,i){if(t===B)return t;let r=i!==void 0?e._$Co?.[i]:e._$Cl,n=ke(t)?void 0:t._$litDirective$;return r?.constructor!==n&&(r?._$AO?.(!1),n===void 0?r=void 0:(r=new n(s),r._$AT(s,e,i)),i!==void 0?(e._$Co??=[])[i]=r:e._$Cl=r),r!==void 0&&(t=ne(s,r._$AS(s,t.values),r,i)),t}var kt=class{constructor(t,e){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){let{el:{content:e},parts:i}=this._$AD,r=(t?.creationScope??Q).importNode(e,!0);Z.currentNode=r;let n=Z.nextNode(),o=0,a=0,l=i[0];for(;l!==void 0;){if(o===l.index){let c;l.type===2?c=new Ae(n,n.nextSibling,this,t):l.type===1?c=new l.ctor(n,l.name,l.strings,this,t):l.type===6&&(c=new Et(n,this,t)),this._$AV.push(c),l=i[++a]}o!==l?.index&&(n=Z.nextNode(),o++)}return Z.currentNode=Q,r}p(t){let e=0;for(let i of this._$AV)i!==void 0&&(i.strings!==void 0?(i._$AI(t,i,e),e+=i.strings.length-2):i._$AI(t[e])),e++}},Ae=class s{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,e,i,r){this.type=2,this._$AH=h,this._$AN=void 0,this._$AA=t,this._$AB=e,this._$AM=i,this.options=r,this._$Cv=r?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode,e=this._$AM;return e!==void 0&&t?.nodeType===11&&(t=e.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,e=this){t=ne(this,t,e),ke(t)?t===h||t==null||t===""?(this._$AH!==h&&this._$AR(),this._$AH=h):t!==this._$AH&&t!==B&&this._(t):t._$litType$!==void 0?this.$(t):t.nodeType!==void 0?this.T(t):Wr(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==h&&ke(this._$AH)?this._$AA.nextSibling.data=t:this.T(Q.createTextNode(t)),this._$AH=t}$(t){let{values:e,_$litType$:i}=t,r=typeof i=="number"?this._$AC(t):(i.el===void 0&&(i.el=Ce.createElement(Ki(i.h,i.h[0]),this.options)),i);if(this._$AH?._$AD===r)this._$AH.p(e);else{let n=new kt(r,this),o=n.u(this.options);n.p(e),this.T(o),this._$AH=n}}_$AC(t){let e=qi.get(t.strings);return e===void 0&&qi.set(t.strings,e=new Ce(t)),e}k(t){Mt(this._$AH)||(this._$AH=[],this._$AR());let e=this._$AH,i,r=0;for(let n of t)r===e.length?e.push(i=new s(this.O(xe()),this.O(xe()),this,this.options)):i=e[r],i._$AI(n),r++;r<e.length&&(this._$AR(i&&i._$AB.nextSibling,r),e.length=r)}_$AR(t=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);t!==this._$AB;){let i=Ni(t).nextSibling;Ni(t).remove(),t=i}}setConnected(t){this._$AM===void 0&&(this._$Cv=t,this._$AP?.(t))}},oe=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,e,i,r,n){this.type=1,this._$AH=h,this._$AN=void 0,this.element=t,this.name=e,this._$AM=r,this.options=n,i.length>2||i[0]!==""||i[1]!==""?(this._$AH=Array(i.length-1).fill(new String),this.strings=i):this._$AH=h}_$AI(t,e=this,i,r){let n=this.strings,o=!1;if(n===void 0)t=ne(this,t,e,0),o=!ke(t)||t!==this._$AH&&t!==B,o&&(this._$AH=t);else{let a=t,l,c;for(t=n[0],l=0;l<n.length-1;l++)c=ne(this,a[i+l],e,l),c===B&&(c=this._$AH[l]),o||=!ke(c)||c!==this._$AH[l],c===h?t=h:t!==h&&(t+=(c??"")+n[l+1]),this._$AH[l]=c}o&&!r&&this.j(t)}j(t){t===h?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}},Ct=class extends oe{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===h?void 0:t}},At=class extends oe{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==h)}},$t=class extends oe{constructor(t,e,i,r,n){super(t,e,i,r,n),this.type=5}_$AI(t,e=this){if((t=ne(this,t,e,0)??h)===B)return;let i=this._$AH,r=t===h&&i!==h||t.capture!==i.capture||t.once!==i.once||t.passive!==i.passive,n=t!==h&&(i===h||r);r&&this.element.removeEventListener(this.name,this,i),n&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}},Et=class{constructor(t,e,i){this.element=t,this.type=6,this._$AN=void 0,this._$AM=e,this.options=i}get _$AU(){return this._$AM._$AU}_$AI(t){ne(this,t)}};var Gr=St.litHtmlPolyfillSupport;Gr?.(Ce,Ae),(St.litHtmlVersions??=[]).push("3.3.3");var Gi=(s,t,e)=>{let i=e?.renderBefore??t,r=i._$litPart$;if(r===void 0){let n=e?.renderBefore??null;i._$litPart$=r=new Ae(t.insertBefore(xe(),n),n,void 0,e??{})}return r._$AI(s),r};var It=globalThis,_=class extends N{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){let e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=Gi(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return B}};_._$litElement$=!0,_.finalized=!0,It.litElementHydrateSupport?.({LitElement:_});var Jr=It.litElementPolyfillSupport;Jr?.({LitElement:_});(It.litElementVersions??=[]).push("4.2.2");var Ji={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},Yi=s=>(...t)=>({_$litDirective$:s,values:t}),je=class{constructor(t){}get _$AU(){return this._$AM._$AU}_$AT(t,e,i){this._$Ct=t,this._$AM=e,this._$Ci=i}_$AS(t,e){return this.update(t,e)}update(t,e){return this.render(...e)}};var Fe=Yi(class extends je{constructor(s){if(super(s),s.type!==Ji.ATTRIBUTE||s.name!=="class"||s.strings?.length>2)throw Error("`classMap()` can only be used in the `class` attribute and must be the only part in the attribute.")}render(s){return" "+Object.keys(s).filter(t=>s[t]).join(" ")+" "}update(s,[t]){if(this.st===void 0){this.st=new Set,s.strings!==void 0&&(this.nt=new Set(s.strings.join(" ").split(/\s/).filter(i=>i!=="")));for(let i in t)t[i]&&!this.nt?.has(i)&&this.st.add(i);return this.render(t)}let e=s.element.classList;for(let i of this.st)i in t||(e.remove(i),this.st.delete(i));for(let i in t){let r=!!t[i];r===this.st.has(i)||this.nt?.has(i)||(r?(e.add(i),this.st.add(i)):(e.remove(i),this.st.delete(i)))}return B}});var Ve=m`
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
`;window.Vaadin||={};window.Vaadin.featureFlags||={};function Yr(s){return s.replace(/-[a-z]/gu,t=>t[1].toUpperCase())}var j={};function w(s,t="25.2.9"){if(Object.defineProperty(s,"version",{get(){return t}}),s.experimental){let i=typeof s.experimental=="string"?s.experimental:`${Yr(s.is.split("-").slice(1).join("-"))}Component`;if(!window.Vaadin.featureFlags[i]&&!j[i]){j[i]=new Set,j[i].add(s),Object.defineProperty(window.Vaadin.featureFlags,i,{get(){return j[i].size===0},set(r){r&&j[i].size>0&&(j[i].forEach(n=>{customElements.define(n.is,n)}),j[i].clear())}});return}else if(j[i]){j[i].add(s);return}}let e=customElements.get(s.is);if(!e)customElements.define(s.is,s);else{let i=e.version;i&&s.version&&i===s.version?console.warn(`The component ${s.is} has been loaded twice`):console.error(`Tried to define ${s.is} version ${s.version} when version ${e.version} is already in use. Something will probably break.`)}}function Xi(s){let t=[];for(;s;){if(s.nodeType===Node.DOCUMENT_NODE){t.push(s);break}if(s.nodeType===Node.DOCUMENT_FRAGMENT_NODE){t.push(s),s=s.host;continue}if(s.assignedSlot){s=s.assignedSlot;continue}s=s.parentNode}return t}function ze(s){return s?new Set(s.split(" ")):new Set}function $e(s){return s?[...s].join(" "):""}function Rt(s,t,e){let i=ze(s.getAttribute(t));i.add(e),s.setAttribute(t,$e(i))}function Zi(s,t,e){let i=ze(s.getAttribute(t));if(i.delete(e),i.size===0){s.removeAttribute(t);return}s.setAttribute(t,$e(i))}function qe(s){return s.nodeType===Node.TEXT_NODE&&s.textContent.trim()===""}var Xr=/\/\*[\*!]\s+vaadin-dev-mode:start([\s\S]*)vaadin-dev-mode:end\s+\*\*\//i,He=window.Vaadin&&window.Vaadin.Flow&&window.Vaadin.Flow.clients;function Zr(){function s(){return!0}return Qi(s)}function Qr(){try{return en()?!0:tn()?He?!sn():!Zr():!1}catch{return!1}}function en(){return localStorage.getItem("vaadin.developmentmode.force")}function tn(){return["localhost","127.0.0.1"].indexOf(window.location.hostname)>=0}function sn(){return!!(He&&Object.keys(He).map(t=>He[t]).filter(t=>t.productionMode).length>0)}function Qi(s,t){if(typeof s!="function")return;let e=Xr.exec(s.toString());if(e)try{s=new Function(e[1])}catch(i){console.log("vaadin-development-mode-detector: uncommentAndRun() failed",i)}return s(t)}window.Vaadin=window.Vaadin||{};var Ot=function(s,t){if(window.Vaadin.developmentMode)return Qi(s,t)};window.Vaadin.developmentMode===void 0&&(window.Vaadin.developmentMode=Qr());function rn(){}var es=function(){if(typeof Ot=="function")return Ot(rn)};var ts=0,is=0,ae=[],Dt=!1;function nn(){Dt=!1;let s=ae.length;for(let t=0;t<s;t++){let e=ae[t];if(e)try{e()}catch(i){setTimeout(()=>{throw i})}}ae.splice(0,s),is+=s}var Ue={after(s){return{run(t){return window.setTimeout(t,s)},cancel(t){window.clearTimeout(t)}}},run(s,t){return window.setTimeout(s,t)},cancel(s){window.clearTimeout(s)}};var ss={run(s){return window.requestAnimationFrame(s)},cancel(s){window.cancelAnimationFrame(s)}};var rs={run(s){return window.requestIdleCallback?window.requestIdleCallback(s):window.setTimeout(s,16)},cancel(s){window.cancelIdleCallback?window.cancelIdleCallback(s):window.clearTimeout(s)}};var ns={run(s){Dt||(Dt=!0,queueMicrotask(()=>nn())),ae.push(s);let t=ts;return ts+=1,t},cancel(s){let t=s-is;if(t>=0){if(!ae[t])throw new Error(`invalid async handle: ${s}`);ae[t]=null}}};var Lt=new Set,L=class s{static debounce(t,e,i){return t instanceof s?t._cancelAsync():t=new s,t.setConfig(e,i),t}constructor(){this._asyncModule=null,this._callback=null,this._timer=null}setConfig(t,e){this._asyncModule=t,this._callback=e,this._timer=this._asyncModule.run(()=>{this._timer=null,Lt.delete(this),this._callback()})}cancel(){this.isActive()&&(this._cancelAsync(),Lt.delete(this))}_cancelAsync(){this.isActive()&&(this._asyncModule.cancel(this._timer),this._timer=null)}flush(){this.isActive()&&(this.cancel(),this._callback())}isActive(){return this._timer!=null}};function os(s){Lt.add(s)}var F=[];function Pt(s,t,e=s.getAttribute("dir")){t?s.setAttribute("dir",t):e!=null&&s.removeAttribute("dir")}function Nt(){return document.documentElement.getAttribute("dir")}function on(){let s=Nt();F.forEach(t=>{Pt(t,s)})}var an=new MutationObserver(on);an.observe(document.documentElement,{attributes:!0,attributeFilter:["dir"]});var I=s=>class extends s{static get properties(){return{dir:{type:String,value:"",reflectToAttribute:!0,converter:{fromAttribute:e=>e||"",toAttribute:e=>e===""?null:e}}}}get __isRTL(){return this.getAttribute("dir")==="rtl"}connectedCallback(){super.connectedCallback(),(!this.hasAttribute("dir")||this.__restoreSubscription)&&(this.__subscribe(),Pt(this,Nt(),null))}attributeChangedCallback(e,i,r){if(super.attributeChangedCallback(e,i,r),e!=="dir")return;let n=Nt(),o=r===n&&F.indexOf(this)===-1,a=!r&&i&&F.indexOf(this)===-1;o||a?(this.__subscribe(),Pt(this,n,r)):r!==n&&i===n&&this.__unsubscribe()}disconnectedCallback(){super.disconnectedCallback(),this.__restoreSubscription=F.includes(this),this.__unsubscribe()}_valueToNodeAttribute(e,i,r){r==="dir"&&i===""&&!e.hasAttribute("dir")||super._valueToNodeAttribute(e,i,r)}_attributeToProperty(e,i,r){e==="dir"&&!i?this.dir="":super._attributeToProperty(e,i,r)}__subscribe(){F.includes(this)||F.push(this)}__unsubscribe(){F.includes(this)&&F.splice(F.indexOf(this),1)}};window.Vaadin||(window.Vaadin={});window.Vaadin.registrations||(window.Vaadin.registrations=[]);window.Vaadin.developmentModeCallback||(window.Vaadin.developmentModeCallback={});window.Vaadin.developmentModeCallback["vaadin-usage-statistics"]=function(){es()};var Bt,as=new Set,S=s=>class extends I(s){static _ensureRegistrations(){let{is:e}=this;if(e&&!as.has(e)){window.Vaadin.registrations.push(this),as.add(e);let i=window.Vaadin.developmentModeCallback;i&&(Bt=L.debounce(Bt,rs,()=>{i["vaadin-usage-statistics"]()}),os(Bt))}}constructor(){super(),document.doctype===null&&console.warn('Vaadin components require the "standards mode" declaration. Please add <!DOCTYPE html> to the HTML document.'),this.constructor._ensureRegistrations()}};var ls=new WeakMap;function ln(s,t){let e=t;for(;e;){if(ls.get(e)===s)return!0;e=Object.getPrototypeOf(e)}return!1}function E(s){return t=>{if(ln(s,t))return t;let e=s(t);return ls.set(e,s),e}}function ds(s,t){return s.split(".").reduce((e,i)=>e?e[i]:void 0,t)}function cs(s,t,e){let i=s.split("."),r=i.pop(),n=i.reduce((o,a)=>o[a],e);n[r]=t}var jt={},dn=/([A-Z])/gu;function hs(s){return jt[s]||(jt[s]=s.replace(dn,"-$1").toLowerCase()),jt[s]}function us(s){return s[0].toUpperCase()+s.substring(1)}function Ft(s){let[t,e]=s.split("("),i=e.replace(")","").split(",").map(r=>r.trim());return{method:t,observerProps:i}}function Vt(s,t){return Object.prototype.hasOwnProperty.call(s,t)||(s[t]=new Map(s[t])),s[t]}var cn=s=>{class t extends s{static enabledWarnings=[];static createProperty(i,r){[String,Boolean,Number,Array].includes(r)&&(r={type:r}),r?.reflectToAttribute&&(r.reflect=!0),super.createProperty(i,r)}static getOrCreateMap(i){return Vt(this,i)}static finalize(){if(window.litIssuedWarnings&&(window.litIssuedWarnings.add("no-override-create-property"),window.litIssuedWarnings.add("no-override-get-property-descriptor")),super.finalize(),Array.isArray(this.observers)){let i=this.getOrCreateMap("__complexObservers");this.observers.forEach(r=>{let{method:n,observerProps:o}=Ft(r);i.set(n,o)})}}static addCheckedInitializer(i){super.addInitializer(r=>{r instanceof this&&i(r)})}static getPropertyDescriptor(i,r,n){let o=super.getPropertyDescriptor(i,r,n),a=o;if(this.getOrCreateMap("__propKeys").set(i,r),n.sync&&(a={get:o.get,set(l){let c=this[i];Ne(l,c)&&(this[r]=l,this.requestUpdate(i,c,n),this.hasUpdated&&this.performUpdate())},configurable:!0,enumerable:!0}),n.readOnly){let l=a.set;this.addCheckedInitializer(c=>{c[`_set${us(i)}`]=function(f){l.call(c,f)}}),a={get:a.get,set(){},configurable:!0,enumerable:!0}}if("value"in n&&this.addCheckedInitializer(l=>{let c=typeof n.value=="function"?n.value.call(l):n.value;n.readOnly?l[`_set${us(i)}`](c):l[i]=c}),n.observer){let l=n.observer;this.getOrCreateMap("__observers").set(i,l),this.addCheckedInitializer(c=>{c[l]||console.warn(`observer method ${l} not defined`)})}if(n.notify){if(!this.__notifyProps)this.__notifyProps=new Set;else if(!this.hasOwnProperty("__notifyProps")){let l=this.__notifyProps;this.__notifyProps=new Set(l)}this.__notifyProps.add(i)}if(n.computed){let l=`__assignComputed${i}`,c=Ft(n.computed);this.prototype[l]=function(...f){this[i]=this[c.method](...f)},this.getOrCreateMap("__computedObservers").set(l,c.observerProps)}return n.attribute||(n.attribute=hs(i)),a}static get polylitConfig(){return{asyncFirstRender:!1}}connectedCallback(){super.connectedCallback();let{polylitConfig:i}=this.constructor;!this.hasUpdated&&!i.asyncFirstRender&&this.performUpdate()}firstUpdated(){super.firstUpdated(),this.$||(this.$={}),this.renderRoot.querySelectorAll("[id]").forEach(i=>{this.$[i.id]=i})}ready(){}willUpdate(i){this.constructor.__computedObservers&&this.__runComplexObservers(i,this.constructor.__computedObservers)}updated(i){let r=this.__isReadyInvoked;this.__isReadyInvoked=!0,this.constructor.__observers&&this.__runObservers(i,this.constructor.__observers),this.constructor.__complexObservers&&this.__runComplexObservers(i,this.constructor.__complexObservers),this.__dynamicPropertyObservers&&this.__runDynamicObservers(i,this.__dynamicPropertyObservers),this.__dynamicMethodObservers&&this.__runComplexObservers(i,this.__dynamicMethodObservers),this.constructor.__notifyProps&&this.__runNotifyProps(i,this.constructor.__notifyProps),r||this.ready()}setProperties(i){Object.entries(i).forEach(([r,n])=>{let o=this.constructor.__propKeys.get(r),a=this[o];this[o]=n,this.requestUpdate(r,a)}),this.hasUpdated&&this.performUpdate()}_createMethodObserver(i){let r=Vt(this,"__dynamicMethodObservers"),{method:n,observerProps:o}=Ft(i);r.set(n,o)}_createPropertyObserver(i,r){Vt(this,"__dynamicPropertyObservers").set(r,i)}__runComplexObservers(i,r){r.forEach((n,o)=>{n.some(a=>i.has(a))&&(this[o]?this[o](...n.map(a=>this[a])):console.warn(`observer method ${o} not defined`))})}__runDynamicObservers(i,r){r.forEach((n,o)=>{i.has(n)&&this[o]&&this[o](this[n],i.get(n))})}__runObservers(i,r){i.forEach((n,o)=>{let a=r.get(o);a!==void 0&&this[a]&&this[a](this[o],n)})}__runNotifyProps(i,r){i.forEach((n,o)=>{r.has(o)&&this.dispatchEvent(new CustomEvent(`${hs(o)}-changed`,{detail:{value:this[o]}}))})}_get(i,r){return ds(i,r)}_set(i,r,n){cs(i,r,n)}}return t},x=E(cn);var V=class{constructor(t,e,i={}){this.target=t,this.callback=e,this.forceInitial=i.forceInitial,this._storedNodes=[],this._isSlot=t instanceof HTMLSlotElement,this._connected=!1,this._scheduled=!1,this._boundSchedule=()=>{this._schedule()},this.connect(),i.syncInitial?this.flush():this._schedule()}connect(){this.target.addEventListener("slotchange",this._boundSchedule),this._connected=!0}disconnect(){this.target.removeEventListener("slotchange",this._boundSchedule),this._connected=!1}_schedule(){this._scheduled||(this._scheduled=!0,queueMicrotask(()=>{this._scheduled&&this.flush()}))}flush(){this._connected&&(this._scheduled=!1,this._processNodes())}_collectNodes(){let t=this._isSlot?[this.target]:[...this.target.querySelectorAll("slot")];return[...new Set(t.flatMap(e=>e.assignedNodes({flatten:!0})))]}_groupNodesBySlot(t){let e=new Map;return t.forEach(i=>{let r=i.assignedSlot;e.set(r,e.get(r)??[]),e.get(r).push(i)}),e}_collectMovedNodes(t){let e=this._groupNodesBySlot(t),i=this._groupNodesBySlot(this._storedNodes),r=[];return e.forEach((n,o)=>{let a=i.get(o)||[];new Set(a).difference(new Set(n)).size>0||a.forEach((l,c)=>{n.indexOf(l)!==c&&r.push(l)})}),r}_processNodes(){let t=this._collectNodes(),e=t.filter(n=>!this._storedNodes.includes(n)),i=this._storedNodes.filter(n=>!t.includes(n)),r=this._collectMovedNodes(t);(e.length||i.length||r.length||this.forceInitial)&&this.callback({addedNodes:e,currentNodes:t,movedNodes:r,removedNodes:i}),this.forceInitial&&(this.forceInitial=!1),this._storedNodes=t}};function We(s){try{CSS.registerProperty(s)}catch(t){if(t instanceof DOMException&&t.name==="InvalidModificationError")console.warn(`The CSS property ${s.name} has already been registered.`);else throw t}}var ps=(s,...t)=>{let e=document.createElement("style");e.id=s,e.textContent=t.map(i=>i.toString()).join(`
`),document.head.insertAdjacentElement("afterbegin",e)};var Ke=class s extends EventTarget{#s;#e=new Set;#t;#i=!1;constructor(t){super(),this.#s=t,this.#t=new CSSStyleSheet}#n(t){let{propertyName:e}=t;this.#e.has(e)&&this.dispatchEvent(new CustomEvent("property-changed",{detail:{propertyName:e}}))}observe(t){this.connect(),!this.#e.has(t)&&(this.#e.add(t),this.#t.replaceSync(`
      :root::before, :host::before {
        content: '' !important;
        position: absolute !important;
        top: -9999px !important;
        left: -9999px !important;
        visibility: hidden !important;
        transition: 1ms allow-discrete step-end !important;
        transition-property: ${[...this.#e].join(", ")} !important;
      }
    `))}connect(){this.#i||(this.#s.adoptedStyleSheets.unshift(this.#t),this.#r.addEventListener("transitionstart",t=>this.#n(t)),this.#r.addEventListener("transitionend",t=>this.#n(t)),this.#i=!0)}disconnect(){this.#e.clear(),this.#s.adoptedStyleSheets=this.#s.adoptedStyleSheets.filter(t=>t!==this.#t),this.#r.removeEventListener("transitionstart",this.#n),this.#r.removeEventListener("transitionend",this.#n),this.#i=!1}get#r(){return this.#s.documentElement??this.#s.host}static for(t){return t.__cssPropertyObserver||=new s(t),t.__cssPropertyObserver}};function hn(s){let{baseStyles:t,themeStyles:e,elementStyles:i,lumoInjector:r}=s.constructor,n=s.__lumoStyleSheet;return n?[...r.includeBaseStyles?t??i:[],n,...e??[]]:i}function zt(s){Le(s.shadowRoot,hn(s))}function qt(s,t){s.__lumoStyleSheet=t,zt(s)}function Ge(s){s.__lumoStyleSheet=void 0,zt(s)}var fs=new Set;function Ht(s){fs.has(s)||(fs.add(s),console.warn(s))}var ms=new WeakMap;function vs(s){try{return s.media.mediaText}catch{return Ht('[LumoInjector] Browser denied to access property "mediaText" for some CSS rules, so they were skipped.'),""}}function un(s){try{return s.cssRules}catch{return Ht('[LumoInjector] Browser denied to access property "cssRules" for some CSS stylesheets, so they were skipped.'),[]}}function gs(s,t={tags:new Map,modules:new Map}){for(let e of un(s)){if(e instanceof CSSImportRule){let i=vs(e);i.startsWith("lumo_")?t.modules.set(i,[...e.styleSheet.cssRules]):gs(e.styleSheet,t);continue}if(e instanceof CSSMediaRule){let i=vs(e);i.startsWith("lumo_")&&t.modules.set(i,[...e.cssRules]);continue}if(e instanceof CSSStyleRule&&e.cssText.includes("-inject")){for(let i of e.style){let r=i.match(/^--_lumo-(.*)-inject-modules$/u)?.[1];if(!r)continue;let n=e.style.getPropertyValue(i);t.tags.set(r,n.split(",").map(o=>o.trim().replace(/'|"/gu,"")))}continue}}return t}function _s(s){let t=new Map,e=new Map;for(let i of s){let r=ms.get(i);r||(r=gs(i),ms.set(i,r)),t=new Map([...t,...r.tags]),e=new Map([...e,...r.modules])}return{tags:t,modules:e}}function Ut(s){return`--_lumo-${s.is}-inject`}var Je=class{#s;#e;#t=new Map;#i=new Map;constructor(t=document){this.#s=t,this.handlePropertyChange=this.handlePropertyChange.bind(this),this.#e=Ke.for(t),this.#e.addEventListener("property-changed",this.handlePropertyChange)}disconnect(){this.#e.removeEventListener("property-changed",this.handlePropertyChange),this.#t.clear(),this.#i.values().forEach(t=>t.forEach(Ge))}forceUpdate(){for(let t of this.#t.keys())this.#r(t)}componentConnected(t){let{lumoInjector:e}=t.constructor,{is:i}=e;this.#i.set(i,this.#i.get(i)??new Set),this.#i.get(i).add(t);let r=this.#t.get(i);if(r){r.cssRules.length>0&&qt(t,r);return}this.#n(i);let n=Ut(e);this.#e.observe(n)}componentDisconnected(t){let{is:e}=t.constructor.lumoInjector;this.#i.get(e)?.delete(t),Ge(t)}handlePropertyChange(t){let{propertyName:e}=t.detail,i=e.match(/^--_lumo-(.*)-inject$/u)?.[1];i&&this.#r(i)}#n(t){this.#t.set(t,new CSSStyleSheet),this.#r(t)}#r(t){let{tags:e,modules:i}=_s(this.#o),r=(e.get(t)??[]).flatMap(o=>i.get(o)??[]).map(o=>o.cssText).join(`
`),n=this.#t.get(t);n.replaceSync(r),this.#i.get(t)?.forEach(o=>{r?qt(o,n):Ge(o)})}get#o(){let t=new Set;for(let e of[this.#s,document])t=t.union(new Set(e.styleSheets)),t=t.union(new Set(e.adoptedStyleSheets));return[...t]}};var bs=new Set;function ys(s){let t=s.getRootNode();return t.host&&t.host.constructor.version?ys(t.host):t}var k=s=>class extends s{static finalize(){super.finalize();let e=Ut(this.lumoInjector);this.is&&!bs.has(e)&&(bs.add(e),We({name:e,syntax:"<number>",inherits:!0,initialValue:"0"}))}static get lumoInjector(){return{is:this.is,includeBaseStyles:!1}}connectedCallback(){super.connectedCallback();let e=ys(this);e.__lumoInjectorDisabled||this.isConnected&&(e.__lumoInjector||=new Je(e),this.__lumoInjector=e.__lumoInjector,this.__lumoInjector.componentConnected(this))}disconnectedCallback(){super.disconnectedCallback(),this.__lumoInjector&&(this.__lumoInjector.componentDisconnected(this),this.__lumoInjector=void 0)}};var Ye=s=>class extends s{static get properties(){return{_theme:{type:String,readOnly:!0}}}static get observedAttributes(){return[...super.observedAttributes,"theme"]}attributeChangedCallback(e,i,r){super.attributeChangedCallback(e,i,r),e==="theme"&&this._set_theme(r)}};var Wt=[],pn=new Set,fn=new Set;function mn(s){return s&&Object.prototype.hasOwnProperty.call(s,"__themes")}function vn(s,t){return(s||"").split(" ").some(e=>new RegExp(`^${e.split("*").join(".*")}$`,"u").test(t))}function gn(s){return s.map(t=>t.cssText).join(`
`)}var _n="vaadin-themable-mixin-style";function bn(s,t){let e=document.createElement("style");e.id=_n,e.textContent=gn(s),t.content.appendChild(e)}function yn(s=""){let t=0;return s.startsWith("lumo-")||s.startsWith("material-")?t=1:s.startsWith("vaadin-")&&(t=2),t}function ws(s){let t=[];return s.include&&[].concat(s.include).forEach(e=>{let i=Wt.find(r=>r.moduleId===e);i?t.push(...ws(i),...i.styles):console.warn(`Included moduleId ${e} not found in style registry`)},s.styles),t}function wn(s){let t=`${s}-default-theme`,e=Wt.filter(i=>i.moduleId!==t&&vn(i.themeFor,s)).map(i=>({...i,styles:[...ws(i),...i.styles],includePriority:yn(i.moduleId)})).sort((i,r)=>r.includePriority-i.includePriority);return e.length>0?e:Wt.filter(i=>i.moduleId===t)}var C=s=>class extends Ye(s){constructor(){super(),pn.add(new WeakRef(this))}static finalize(){if(super.finalize(),this.is&&fn.add(this.is),this.elementStyles)return;let e=this.prototype._template;!e||mn(this)||bn(this.getStylesForThis(),e)}static finalizeStyles(e){return this.baseStyles=e?[e].flat(1/0):[],this.themeStyles=this.getStylesForThis(),[...this.baseStyles,...this.themeStyles]}static getStylesForThis(){let e=s.__themes||[],i=Object.getPrototypeOf(this.prototype),r=(i?i.constructor.__themes:[])||[];this.__themes=[...e,...r,...wn(this.is)];let n=this.__themes.flatMap(o=>o.styles);return n.filter((o,a)=>a===n.lastIndexOf(o))}};["--vaadin-text-color","--vaadin-text-color-disabled","--vaadin-text-color-secondary","--vaadin-border-color","--vaadin-border-color-secondary","--vaadin-background-color"].forEach(s=>{We({name:s,syntax:"<color>",inherits:!0,initialValue:"transparent"})});ps("vaadin-base",m`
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
  `);var xs=m`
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
`;var Kt=class extends S(C(x(k(_)))){static get is(){return"vaadin-badge"}static get styles(){return[xs,Ve]}static get lumoInjector(){return{...super.lumoInjector,includeBaseStyles:!0}}static get properties(){return{number:{type:Number}}}render(){let t=(this._theme||"").split(" "),e=t.includes("icon-only"),i=t.includes("number-only"),r=t.includes("dot");return d`
      <div part="icon" class="${Fe({"sr-only":i||r})}">
        <slot name="icon"></slot>
      </div>
      <div part="number" class="${Fe({"sr-only":e||r})}">${this.number}</div>
      <div part="content" class="${Fe({"sr-only":i||e||r})}">
        <slot></slot>
      </div>
    `}willUpdate(t){super.willUpdate(t),t.has("number")&&this.toggleAttribute("has-number",this.number!=null)}firstUpdated(){super.firstUpdated();let t=this.shadowRoot.querySelector("slot:not([name])");this.__slotObserver=new V(t,({currentNodes:i})=>{this.toggleAttribute("has-content",i.filter(r=>!qe(r)).length>0)},{syncInitial:!0});let e=this.shadowRoot.querySelector('slot[name="icon"]');this.__iconSlotObserver=new V(e,({currentNodes:i})=>{this.toggleAttribute("has-icon",i.length>0)},{syncInitial:!0})}};w(Kt);var xn=0;function Xe(){return xn++}var M=class extends EventTarget{static generateId(t,e="default"){return`${e}-${t.localName}-${Xe()}`}constructor(t,e,i,r={}){super();let{initializer:n,multiple:o,observe:a,useUniqueId:l,uniqueIdPrefix:c}=r;this.host=t,this.slotName=e,this.tagName=i,this.observe=typeof a=="boolean"?a:!0,this.multiple=typeof o=="boolean"?o:!1,this.slotInitializer=n,o&&(this.nodes=[]),l&&(this.defaultId=this.constructor.generateId(t,c||e))}hostConnected(){this.initialized||(this.multiple?this.initMultiple():this.initSingle(),this.observe&&this.observeSlot(),this.initialized=!0)}initSingle(){let t=this.getSlotChild();t?(this.node=t,this.initAddedNode(t)):(t=this.attachDefaultNode(),this.initNode(t))}initMultiple(){let t=this.getSlotChildren();if(t.length===0){let e=this.attachDefaultNode();e&&(this.nodes=[e],this.initNode(e))}else this.nodes=t,t.forEach(e=>{this.initAddedNode(e)})}attachDefaultNode(){let{host:t,slotName:e,tagName:i}=this,r=this.defaultNode;return!r&&i&&(r=document.createElement(i),r instanceof Element&&(e!==""&&r.setAttribute("slot",e),this.defaultNode=r)),r&&(this.node=r,t.appendChild(r)),r}getSlotChildren(){let{slotName:t}=this;return Array.from(this.host.childNodes).filter(e=>e.nodeType===Node.ELEMENT_NODE&&e.hasAttribute("data-slot-ignore")?!1:e.nodeType===Node.ELEMENT_NODE&&e.slot===t||e.nodeType===Node.TEXT_NODE&&e.textContent.trim()&&t==="")}getSlotChild(){return this.getSlotChildren()[0]}initNode(t){let{slotInitializer:e}=this;e&&e(t,this.host)}initCustomNode(t){}teardownNode(t){}initAddedNode(t){t!==this.defaultNode&&(this.initCustomNode(t),this.initNode(t))}observeSlot(){let{slotName:t}=this,e=t===""?"slot:not([name])":`slot[name=${t}]`,i=this.host.shadowRoot.querySelector(e);this.__slotObserver=new V(i,({addedNodes:r,removedNodes:n})=>{let o=this.multiple?this.nodes:[this.node],a=r.filter(l=>!qe(l)&&!o.includes(l)&&!(l.nodeType===Node.ELEMENT_NODE&&l.hasAttribute("data-slot-ignore")));n.length&&(this.nodes=o.filter(l=>!n.includes(l)),n.forEach(l=>{this.teardownNode(l)})),a?.length>0&&(this.multiple?(this.defaultNode&&this.defaultNode.remove(),this.nodes=[...o,...a].filter(l=>l!==this.defaultNode),a.forEach(l=>{this.initAddedNode(l)})):(this.node&&this.node.remove(),this.node=a[0],this.initAddedNode(this.node)))})}};var R=class extends M{constructor(t){super(t,"tooltip"),this.setTarget(t),this.__onContentChange=this.__onContentChange.bind(this)}initCustomNode(t){t.target=this.target,this.ariaTarget!==void 0&&(t.ariaTarget=this.ariaTarget),this.context!==void 0&&(t.context=this.context),this.manual!==void 0&&(t.manual=this.manual),this.position!==void 0&&(t._position=this.position),this.shouldShow!==void 0&&(t.shouldShow=this.shouldShow),this.manual||this.host.setAttribute("has-tooltip",""),this.__notifyChange(t),t.addEventListener("content-changed",this.__onContentChange)}teardownNode(t){this.manual||this.host.removeAttribute("has-tooltip"),t.removeEventListener("content-changed",this.__onContentChange),this.__notifyChange(null)}setAriaTarget(t){this.ariaTarget=t;let e=this.node;e&&(e.ariaTarget=t)}setContext(t){this.context=t;let e=this.node;e&&(e.context=t)}setManual(t){this.manual=t;let e=this.node;e&&(e.manual=t)}setPosition(t){this.position=t;let e=this.node;e&&(e._position=t)}setShouldShow(t){this.shouldShow=t;let e=this.node;e&&(e.shouldShow=t)}setTarget(t){this.target=t;let e=this.node;e&&(e.target=t)}open(t){let e=this.node;e?.isConnected&&e._stateController.open(t)}close(t){let e=this.node;e&&e._stateController.close(t)}__onContentChange(t){this.__notifyChange(t.target)}__notifyChange(t){this.dispatchEvent(new CustomEvent("tooltip-changed",{detail:{node:t}}))}};var ks=m`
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
`;var kn=!1,Cn=s=>s,Zt=typeof document.head.style.touchAction=="string",Yt="__polymerGestures",Gt="__polymerGesturesHandled",Xt="__polymerGesturesTouchAction",Cs=25,As=5,An=2,$n=["mousedown","mousemove","mouseup","click"],En=[0,1,4,2],Sn=(function(){try{return new MouseEvent("test",{buttons:1}).buttons===1}catch{return!1}})();function Qt(s){return $n.indexOf(s)>-1}var Ss=!1;(function(){try{let s=Object.defineProperty({},"passive",{get(){Ss=!0}});window.addEventListener("test",null,s),window.removeEventListener("test",null,s)}catch{}})();function Mn(s){if(!(Qt(s)||s==="touchend")&&Zt&&Ss&&kn)return{passive:!0}}var Tn=navigator.userAgent.match(/iP(?:[oa]d|hone)|Android/u),In={button:!0,command:!0,fieldset:!0,input:!0,keygen:!0,optgroup:!0,option:!0,select:!0,textarea:!0};function te(s){let t=s.type;if(!Qt(t))return!1;if(t==="mousemove"){let i=s.buttons??1;return s instanceof window.MouseEvent&&!Sn&&(i=En[s.which]||0),!!(i&1)}return(s.button??0)===0}function Rn(s){if(s.type==="click"){if(s.detail===0)return!0;let t=U(s);if(!t.nodeType||t.nodeType!==Node.ELEMENT_NODE)return!0;let e=t.getBoundingClientRect(),i=s.pageX,r=s.pageY;return!(i>=e.left&&i<=e.right&&r>=e.top&&r<=e.bottom)}return!1}var z={mouse:{target:null,mouseIgnoreJob:null},touch:{x:0,y:0,id:-1,scrollDecided:!1}};function On(s){let t="auto",e=Ts(s);for(let i=0,r;i<e.length;i++)if(r=e[i],r[Xt]){t=r[Xt];break}return t}function Ms(s,t,e){s.movefn=t,s.upfn=e,document.addEventListener("mousemove",t),document.addEventListener("mouseup",e)}function le(s){document.removeEventListener("mousemove",s.movefn),document.removeEventListener("mouseup",s.upfn),s.movefn=null,s.upfn=null}var Ts=window.ShadyDOM&&window.ShadyDOM.noPatch?window.ShadyDOM.composedPath:s=>s.composedPath&&s.composedPath()||[],ei={},ee=[];function Dn(s,t){let e=document.elementFromPoint(s,t),i=e;for(;i?.shadowRoot&&!window.ShadyDOM;){let r=i;if(i=i.shadowRoot.elementFromPoint(s,t),r===i)break;i&&(e=i)}return e}function U(s){let t=Ts(s);return t.length>0?t[0]:s.target}function Ln(s){let t=s.type,i=s.currentTarget[Yt];if(!i)return;let r=i[t];if(!r)return;if(!s[Gt]&&(s[Gt]={},t.startsWith("touch"))){let o=s.changedTouches[0];if(t==="touchstart"&&s.touches.length===1&&(z.touch.id=o.identifier),z.touch.id!==o.identifier)return;Zt||(t==="touchstart"||t==="touchmove")&&Pn(s)}let n=s[Gt];if(!n.skip){for(let o=0,a;o<ee.length;o++)a=ee[o],r[a.name]&&!n[a.name]&&a.flow&&a.flow.start.indexOf(s.type)>-1&&a.reset&&a.reset();for(let o=0,a;o<ee.length;o++)a=ee[o],r[a.name]&&!n[a.name]&&(n[a.name]=!0,a[t](s))}}function Pn(s){let t=s.changedTouches[0],e=s.type;if(e==="touchstart")z.touch.x=t.clientX,z.touch.y=t.clientY,z.touch.scrollDecided=!1;else if(e==="touchmove"){if(z.touch.scrollDecided)return;z.touch.scrollDecided=!0;let i=On(s),r=!1,n=Math.abs(z.touch.x-t.clientX),o=Math.abs(z.touch.y-t.clientY);s.cancelable&&(i==="none"?r=!0:i==="pan-x"?r=o>n:i==="pan-y"&&(r=n>o)),r?s.preventDefault():Ze("track")}}function ti(s,t,e){return ei[t]?(Nn(s,t,e),!0):!1}function Nn(s,t,e){let i=ei[t],r=i.deps,n=i.name,o=s[Yt];o||(s[Yt]=o={});for(let a=0,l,c;a<r.length;a++)l=r[a],!(Tn&&Qt(l)&&l!=="click")&&(c=o[l],c||(o[l]=c={_count:0}),c._count===0&&s.addEventListener(l,Ln,Mn(l)),c[n]=(c[n]||0)+1,c._count=(c._count||0)+1);s.addEventListener(t,e),i.touchAction&&jn(s,i.touchAction)}function ii(s){ee.push(s),s.emits.forEach(t=>{ei[t]=s})}function Bn(s){for(let t=0,e;t<ee.length;t++){e=ee[t];for(let i=0,r;i<e.emits.length;i++)if(r=e.emits[i],r===s)return e}return null}function jn(s,t){Zt&&s instanceof HTMLElement&&ns.run(()=>{s.style.touchAction=t}),s[Xt]=t}function si(s,t,e){let i=new Event(t,{bubbles:!0,cancelable:!0,composed:!0});if(i.detail=e,Cn(s).dispatchEvent(i),i.defaultPrevented){let r=e.preventer||e.sourceEvent;r?.preventDefault&&r.preventDefault()}}function Ze(s){let t=Bn(s);t.info&&(t.info.prevent=!0)}ii({name:"downup",deps:["mousedown","touchstart","touchend"],flow:{start:["mousedown","touchstart"],end:["mouseup","touchend"]},emits:["down","up"],info:{movefn:null,upfn:null},reset(){le(this.info)},mousedown(s){if(!te(s))return;let t=U(s),e=this,i=n=>{te(n)||(Ee("up",t,n),le(e.info))},r=n=>{te(n)&&Ee("up",t,n),le(e.info)};Ms(this.info,i,r),Ee("down",t,s)},touchstart(s){Ee("down",U(s),s.changedTouches[0],s)},touchend(s){Ee("up",U(s),s.changedTouches[0],s)}});function Ee(s,t,e,i){t&&si(t,s,{x:e.clientX,y:e.clientY,sourceEvent:e,preventer:i,prevent(r){return Ze(r)}})}ii({name:"track",touchAction:"none",deps:["mousedown","touchstart","touchmove","touchend"],flow:{start:["mousedown","touchstart"],end:["mouseup","touchend"]},emits:["track"],info:{x:0,y:0,state:"start",started:!1,moves:[],addMove(s){this.moves.length>An&&this.moves.shift(),this.moves.push(s)},movefn:null,upfn:null,prevent:!1},reset(){this.info.state="start",this.info.started=!1,this.info.moves=[],this.info.x=0,this.info.y=0,this.info.prevent=!1,le(this.info)},mousedown(s){if(!te(s))return;let t=U(s),e=this,i=n=>{let o=n.clientX,a=n.clientY;$s(e.info,o,a)&&(e.info.state=e.info.started?n.type==="mouseup"?"end":"track":"start",e.info.state==="start"&&Ze("tap"),e.info.addMove({x:o,y:a}),te(n)||(e.info.state="end",le(e.info)),t&&Jt(e.info,t,n),e.info.started=!0)},r=n=>{e.info.started&&i(n),le(e.info)};Ms(this.info,i,r),this.info.x=s.clientX,this.info.y=s.clientY},touchstart(s){let t=s.changedTouches[0];this.info.x=t.clientX,this.info.y=t.clientY},touchmove(s){let t=U(s),e=s.changedTouches[0],i=e.clientX,r=e.clientY;$s(this.info,i,r)&&(this.info.state==="start"&&Ze("tap"),this.info.addMove({x:i,y:r}),Jt(this.info,t,e),this.info.state="track",this.info.started=!0)},touchend(s){let t=U(s),e=s.changedTouches[0];this.info.started&&(this.info.state="end",this.info.addMove({x:e.clientX,y:e.clientY}),Jt(this.info,t,e))}});function $s(s,t,e){if(s.prevent)return!1;if(s.started)return!0;let i=Math.abs(s.x-t),r=Math.abs(s.y-e);return i>=As||r>=As}function Jt(s,t,e){if(!t)return;let i=s.moves[s.moves.length-2],r=s.moves[s.moves.length-1],n=r.x-s.x,o=r.y-s.y,a,l=0;i&&(a=r.x-i.x,l=r.y-i.y),si(t,"track",{state:s.state,x:e.clientX,y:e.clientY,dx:n,dy:o,ddx:a,ddy:l,sourceEvent:e,hover(){return Dn(e.clientX,e.clientY)}})}ii({name:"tap",deps:["mousedown","click","touchstart","touchend"],flow:{start:["mousedown","touchstart"],end:["click","touchend"]},emits:["tap"],info:{x:NaN,y:NaN,prevent:!1},reset(){this.info.x=NaN,this.info.y=NaN,this.info.prevent=!1},mousedown(s){te(s)&&(this.info.x=s.clientX,this.info.y=s.clientY)},click(s){te(s)&&Es(this.info,s)},touchstart(s){let t=s.changedTouches[0];this.info.x=t.clientX,this.info.y=t.clientY},touchend(s){Es(this.info,s.changedTouches[0],s)}});function Es(s,t,e){let i=Math.abs(t.clientX-s.x),r=Math.abs(t.clientY-s.y),n=U(e||t);!n||In[n.localName]&&n.hasAttribute("disabled")||(isNaN(i)||isNaN(r)||i<=Cs&&r<=Cs||Rn(t))&&(s.prevent||si(n,"tap",{x:t.clientX,y:t.clientY,sourceEvent:t,preventer:e}))}var Fn=s=>class extends s{static get properties(){return{disabled:{type:Boolean,value:!1,observer:"_disabledChanged",reflectToAttribute:!0,sync:!0}}}_disabledChanged(e){this._setAriaDisabled(e)}_setAriaDisabled(e){e?this.setAttribute("aria-disabled","true"):this.removeAttribute("aria-disabled")}click(){this.disabled||super.click()}},de=E(Fn);var Vn=s=>class extends s{ready(){super.ready(),this.addEventListener("keydown",e=>{this._onKeyDown(e)}),this.addEventListener("keyup",e=>{this._onKeyUp(e)})}_onKeyDown(e){switch(e.key){case"Enter":this._onEnter(e);break;case"Escape":this._onEscape(e);break;default:break}}_onKeyUp(e){}_onEnter(e){}_onEscape(e){}},P=E(Vn);var ce=s=>class extends de(P(s)){get _activeKeys(){return[" "]}ready(){super.ready(),ti(this,"down",e=>{this._shouldSetActive(e)&&this._setActive(!0)}),ti(this,"up",()=>{this._setActive(!1)})}disconnectedCallback(){super.disconnectedCallback(),this._setActive(!1)}_shouldSetActive(e){return!this.disabled}_onKeyDown(e){super._onKeyDown(e),this._shouldSetActive(e)&&this._activeKeys.includes(e.key)&&(this._setActive(!0),document.addEventListener("keyup",i=>{this._activeKeys.includes(i.key)&&this._setActive(!1)},{once:!0}))}_setActive(e){this.toggleAttribute("active",e)}};var ni=!1;window.addEventListener("keydown",()=>{ni=!0},{capture:!0});window.addEventListener("mousedown",()=>{ni=!1},{capture:!0});function Se(){let s=document.activeElement||document.body;for(;s.shadowRoot&&s.shadowRoot.activeElement;)s=s.shadowRoot.activeElement;return s}function W(){return ni}function Is(s){let t=s.style;if(t.visibility==="hidden"||t.display==="none")return!0;let e=window.getComputedStyle(s);return e.visibility==="hidden"||e.display==="none"}function zn(s,t){let e=Math.max(s.tabIndex,0),i=Math.max(t.tabIndex,0);return e===0||i===0?i>e:e>i}function qn(s,t){let e=[];for(;s.length>0&&t.length>0;)zn(s[0],t[0])?e.push(t.shift()):e.push(s.shift());return e.concat(s,t)}function ri(s){let t=s.length;if(t<2)return s;let e=Math.ceil(t/2),i=ri(s.slice(0,e)),r=ri(s.slice(e));return qn(i,r)}function ie(s){return s.checkVisibility?!s.checkVisibility({visibilityProperty:!0}):s.offsetParent===null&&s.clientWidth===0&&s.clientHeight===0?!0:Is(s)}function Hn(s){return s.matches('[tabindex="-1"]')?!1:s.matches("input, select, textarea, button, object")?s.matches(":not([disabled])"):s.matches("a[href], area[href], iframe, [tabindex], [contentEditable]")}function he(s){return s.getRootNode().activeElement===s}function Un(s){if(!Hn(s))return-1;let t=s.getAttribute("tabindex")||0;return Number(t)}function Rs(s,t){if(s.nodeType!==Node.ELEMENT_NODE||Is(s))return!1;let e=s,i=Un(e),r=i>0;i>=0&&t.push(e);let n=[];return e.localName==="slot"?n=e.assignedNodes({flatten:!0}):n=(e.shadowRoot||e).children,[...n].forEach(o=>{r=Rs(o,t)||r}),r}function Os(s){let t=[];return Rs(s,t)?ri(t):t}var Wn=s=>class extends s{get _keyboardActive(){return W()}ready(){this.addEventListener("focusin",e=>{this._shouldSetFocus(e)&&this._setFocused(!0)}),this.addEventListener("focusout",e=>{this._shouldRemoveFocus(e)&&this._setFocused(!1)}),super.ready()}disconnectedCallback(){super.disconnectedCallback(),this.hasAttribute("focused")&&this._setFocused(!1)}focus(e){super.focus(e),e?.focusVisible!==!1&&this.setAttribute("focus-ring","")}_setFocused(e){this.toggleAttribute("focused",e),this.toggleAttribute("focus-ring",e&&this._keyboardActive)}_shouldSetFocus(e){return!0}_shouldRemoveFocus(e){return!0}},ue=E(Wn);var Qe=s=>class extends de(s){static get properties(){return{tabindex:{type:Number,reflectToAttribute:!0,observer:"_tabindexChanged",sync:!0},_lastTabIndex:{type:Number}}}_disabledChanged(e,i){super._disabledChanged(e,i),!this.__shouldAllowFocusWhenDisabled()&&(e?(this.tabindex!==void 0&&(this._lastTabIndex=this.tabindex),this.setAttribute("tabindex","-1")):i&&(this._lastTabIndex!==void 0?this.setAttribute("tabindex",this._lastTabIndex):this.tabindex=void 0))}_tabindexChanged(e){this.__shouldAllowFocusWhenDisabled()||this.disabled&&e!==-1&&(this._lastTabIndex=e,this.setAttribute("tabindex","-1"))}focus(e){(!this.disabled||this.__shouldAllowFocusWhenDisabled())&&super.focus(e)}__shouldAllowFocusWhenDisabled(){return!1}};var Kn=["mousedown","mouseup","click","dblclick","keypress","keydown","keyup"],pe=s=>class extends ce(Qe(ue(s))){constructor(){super(),this.__onInteractionEvent=this.__onInteractionEvent.bind(this),Kn.forEach(e=>{this.addEventListener(e,this.__onInteractionEvent,!0)}),this.tabindex=0}get _activeKeys(){return["Enter"," "]}ready(){super.ready(),this.hasAttribute("role")||this.setAttribute("role","button"),this.__shouldAllowFocusWhenDisabled()&&this.style.setProperty("--_vaadin-button-disabled-pointer-events","auto")}_onKeyDown(e){super._onKeyDown(e),!(e.altKey||e.shiftKey||e.ctrlKey||e.metaKey)&&this._activeKeys.includes(e.key)&&(e.preventDefault(),this.click())}__onInteractionEvent(e){this.__shouldSuppressInteractionEvent(e)&&e.stopImmediatePropagation()}__shouldSuppressInteractionEvent(e){return this.disabled}};var oi=class extends pe(S(C(x(k(_))))){static get is(){return"vaadin-button"}static get styles(){return ks}static get properties(){return{disabled:{type:Boolean,value:!1,observer:"_disabledChanged",reflectToAttribute:!0,sync:!0}}}render(){return d`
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
    `}ready(){super.ready(),this._tooltipController=new R(this),this.addController(this._tooltipController)}__shouldAllowFocusWhenDisabled(){return window.Vaadin.featureFlags.accessibleDisabledButtons}};w(oi);var Ds=(s,t=s)=>m`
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

  [part='${v(s)}'],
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

  [part='${v(s)}'],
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
  [part='${v(s)}'] {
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
  :host([focus-ring]) [part='${v(s)}'] {
    outline: var(--vaadin-focus-ring-width) solid var(--vaadin-focus-ring-color);
    outline-offset: calc(var(--_border-width) * -1);
  }

  :host([focus-ring]:is([checked], [indeterminate])) [part='${v(s)}'] {
    outline-offset: 1px;
  }

  :host([readonly][focus-ring]) [part='${v(s)}'] {
    --vaadin-${v(t)}-border-color: transparent;
    outline-offset: calc(var(--_border-width) * -1);
    outline-style: dashed;
  }

  /* Checked indicator (checkmark, dot) */
  [part='${v(s)}']::after {
    content: '\\2003' / '';
    background: currentColor;
    border-radius: inherit;
    display: flex;
    align-items: center;
    --_filter: var(--vaadin-${v(t)}-marker-color, saturate(0) invert(1) hue-rotate(180deg) contrast(100) brightness(100));
    filter: var(--_filter);
  }

  :host(:not([checked], [indeterminate])) [part='${v(s)}']::after {
    opacity: 0;
  }

  @media (forced-colors: active) {
    :host(:is([checked], [indeterminate])) {
      --vaadin-${v(t)}-border-color: CanvasText !important;
    }

    :host(:is([checked], [indeterminate])) [part='${v(s)}'] {
      background: SelectedItem !important;
    }

    :host(:is([checked], [indeterminate])) [part='${v(s)}']::after {
      background: SelectedItemText !important;
    }

    :host([readonly]) [part='${v(s)}']::after {
      background: CanvasText !important;
    }

    :host([disabled]) {
      --vaadin-${v(t)}-border-color: GrayText !important;
    }

    :host([disabled]) [part='${v(s)}']::after {
      background: GrayText !important;
    }
  }
`;var et=m`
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
`;var Gn=m`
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
`,Ls=[et,Ds("checkbox"),Gn];var Jn=s=>class extends ue(Qe(s)){static get properties(){return{autofocus:{type:Boolean},focusElement:{type:Object,readOnly:!0,observer:"_focusElementChanged",sync:!0},_lastTabIndex:{value:0}}}constructor(){super(),this._boundOnBlur=this._onBlur.bind(this),this._boundOnFocus=this._onFocus.bind(this)}ready(){super.ready(),this.autofocus&&!this.disabled&&requestAnimationFrame(()=>{this.focus()})}focus(e){this.focusElement&&!this.disabled&&(this.focusElement.focus(),e?.focusVisible!==!1&&this.setAttribute("focus-ring",""))}blur(){this.focusElement&&this.focusElement.blur()}click(){this.focusElement&&!this.disabled&&this.focusElement.click()}_focusElementChanged(e,i){e?(e.disabled=this.disabled,this._addFocusListeners(e),this.__forwardTabIndex(this.tabindex)):i&&this._removeFocusListeners(i)}_addFocusListeners(e){e.addEventListener("blur",this._boundOnBlur),e.addEventListener("focus",this._boundOnFocus)}_removeFocusListeners(e){e.removeEventListener("blur",this._boundOnBlur),e.removeEventListener("focus",this._boundOnFocus)}_onFocus(e){e.stopPropagation(),this.dispatchEvent(new Event("focus"))}_onBlur(e){e.stopPropagation(),this.dispatchEvent(new Event("blur"))}_shouldSetFocus(e){return e.target===this.focusElement}_shouldRemoveFocus(e){return e.target===this.focusElement}_disabledChanged(e,i){super._disabledChanged(e,i),this.focusElement&&(this.focusElement.disabled=e),e&&this.blur()}_tabindexChanged(e){this.__forwardTabIndex(e)}__forwardTabIndex(e){e!==void 0&&this.focusElement&&(this.focusElement.tabIndex=e,e!==-1&&(this.tabindex=void 0)),this.disabled&&e&&(e!==-1&&(this._lastTabIndex=e),this.tabindex=void 0),e===void 0&&this.hasAttribute("tabindex")&&this.removeAttribute("tabindex")}},K=E(Jn);var ai=new WeakMap;function Yn(s){return ai.has(s)||ai.set(s,new Set),ai.get(s)}function Xn(s,t){let e=document.createElement("style");e.textContent=s,t===document?document.head.appendChild(e):t.insertBefore(e,t.firstChild)}var Zn=s=>class extends s{get slotStyles(){return[]}connectedCallback(){super.connectedCallback(),this.__applySlotStyles()}__applySlotStyles(){let e=this.getRootNode(),i=Yn(e);this.slotStyles.forEach(r=>{i.has(r)||(Xn(r,e),i.add(r))})}},tt=E(Zn);var Qn=s=>class extends s{static get properties(){return{stateTarget:{type:Object,observer:"_stateTargetChanged"}}}static get delegateAttrs(){return[]}static get delegateProps(){return[]}ready(){super.ready(),this._createDelegateAttrsObserver(),this._createDelegatePropsObserver()}_stateTargetChanged(e){e&&(this._ensureAttrsDelegated(),this._ensurePropsDelegated())}_createDelegateAttrsObserver(){this._createMethodObserver(`_delegateAttrsChanged(${this.constructor.delegateAttrs.join(", ")})`)}_createDelegatePropsObserver(){this._createMethodObserver(`_delegatePropsChanged(${this.constructor.delegateProps.join(", ")})`)}_ensureAttrsDelegated(){this.constructor.delegateAttrs.forEach(e=>{this._delegateAttribute(e,this[e])})}_ensurePropsDelegated(){this.constructor.delegateProps.forEach(e=>{this._delegateProperty(e,this[e])})}_delegateAttrsChanged(...e){this.constructor.delegateAttrs.forEach((i,r)=>{this._delegateAttribute(i,e[r])})}_delegatePropsChanged(...e){this.constructor.delegateProps.forEach((i,r)=>{this._delegateProperty(i,e[r])})}_delegateAttribute(e,i){this.stateTarget&&(e==="invalid"&&this._delegateAttribute("aria-invalid",i?"true":!1),typeof i=="boolean"?this.stateTarget.toggleAttribute(e,i):i?this.stateTarget.setAttribute(e,i):this.stateTarget.removeAttribute(e))}_delegateProperty(e,i){this.stateTarget&&(this.stateTarget[e]=i)}},G=E(Qn);var eo=s=>class extends s{static get properties(){return{inputElement:{type:Object,readOnly:!0,observer:"_inputElementChanged",sync:!0},type:{type:String,readOnly:!0},value:{type:String,value:"",observer:"_valueChanged",notify:!0,sync:!0}}}constructor(){super(),this._boundOnInput=this._onInput.bind(this),this._boundOnChange=this._onChange.bind(this)}get _hasValue(){return this.value!=null&&this.value!==""}get _inputElementValueProperty(){return"value"}get _inputElementValue(){return this.inputElement?this.inputElement[this._inputElementValueProperty]:void 0}set _inputElementValue(e){this.inputElement&&(this.inputElement[this._inputElementValueProperty]=e)}clear(){this.value="",this._inputElementValue=""}_addInputListeners(e){e.addEventListener("input",this._boundOnInput),e.addEventListener("change",this._boundOnChange)}_removeInputListeners(e){e.removeEventListener("input",this._boundOnInput),e.removeEventListener("change",this._boundOnChange)}_forwardInputValue(e){this.inputElement&&(this._inputElementValue=e??"")}_inputElementChanged(e,i){e?this._addInputListeners(e):i&&this._removeInputListeners(i)}_onInput(e){let i=e.composedPath()[0];this.__userInput=e.isTrusted,this.value=i.value,this.__userInput=!1}_onChange(e){}_toggleHasValue(e){this.toggleAttribute("has-value",e)}_valueChanged(e,i){this._toggleHasValue(this._hasValue),!(e===""&&i===void 0)&&(this.__userInput||this._forwardInputValue(e))}},fe=E(eo);var Ps=s=>class extends G(de(fe(s))){static get properties(){return{checked:{type:Boolean,value:!1,notify:!0,reflectToAttribute:!0,sync:!0}}}static get delegateProps(){return[...super.delegateProps,"checked"]}_onChange(e){let i=e.target;this._toggleChecked(i.checked)}_toggleChecked(e){this.checked=e}};var li=new Map;function di(s){return li.has(s)||li.set(s,new WeakMap),li.get(s)}function Ns(s,t){s&&s.removeAttribute(t)}function Bs(s,t){if(!s||!t)return;let e=di(t);if(e.has(s))return;let i=ze(s.getAttribute(t));e.set(s,new Set(i))}function js(s,t){if(!s||!t)return;let e=di(t),i=e.get(s);!i||i.size===0?s.removeAttribute(t):Rt(s,t,$e(i)),e.delete(s)}function J(s,t,e={newId:null,oldId:null,fromUser:!1}){if(!s||!t)return;let{newId:i,oldId:r,fromUser:n}=e,o=di(t),a=o.get(s);if(!n&&a){r&&a.delete(r),i&&a.add(i);return}n&&(a?i||o.delete(s):Bs(s,t),Ns(s,t)),Zi(s,t,r);let l=i||$e(a);l&&Rt(s,t,l)}function Fs(s,t){Bs(s,t),Ns(s,t)}var it=class{constructor(t){this.host=t,this.__required=!1}setTarget(t){this.__target=t,this.__setAriaRequiredAttribute(this.__required),this.__setLabelIdToAriaAttribute(this.__labelId,this.__labelId),this.__labelIdFromUser!=null&&this.__setLabelIdToAriaAttribute(this.__labelIdFromUser,this.__labelIdFromUser,!0),this.__setErrorIdToAriaAttribute(this.__errorId),this.__setHelperIdToAriaAttribute(this.__helperId),this.setAriaLabel(this.__label)}setRequired(t){this.__setAriaRequiredAttribute(t),this.__required=t}setAriaLabel(t){this.__setAriaLabelToAttribute(t),this.__label=t}setLabelId(t,e=!1){let i=e?this.__labelIdFromUser:this.__labelId;this.__setLabelIdToAriaAttribute(t,i,e),e?this.__labelIdFromUser=t:this.__labelId=t}setErrorId(t){this.__setErrorIdToAriaAttribute(t,this.__errorId),this.__errorId=t}setHelperId(t){this.__setHelperIdToAriaAttribute(t,this.__helperId),this.__helperId=t}__setAriaLabelToAttribute(t){this.__target&&(t?(Fs(this.__target,"aria-labelledby"),this.__target.setAttribute("aria-label",t)):this.__label&&(js(this.__target,"aria-labelledby"),this.__target.removeAttribute("aria-label")))}__setLabelIdToAriaAttribute(t,e,i){J(this.__target,"aria-labelledby",{newId:t,oldId:e,fromUser:i})}__setErrorIdToAriaAttribute(t,e){J(this.__target,"aria-describedby",{newId:t,oldId:e,fromUser:!1})}__setHelperIdToAriaAttribute(t,e){J(this.__target,"aria-describedby",{newId:t,oldId:e,fromUser:!1})}__setAriaRequiredAttribute(t){this.__target&&(["input","textarea"].includes(this.__target.localName)||(t?this.__target.setAttribute("aria-required","true"):this.__target.removeAttribute("aria-required")))}};var D=document.createElement("div");D.style.position="fixed";D.style.clip="rect(0px, 0px, 0px, 0px)";D.setAttribute("aria-live","polite");document.body.appendChild(D);var st;function Vs(s,t={}){let e=t.mode||"polite",i=t.timeout??150;e==="alert"?(D.removeAttribute("aria-live"),D.removeAttribute("role"),st=L.debounce(st,ss,()=>{D.setAttribute("role","alert")})):(st&&st.cancel(),D.removeAttribute("role"),D.setAttribute("aria-live",e)),D.textContent="",setTimeout(()=>{D.textContent=s},i)}var O=class extends M{constructor(t,e,i,r={}){super(t,e,i,{...r,useUniqueId:!0})}initCustomNode(t){this.__updateNodeId(t),this.__notifyChange(t)}teardownNode(t){let e=this.getSlotChild();e&&e!==this.defaultNode?this.__notifyChange(e):(this.restoreDefaultNode(),this.updateDefaultNode(this.node))}attachDefaultNode(){let t=super.attachDefaultNode();return t&&this.__updateNodeId(t),t}restoreDefaultNode(){}updateDefaultNode(t){this.__notifyChange(t)}observeNode(t){this.__nodeObserver&&this.__nodeObserver.disconnect(),this.__nodeObserver=new MutationObserver(e=>{e.forEach(i=>{let r=i.target,n=r===this.node;i.type==="attributes"?n&&this.__updateNodeId(r):(n||r.parentElement===this.node)&&this.__notifyChange(this.node)})}),this.__nodeObserver.observe(t,{attributes:!0,attributeFilter:["id"],childList:!0,subtree:!0,characterData:!0})}__hasContent(t){return t?t.nodeType===Node.ELEMENT_NODE&&(customElements.get(t.localName)||t.children.length>0)||t.textContent&&t.textContent.trim()!=="":!1}__notifyChange(t){this.dispatchEvent(new CustomEvent("slot-content-changed",{detail:{hasContent:this.__hasContent(t),node:t}}))}__updateNodeId(t){let e=!this.nodes||t===this.nodes[0];t.nodeType===Node.ELEMENT_NODE&&(!this.multiple||e)&&!t.id&&(t.id=this.defaultId)}};var rt=class extends O{constructor(t){super(t,"error-message","div")}setErrorMessage(t){this.errorMessage=t,this.updateDefaultNode(this.node)}setInvalid(t){this.invalid=t,this.updateDefaultNode(this.node)}initAddedNode(t){t!==this.defaultNode&&this.initCustomNode(t)}initNode(t){this.updateDefaultNode(t)}initCustomNode(t){t.textContent&&!this.errorMessage&&(this.errorMessage=t.textContent.trim()),super.initCustomNode(t)}restoreDefaultNode(){this.attachDefaultNode()}updateDefaultNode(t){let{errorMessage:e,invalid:i}=this,r=!!(i&&e&&e.trim()!=="");t&&(t.textContent=r?e:"",t.hidden=!r,r&&Vs(e,{mode:"assertive"})),super.updateDefaultNode(t)}};var nt=class extends O{constructor(t){super(t,"helper",null)}setHelperText(t){this.helperText=t,this.getSlotChild()||this.restoreDefaultNode(),this.node===this.defaultNode&&this.updateDefaultNode(this.node)}restoreDefaultNode(){let{helperText:t}=this;if(t&&t.trim()!==""){this.tagName="div";let e=this.attachDefaultNode();this.observeNode(e)}}updateDefaultNode(t){t&&(t.textContent=this.helperText),super.updateDefaultNode(t)}initCustomNode(t){super.initCustomNode(t),this.observeNode(t)}};var me=class extends O{constructor(t){super(t,"label","label")}setLabel(t){this.label=t,this.getSlotChild()||this.restoreDefaultNode(),this.node===this.defaultNode&&this.updateDefaultNode(this.node)}restoreDefaultNode(){let{label:t}=this;if(t&&t.trim()!==""){let e=this.attachDefaultNode();this.observeNode(e)}}updateDefaultNode(t){t&&(t.textContent=this.label),super.updateDefaultNode(t)}initCustomNode(t){super.initCustomNode(t),this.observeNode(t)}};var zs=s=>class extends s{static get properties(){return{label:{type:String,observer:"_labelChanged"}}}constructor(){super(),this._labelController=new me(this),this._labelController.addEventListener("slot-content-changed",e=>{this.toggleAttribute("has-label",e.detail.hasContent)})}get _labelId(){return this._labelNode?.id}get _labelNode(){return this._labelController.node}ready(){super.ready(),this.addController(this._labelController)}_labelChanged(e){this._labelController.setLabel(e)}};var to=s=>class extends s{static get properties(){return{invalid:{type:Boolean,reflectToAttribute:!0,notify:!0,value:!1,sync:!0},manualValidation:{type:Boolean,value:!1},required:{type:Boolean,reflectToAttribute:!0,sync:!0}}}validate(){let t=this.checkValidity();return this._setInvalid(!t),this.dispatchEvent(new CustomEvent("validated",{detail:{valid:t}})),t}checkValidity(){return!this.required||!!this.value}_setInvalid(t){this._shouldSetInvalid(t)&&(this.invalid=t)}_shouldSetInvalid(t){return!0}_requestValidation(){this.manualValidation||this.validate()}},ot=E(to);var ve=s=>class extends ot(zs(s)){static get properties(){return{ariaTarget:{type:Object,observer:"_ariaTargetChanged"},errorMessage:{type:String,observer:"_errorMessageChanged"},helperText:{type:String,observer:"_helperTextChanged"},accessibleName:{type:String,observer:"_accessibleNameChanged"},accessibleNameRef:{type:String,observer:"_accessibleNameRefChanged"}}}static get observers(){return["_invalidChanged(invalid)","_requiredChanged(required)"]}constructor(){super(),this._fieldAriaController=new it(this),this._helperController=new nt(this),this._errorController=new rt(this),this._errorController.addEventListener("slot-content-changed",e=>{this.toggleAttribute("has-error-message",e.detail.hasContent)}),this._labelController.addEventListener("slot-content-changed",e=>{let{hasContent:i,node:r}=e.detail;this.__labelChanged(i,r)}),this._helperController.addEventListener("slot-content-changed",e=>{let{hasContent:i,node:r}=e.detail;this.toggleAttribute("has-helper",i),this.__helperChanged(i,r)})}get _errorNode(){return this._errorController.node}get _helperNode(){return this._helperController.node}ready(){super.ready(),this.addController(this._fieldAriaController),this.addController(this._helperController),this.addController(this._errorController)}__helperChanged(e,i){e?this._fieldAriaController.setHelperId(i.id):this._fieldAriaController.setHelperId(null)}_accessibleNameChanged(e){this._fieldAriaController.setAriaLabel(e)}_accessibleNameRefChanged(e){this._fieldAriaController.setLabelId(e,!0)}__labelChanged(e,i){e?this._fieldAriaController.setLabelId(i.id):this._fieldAriaController.setLabelId(null)}_errorMessageChanged(e){this._errorController.setErrorMessage(e)}_helperTextChanged(e){this._helperController.setHelperText(e)}_ariaTargetChanged(e){e&&this._fieldAriaController.setTarget(e)}_requiredChanged(e){this._fieldAriaController.setRequired(e)}_invalidChanged(e){this._errorController.setInvalid(e),setTimeout(()=>{if(e){let i=this._errorNode;this._fieldAriaController.setErrorId(i?.id)}else this._fieldAriaController.setErrorId(null)})}};var ge=class extends M{constructor(t,e,i={}){let{uniqueIdPrefix:r}=i;super(t,"input","input",{initializer:(n,o)=>{o.value&&(n.value=o.value),o.type&&n.setAttribute("type",o.type),n.id=this.defaultId,typeof e=="function"&&e(n)},useUniqueId:!0,uniqueIdPrefix:r})}};var _e=class{constructor(t,e){this.input=t,this.__preventDuplicateLabelClick=this.__preventDuplicateLabelClick.bind(this),e.addEventListener("slot-content-changed",i=>{this.__initLabel(i.detail.node)}),this.__initLabel(e.node)}__initLabel(t){t&&(t.addEventListener("click",this.__preventDuplicateLabelClick),this.input&&t.setAttribute("for",this.input.id))}__preventDuplicateLabelClick(){let t=e=>{e.stopImmediatePropagation(),this.input.removeEventListener("click",t)};this.input.addEventListener("click",t)}};var qs=s=>class extends tt(ve(Ps(K(ce(s))))){static get properties(){return{indeterminate:{type:Boolean,notify:!0,value:!1,reflectToAttribute:!0},name:{type:String,value:""},readonly:{type:Boolean,value:!1,reflectToAttribute:!0}}}static get observers(){return["__readonlyChanged(readonly, inputElement)"]}static get delegateProps(){return[...super.delegateProps,"indeterminate"]}static get delegateAttrs(){return[...super.delegateAttrs,"name","invalid","required"]}constructor(){super(),this._setType("checkbox"),this._boundOnInputClick=this._onInputClick.bind(this),this.value="on",this.tabindex=0}get slotStyles(){return[`
          ${this.localName} > input[slot='input'] {
            opacity: 0;
          }
        `]}ready(){super.ready(),this.addController(new ge(this,e=>{this._setInputElement(e),this._setFocusElement(e),this.stateTarget=e,this.ariaTarget=e})),this.addController(new _e(this.inputElement,this._labelController)),this._createPropertyObserver("checked","_checkedChanged")}_shouldSetActive(e){let[i]=e.composedPath(),r=i===this.inputElement||i.part.contains("required-indicator")||this._labelNode.contains(i)&&!i.closest("a");return this.readonly||!r?!1:super._shouldSetActive(e)}_addInputListeners(e){super._addInputListeners(e),e.addEventListener("click",this._boundOnInputClick)}_removeInputListeners(e){super._removeInputListeners(e),e.removeEventListener("click",this._boundOnInputClick)}_onInputClick(e){this.readonly&&e.preventDefault()}__readonlyChanged(e,i){i&&(e?i.setAttribute("aria-readonly","true"):i.removeAttribute("aria-readonly"))}_toggleChecked(e){this.indeterminate&&(this.indeterminate=!1),super._toggleChecked(e)}checkValidity(){return!this.required||!!this.checked}_setFocused(e){super._setFocused(e),!e&&document.hasFocus()&&this._requestValidation()}_checkedChanged(e,i){(e||i)&&this._requestValidation()}_requiredChanged(e){super._requiredChanged(e),e===!1&&this._requestValidation()}_onRequiredIndicatorClick(){this._labelNode.click()}};var ci=class extends qs(S(C(x(k(_))))){static get is(){return"vaadin-checkbox"}static get styles(){return Ls}render(){return d`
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
    `}ready(){super.ready(),this._tooltipController=new R(this),this._tooltipController.setAriaTarget(this.inputElement),this.addController(this._tooltipController)}};w(ci);var at=s=>s.test(navigator.userAgent),hi=s=>s.test(navigator.platform),io=s=>s.test(navigator.vendor),Pc=at(/Android/u),Nc=at(/Chrome/u)&&io(/Google Inc/u),Bc=at(/Firefox/u),so=hi(/^iPad/u)||hi(/^Mac/u)&&navigator.maxTouchPoints>1,ro=hi(/^iPhone/u),Hs=ro||so,jc=at(/^((?!chrome|android).)*safari/iu),Us=(()=>{try{return document.createEvent("TouchEvent"),!0}catch{return!1}})();var lt=class{saveFocus(t){this.focusNode=t||Se()}restoreFocus(t){let e=this.focusNode;if(!e)return;let i={preventScroll:t?t.preventScroll:!1,focusVisible:t?t.focusVisible:!1};Se()===document.body?setTimeout(()=>e.focus(i)):e.focus(i),this.focusNode=null}};var ui=[];var dt=class{constructor(t){this.host=t,this.__trapNode=null,this.__onKeyDown=this.__onKeyDown.bind(this)}get __focusableElements(){return Os(this.__trapNode)}get __focusedElementIndex(){let t=this.__focusableElements;return t.indexOf(t.filter(he).pop())}hostConnected(){document.addEventListener("keydown",this.__onKeyDown)}hostDisconnected(){document.removeEventListener("keydown",this.__onKeyDown)}trapFocus(t){if(this.__trapNode=t,this.__focusableElements.length===0)throw this.__trapNode=null,new Error("The trap node should have at least one focusable descendant or be focusable itself.");ui.push(this),this.__focusedElementIndex===-1&&this.__focusableElements[0].focus({focusVisible:W()})}releaseFocus(){this.__trapNode=null,ui.pop()}__onKeyDown(t){if(this.__trapNode&&this===Array.from(ui).pop()&&t.key==="Tab"){if(t.defaultPrevented)return;t.preventDefault();let e=t.shiftKey;this.__focusNextElement(e)}}__focusNextElement(t=!1){let e=this.__focusableElements,i=t?-1:1,r=this.__focusedElementIndex,n=(e.length+r+i)%e.length,o=e[n];o.focus({focusVisible:!0}),o.localName==="input"&&o.select()}};var Ws=s=>class extends s{static get properties(){return{focusTrap:{type:Boolean,value:!1},restoreFocusOnClose:{type:Boolean,value:!1},restoreFocusNode:{type:HTMLElement}}}constructor(){super(),this.__focusTrapController=new dt(this),this.__focusRestorationController=new lt}get _contentRoot(){return this}ready(){super.ready(),this.addController(this.__focusTrapController),this.addController(this.__focusRestorationController)}get _focusTrapRoot(){return this.$.overlay}_resetFocus(){if(this.focusTrap&&this.__focusTrapController.releaseFocus(),this.restoreFocusOnClose&&this._shouldRestoreFocus()){let e=W(),i=!e;this.__focusRestorationController.restoreFocus({preventScroll:i,focusVisible:e})}}_saveFocus(){this.restoreFocusOnClose&&this.__focusRestorationController.saveFocus(this.restoreFocusNode)}_trapFocus(){this.focusTrap&&!ie(this._focusTrapRoot)&&this.__focusTrapController.trapFocus(this._focusTrapRoot)}_shouldRestoreFocus(){let e=Se();return e===document.body||this._deepContains(e)}_deepContains(e){if(this._contentRoot.contains(e))return!0;let i=e,r=e.ownerDocument;for(;i&&i!==r&&i!==this._contentRoot;)i=i.parentNode||i.host;return i===this._contentRoot}};var ct=new Set,ht=()=>[...ct].filter(s=>!s.hasAttribute("closing")),no=s=>{let t=ht(),e=t.indexOf(s);return e===-1?[]:t.slice(e+1)},oo=(s,t)=>s._deepContains(t),Ks=(s,t=e=>!0)=>{let e=ht().filter(t);return s===e.pop()},Gs=s=>class extends s{get _last(){return Ks(this)}get _isAttached(){return ct.has(this)}bringToFront(){if(Ks(this))return;let e=no(this),i=e.filter(r=>r._hasOverlayPositionMixin&&oo(this,r));i.length!==e.length&&[this,...i].forEach(r=>{r.matches(":popover-open")&&(r.hidePopover(),r.showPopover()),r._removeAttachedInstance(),r._appendAttachedInstance()})}_enterModalState(){document.body.style.pointerEvents!=="none"&&(this._previousDocumentPointerEvents=document.body.style.pointerEvents,document.body.style.pointerEvents="none"),ht().forEach(e=>{e!==this&&e.toggleAttribute("suppressed",!0)})}_exitModalState(){this._previousDocumentPointerEvents!==void 0&&(document.body.style.pointerEvents=this._previousDocumentPointerEvents,delete this._previousDocumentPointerEvents);let e=ht(),i;for(;(i=e.pop())&&!(i!==this&&(i.toggleAttribute("suppressed",!1),!i.modeless)););}_appendAttachedInstance(){ct.add(this)}_removeAttachedInstance(){this._isAttached&&ct.delete(this)}};function Js(s,t){let e=null,i,r=document.documentElement;function n(){i&&clearTimeout(i),e?.disconnect(),e=null}function o(a=!1,l=1){n();let{left:c,top:f,width:u,height:g}=s.getBoundingClientRect();if(a||t(),!u||!g)return;let b=Math.floor(f),$=Math.floor(r.clientWidth-(c+u)),A=Math.floor(r.clientHeight-(f+g)),be=Math.floor(c),Dr={rootMargin:`${-b}px ${-$}px ${-A}px ${-be}px`,threshold:Math.max(0,Math.min(1,l))||1},Oi=!0;function Lr(Pr){let _t=Pr[0].intersectionRatio;if(_t!==l){if(!Oi)return o();_t?o(!1,_t):i=setTimeout(()=>{o(!1,1e-7)},1e3)}Oi=!1}e=new IntersectionObserver(Lr,Dr),e.observe(s)}return o(!0),n}function T(s,t,e){let i=[s];s.owner&&i.push(s.owner),typeof e=="string"?i.forEach(r=>{r.setAttribute(t,e)}):e?i.forEach(r=>{r.setAttribute(t,"")}):i.forEach(r=>{r.removeAttribute(t)})}var ut=s=>class extends Ws(Gs(s)){static get properties(){return{opened:{type:Boolean,notify:!0,observer:"_openedChanged",reflectToAttribute:!0,sync:!0},owner:{type:Object,sync:!0},model:{type:Object,sync:!0},renderer:{type:Object,sync:!0},modeless:{type:Boolean,value:!1,reflectToAttribute:!0,observer:"_modelessChanged",sync:!0},hidden:{type:Boolean,reflectToAttribute:!0,observer:"_hiddenChanged",sync:!0},withBackdrop:{type:Boolean,value:!1,reflectToAttribute:!0,observer:"_withBackdropChanged",sync:!0}}}static get observers(){return["_rendererOrDataChanged(renderer, owner, model, opened)"]}get _rendererRoot(){return this}constructor(){super(),this._boundMouseDownListener=this._mouseDownListener.bind(this),this._boundMouseUpListener=this._mouseUpListener.bind(this),this._boundOutsideClickListener=this._outsideClickListener.bind(this),this._boundKeydownListener=this._keydownListener.bind(this),Hs&&(this._boundIosResizeListener=()=>this._detectIosNavbar())}firstUpdated(){super.firstUpdated(),this.popover="manual",this.addEventListener("click",()=>{}),this.$.backdrop&&this.$.backdrop.addEventListener("click",()=>{}),this.addEventListener("mouseup",()=>{document.activeElement===document.body&&this.$.overlay.getAttribute("tabindex")==="0"&&this.$.overlay.focus()}),this.addEventListener("animationcancel",()=>{this._flushAnimation("opening"),this._flushAnimation("closing")})}connectedCallback(){super.connectedCallback(),this._boundIosResizeListener&&(this._detectIosNavbar(),window.addEventListener("resize",this._boundIosResizeListener)),this.opened&&this._attachOverlay()}disconnectedCallback(){super.disconnectedCallback(),this.__scheduledOpen&&(cancelAnimationFrame(this.__scheduledOpen),this.__scheduledOpen=null),this._boundIosResizeListener&&window.removeEventListener("resize",this._boundIosResizeListener)}requestContentUpdate(){this.renderer&&this.renderer.call(this.owner,this._rendererRoot,this.owner,this.model)}close(e){let i=new CustomEvent("vaadin-overlay-close",{bubbles:!0,cancelable:!0,detail:{overlay:this,sourceEvent:e}});this.dispatchEvent(i),document.body.dispatchEvent(i),i.defaultPrevented||(this.opened=!1)}setBounds(e,i=!0){let r=this.$.overlay,n={...e};i&&r.style.position!=="absolute"&&(r.style.position="absolute"),Object.keys(n).forEach(o=>{n[o]!==null&&!isNaN(n[o])&&(n[o]=`${n[o]}px`)}),Object.assign(r.style,n)}_detectIosNavbar(){if(!this.opened)return;let e=window.innerHeight,r=window.innerWidth>e,n=document.documentElement.clientHeight;r&&n>e?this.style.setProperty("--vaadin-overlay-viewport-bottom",`${n-e}px`):this.style.setProperty("--vaadin-overlay-viewport-bottom","0px")}_shouldAddGlobalListeners(){return!this.modeless}_addGlobalListeners(){this.__hasGlobalListeners||(this.__hasGlobalListeners=!0,document.addEventListener("mousedown",this._boundMouseDownListener),document.addEventListener("mouseup",this._boundMouseUpListener),document.documentElement.addEventListener("click",this._boundOutsideClickListener,!0))}_removeGlobalListeners(){this.__hasGlobalListeners&&(this.__hasGlobalListeners=!1,document.removeEventListener("mousedown",this._boundMouseDownListener),document.removeEventListener("mouseup",this._boundMouseUpListener),document.documentElement.removeEventListener("click",this._boundOutsideClickListener,!0))}_rendererOrDataChanged(e,i,r,n){let o=this._oldOwner!==i||this._oldModel!==r;this._oldModel=r,this._oldOwner=i;let a=this._oldRenderer!==e,l=this._oldRenderer!==void 0;this._oldRenderer=e;let c=this._oldOpened!==n;this._oldOpened=n,a&&l&&(this._rendererRoot.innerHTML="",delete this._rendererRoot._$litPart$),n&&e&&(a||c||o)&&this.requestContentUpdate()}_modelessChanged(e){this.opened&&(this._shouldAddGlobalListeners()?this._addGlobalListeners():this._removeGlobalListeners()),e?this._exitModalState():this.opened&&this._enterModalState(),T(this,"modeless",e)}_withBackdropChanged(e){T(this,"with-backdrop",e)}_openedChanged(e,i){if(e){if(!this.isConnected){this.opened=!1;return}this._saveFocus(),this._animatedOpening(),this.__scheduledOpen=requestAnimationFrame(()=>{setTimeout(()=>{this._trapFocus();let r=new CustomEvent("vaadin-overlay-open",{detail:{overlay:this},bubbles:!0});this.dispatchEvent(r),document.body.dispatchEvent(r)})}),document.addEventListener("keydown",this._boundKeydownListener),this._shouldAddGlobalListeners()&&this._addGlobalListeners()}else i&&(this.__scheduledOpen&&(cancelAnimationFrame(this.__scheduledOpen),this.__scheduledOpen=null),this._resetFocus(),this._animatedClosing(),document.removeEventListener("keydown",this._boundKeydownListener),this._shouldAddGlobalListeners()&&this._removeGlobalListeners())}_hiddenChanged(e){e&&this.hasAttribute("closing")&&this._flushAnimation("closing")}_shouldAnimate(){let e=getComputedStyle(this),i=e.getPropertyValue("animation-name");return!(e.getPropertyValue("display")==="none")&&i&&i!=="none"}_enqueueAnimation(e,i){let r=`__${e}Handler`,n=o=>{o&&o.target!==this||(i(),this.removeEventListener("animationend",n),delete this[r])};this[r]=n,this.addEventListener("animationend",n)}_flushAnimation(e){let i=`__${e}Handler`;typeof this[i]=="function"&&this[i]()}_animatedOpening(){this._isAttached&&this.hasAttribute("closing")&&this._flushAnimation("closing"),this._attachOverlay(),this._appendAttachedInstance(),this.bringToFront(),this.modeless||this._enterModalState(),T(this,"opening",!0),this._shouldAnimate()?this._enqueueAnimation("opening",()=>{this._finishOpening()}):this._finishOpening()}_attachOverlay(){this.matches(":popover-open")||this.showPopover()}_finishOpening(){T(this,"opening",!1)}_finishClosing(){this._detachOverlay(),this._removeAttachedInstance(),this.toggleAttribute("suppressed",!1),T(this,"closing",!1),this.dispatchEvent(new CustomEvent("vaadin-overlay-closed"))}_animatedClosing(){this.hasAttribute("opening")&&this._flushAnimation("opening"),this._isAttached&&(this._exitModalState(),T(this,"closing",!0),this.dispatchEvent(new CustomEvent("vaadin-overlay-closing")),this._shouldAnimate()?this._enqueueAnimation("closing",()=>{this._finishClosing()}):this._finishClosing())}_detachOverlay(){this.hidePopover()}_mouseDownListener(e){this._mouseDownInside=e.composedPath().indexOf(this.$.overlay)>=0}_mouseUpListener(e){this._mouseUpInside=e.composedPath().indexOf(this.$.overlay)>=0}_shouldCloseOnOutsideClick(e){return this._last}_outsideClickListener(e){if(e.composedPath().includes(this.$.overlay)||this._mouseDownInside||this._mouseUpInside){this._mouseDownInside=!1,this._mouseUpInside=!1;return}if(!this._shouldCloseOnOutsideClick(e))return;let i=new CustomEvent("vaadin-overlay-outside-click",{cancelable:!0,detail:{sourceEvent:e}});this.dispatchEvent(i),this.opened&&!i.defaultPrevented&&(this.close(e),!this.opened&&!this.modeless&&e.preventDefault())}_keydownListener(e){if(!(!this._last||e.defaultPrevented)&&!(!this._shouldAddGlobalListeners()&&!e.composedPath().includes(this._focusTrapRoot))&&e.key==="Escape"){let i=new CustomEvent("vaadin-overlay-escape-press",{cancelable:!0,detail:{sourceEvent:e}});this.dispatchEvent(i),this.opened&&!i.defaultPrevented&&this.close(e)}}};var Me=m`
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
`;var Ys=m`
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
`,hh=m`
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
`;var ao=m`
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
`,Xs=[Me,Ys,ao];var pi=class extends ut(I(C(x(k(_))))){static get is(){return"vaadin-confirm-dialog-overlay"}static get styles(){return Xs}static get properties(){return{cancelButtonVisible:{type:Boolean,value:!1},rejectButtonVisible:{type:Boolean,value:!1}}}render(){return d`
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
    `}ready(){super.ready(),this.setAttribute("has-header",""),this.setAttribute("has-footer","")}get _contentRoot(){return this.owner}get _focusTrapRoot(){return this.owner}};w(pi);var se=s=>s??h;var Zs=s=>class extends s{static get properties(){return{width:{type:String},height:{type:String}}}static get observers(){return["__sizeChanged(width, height)"]}__sizeChanged(e,i){requestAnimationFrame(()=>this.$.overlay.setBounds({width:e,height:i},!1))}};var Qs=s=>class extends Zs(s){static get properties(){return{accessibleDescriptionRef:{type:String},opened:{type:Boolean,reflectToAttribute:!0,value:!1,notify:!0,sync:!0},header:{type:String,value:""},message:{type:String,value:""},confirmText:{type:String,value:"Confirm"},confirmTheme:{type:String,value:"primary"},noCloseOnEsc:{type:Boolean,value:!1},rejectButtonVisible:{type:Boolean,reflectToAttribute:!0,value:!1},rejectText:{type:String,value:"Reject"},rejectTheme:{type:String,value:"error tertiary"},cancelButtonVisible:{type:Boolean,reflectToAttribute:!0,value:!1},cancelText:{type:String,value:"Cancel"},cancelTheme:{type:String,value:"tertiary"},_cancelButton:{type:Object},_confirmButton:{type:Object},_headerNode:{type:Object},_messageNodes:{type:Array,value:()=>[]},_rejectButton:{type:Object}}}static get observers(){return["__updateConfirmButton(_confirmButton, confirmText, confirmTheme)","__updateCancelButton(_cancelButton, cancelText, cancelTheme, cancelButtonVisible)","__updateHeaderNode(_headerNode, header)","__updateMessageNodes(_messageNodes, message)","__updateRejectButton(_rejectButton, rejectText, rejectTheme, rejectButtonVisible)","__accessibleDescriptionRefChanged(_messageNodes, accessibleDescriptionRef)"]}constructor(){super(),this.__cancel=this.__cancel.bind(this),this.__confirm=this.__confirm.bind(this),this.__reject=this.__reject.bind(this)}connectedCallback(){super.connectedCallback(),this.__restoreOpened&&(this.opened=!0)}disconnectedCallback(){super.disconnectedCallback(),setTimeout(()=>{this.isConnected||(this.__restoreOpened=this.opened,this.opened=!1)})}ready(){super.ready(),this.role="alertdialog",this.setAttribute("aria-modal","true"),this.setAttribute("tabindex","0"),this._headerController=new M(this,"header","h3",{initializer:e=>{this._headerNode=e}}),this.addController(this._headerController),this._messageController=new M(this,"","div",{multiple:!0,observe:!1,initializer:e=>{this._messageNodes=[...this._messageNodes,e]}}),this.addController(this._messageController),this._cancelController=new M(this,"cancel-button","vaadin-button",{initializer:e=>{this.__setupSlottedButton("cancel",e)}}),this.addController(this._cancelController),this._rejectController=new M(this,"reject-button","vaadin-button",{initializer:e=>{this.__setupSlottedButton("reject",e)}}),this.addController(this._rejectController),this._confirmController=new M(this,"confirm-button","vaadin-button",{initializer:e=>{this.__setupSlottedButton("confirm",e)}}),this.addController(this._confirmController),this._overlayElement=this.$.overlay}updated(e){super.updated(e),e.has("header")&&(this.ariaLabel=this.header||"confirmation")}__onDialogOpened(){this._confirmButton&&this._confirmButton.focus()}__onDialogClosed(){this.dispatchEvent(new CustomEvent("closed"))}__accessibleDescriptionRefChanged(e,i){if(e){if(i)this.removeAttribute("aria-description"),J(this,"aria-describedby",{newId:i,oldId:this.__oldAccessibleDescriptionRef,fromUser:!0});else{this.removeAttribute("aria-describedby");let r=e.map(n=>n.textContent.trim()).join(" ");this.setAttribute("aria-description",r)}this.__oldAccessibleDescriptionRef=i}}__setupSlottedButton(e,i){let r=`_${e}Button`,n=`__${e}`;this[r]&&this[r]!==i&&this[r].remove(),i.addEventListener("click",this[n]),this[r]=i}__updateCancelButton(e,i,r,n){e&&(e===this._cancelController.defaultNode&&(e.textContent=i,e.setAttribute("theme",r)),e.toggleAttribute("hidden",!n))}__updateConfirmButton(e,i,r){e&&e===this._confirmController.defaultNode&&(e.textContent=i,e.setAttribute("theme",r))}__updateHeaderNode(e,i){e&&e===this._headerController.defaultNode&&(e.textContent=i)}__updateMessageNodes(e,i){if(e?.length>0){let r=e.find(n=>n===this._messageController.defaultNode);r&&(r.textContent=i)}}__updateRejectButton(e,i,r,n){e&&(e===this._rejectController.defaultNode&&(e.textContent=i,e.setAttribute("theme",r)),e.toggleAttribute("hidden",!n))}_onOverlayEscapePress(e){this.noCloseOnEsc?e.preventDefault():this.__cancel()}_onOverlayOutsideClick(e){e.preventDefault()}__confirm(){this.dispatchEvent(new CustomEvent("confirm")),this.opened=!1}__cancel(){this.dispatchEvent(new CustomEvent("cancel")),this.opened=!1}__reject(){this.dispatchEvent(new CustomEvent("reject")),this.opened=!1}};var fi=class extends Qs(S(Ye(x(_)))){static get is(){return"vaadin-confirm-dialog"}static get styles(){return m`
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
    `}render(){return d`
      <vaadin-confirm-dialog-overlay
        id="overlay"
        .owner="${this}"
        .opened="${this.opened}"
        theme="${se(this._theme)}"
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
    `}_onOpenedChanged(t){this.opened=t.detail.value}};w(fi);var er=(s="vaadin-details-summary")=>m`
  :host {
    align-items: center;
    background: var(--${v(s)}-background, transparent);
    background-origin: border-box;
    border: var(--${v(s)}-border-width, 0) solid
      var(--${v(s)}-border-color, var(--vaadin-border-color-secondary));
    border-radius: var(--${v(s)}-border-radius, var(--vaadin-radius-m));
    box-sizing: border-box;
    color: var(--${v(s)}-text-color, var(--vaadin-text-color));
    cursor: var(--vaadin-clickable-cursor);
    display: flex;
    font-size: var(--${v(s)}-font-size, inherit);
    font-weight: var(--${v(s)}-font-weight, 500);
    gap: var(--${v(s)}-gap, 0 var(--vaadin-gap-s));
    height: var(--${v(s)}-height, auto);
    outline: calc(var(--vaadin-focus-ring-width) * var(--_focus-ring, 0)) solid var(--vaadin-focus-ring-color);
    outline-offset: 1px;
    padding: var(
      --${v(s)}-padding,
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
`;var mi=class extends pe(I(C(x(k(_))))){static get is(){return"vaadin-details-summary"}static get styles(){return er()}static get lumoInjector(){return{...super.lumoInjector,includeBaseStyles:!0}}static get properties(){return{opened:{type:Boolean,reflectToAttribute:!0}}}render(){return d`
      <span part="toggle" aria-hidden="true"></span>
      <div part="content"><slot></slot></div>
    `}};w(mi);var pt=class extends O{static generateId(t){return super.generateId(t,"content")}constructor(t){super(t,"",null,{multiple:!0})}};var tr=s=>class extends s{static get properties(){return{opened:{type:Boolean,value:!1,reflectToAttribute:!0,notify:!0},_contentElements:{type:Array}}}static get observers(){return["_openedOrContentChanged(opened, _contentElements)"]}constructor(){super(),this._contentController=new pt(this),this._contentController.addEventListener("slot-content-changed",e=>{let i=e.target.nodes||[];this._contentElements=i.filter(r=>r.parentNode===this)})}ready(){super.ready(),this.addController(this._contentController),this.addEventListener("click",({target:e})=>{if(this.disabled||e.localName==="a")return;let i=this.focusElement;i&&(e===i||i.contains(e))&&(this.opened=!this.opened)})}_openedOrContentChanged(e,i){i&&i.forEach(r=>{r.setAttribute("aria-hidden",e?"false":"true")})}};var ft=class extends O{constructor(t,e){super(t,"summary",e)}initSingle(){super.initSingle(),this.node&&this.node===this.defaultNode&&this.__notifyChange(this.node)}setSummary(t){this.summary=t,this.getSlotChild()||this.restoreDefaultNode(),this.node===this.defaultNode&&this.updateDefaultNode(this.node)}restoreDefaultNode(){let{summary:t}=this;t&&t.trim()!==""&&this.attachDefaultNode()}updateDefaultNode(t){t&&(t.textContent=this.summary),super.updateDefaultNode(t)}};var ir=s=>class extends tr(K(G(s))){static get properties(){return{summary:{type:String,observer:"_summaryChanged"}}}static get observers(){return["__updateAriaControls(focusElement, _contentElements)","__updateAriaExpanded(focusElement, opened)"]}static get delegateProps(){return["disabled","opened","_theme"]}constructor(){super(),this._summaryController=new ft(this,"vaadin-details-summary"),this._summaryController.addEventListener("slot-content-changed",e=>{let{node:i}=e.target;this._setFocusElement(i),this.stateTarget=i,this._tooltipController.setTarget(i)}),this._tooltipController=new R(this),this._tooltipController.setPosition("bottom-start")}ready(){super.ready(),this.addController(this._summaryController),this.addController(this._tooltipController)}_delegateProperty(e,i){if(this.stateTarget){if(e==="_theme"){this._delegateAttribute("theme",i);return}super._delegateProperty(e,i)}}_setAriaDisabled(){}_summaryChanged(e){this._summaryController.setSummary(e)}__updateAriaControls(e,i){if(e&&i){let r=i[0];r?.id?e.setAttribute("aria-controls",r.id):e.removeAttribute("aria-controls")}}__updateAriaExpanded(e,i){e&&e.setAttribute("aria-expanded",i?"true":"false")}};var vi=class extends ir(S(C(x(k(_))))){static get is(){return"vaadin-details"}static get styles(){return m`
      :host {
        display: block;
      }

      :host([hidden]),
      :host(:not([opened])) [part='content'] {
        display: none !important;
      }
    `}static get lumoInjector(){return{...super.lumoInjector,includeBaseStyles:!0}}render(){return d`
      <slot name="summary"></slot>

      <div part="content">
        <slot></slot>
      </div>

      <slot name="tooltip"></slot>
    `}};w(vi);var sr=m`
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
`;var rr=s=>class extends s{static get properties(){return{value:{type:Number,observer:"_valueChanged"},min:{type:Number,value:0,observer:"_minChanged"},max:{type:Number,value:1,observer:"_maxChanged"},indeterminate:{type:Boolean,value:!1,reflectToAttribute:!0}}}static get observers(){return["_normalizedValueChanged(value, min, max)"]}ready(){super.ready(),this.setAttribute("role","progressbar")}_normalizedValueChanged(e,i,r){let n=this._normalizeValue(e,i,r);this.style.setProperty("--vaadin-progress-value",n)}_valueChanged(e){this.setAttribute("aria-valuenow",e)}_minChanged(e){this.setAttribute("aria-valuemin",e)}_maxChanged(e){this.setAttribute("aria-valuemax",e)}_normalizeValue(e,i,r){let n;return!e&&e!==0?n=0:i>=r?n=1:(n=(e-i)/(r-i),n=Math.min(Math.max(n,0),1)),n}};var gi=class extends rr(S(C(x(k(_))))){static get is(){return"vaadin-progress-bar"}static get styles(){return sr}render(){return d`
      <div part="bar">
        <div part="value"></div>
      </div>
    `}};w(gi);var nr=m`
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
`;var _i=class extends C(I(x(k(_)))){static get is(){return"vaadin-input-container"}static get styles(){return nr}static get properties(){return{disabled:{type:Boolean,reflectToAttribute:!0},readonly:{type:Boolean,reflectToAttribute:!0},invalid:{type:Boolean,reflectToAttribute:!0}}}render(){return d`
      <slot name="prefix"></slot>
      <slot></slot>
      <slot name="suffix"></slot>
    `}ready(){super.ready(),this.addEventListener("pointerdown",t=>{t.target===this&&t.preventDefault()}),this.addEventListener("click",t=>{t.target===this&&this.shadowRoot.querySelector("slot:not([name])").assignedNodes({flatten:!0}).forEach(e=>e.focus&&e.focus())})}};w(_i);var or=m`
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
`;var ar=s=>class extends ce(ue(s)){static get properties(){return{_hasVaadinItemMixin:{value:!0},selected:{type:Boolean,value:!1,reflectToAttribute:!0,observer:"_selectedChanged",sync:!0},_value:String}}get _activeKeys(){return["Enter"," "]}get value(){return this._value??this.textContent.trim()}set value(e){this._value=e}ready(){super.ready();let e=this.getAttribute("value");e!==null&&(this.value=e),this.__shouldAllowFocusWhenDisabled()&&this.style.setProperty("--_vaadin-item-disabled-pointer-events","auto")}focus(e){this.disabled&&!this.__shouldAllowFocusWhenDisabled()||super.focus(e)}_shouldSetActive(e){return!this.disabled&&!(e.type==="keydown"&&e.defaultPrevented)}_selectedChanged(e){this.setAttribute("aria-selected",e)}_disabledChanged(e){super._disabledChanged(e),e&&(this.selected=!1,this.__shouldAllowFocusWhenDisabled()||this.blur())}_onKeyDown(e){super._onKeyDown(e),this._activeKeys.includes(e.key)&&!e.defaultPrevented&&(e.preventDefault(),this.click())}__shouldAllowFocusWhenDisabled(){return!1}};var bi=class extends ar(C(I(x(k(_))))){static get is(){return"vaadin-select-item"}static get styles(){return or}static get properties(){return{role:{type:String,value:"option",reflectToAttribute:!0}}}render(){return d`
      <span part="checkmark" aria-hidden="true"></span>
      <div part="content">
        <slot></slot>
      </div>
    `}};w(bi);function lr(s,t){let{scrollLeft:e}=s;return t!=="rtl"?e:s.scrollWidth-s.clientWidth+e}function dr(s,t,e){t!=="rtl"?s.scrollLeft=e:s.scrollLeft=s.clientWidth-s.scrollWidth+e}var cr=s=>class extends P(s){get focused(){return(this._getItems()||[]).find(he)}get _vertical(){return!0}get _tabNavigation(){return!1}focus(e){let i=this._getFocusableIndex();i>=0&&this._focus(i,e)}_getFocusableIndex(){let e=this._getItems();return Array.isArray(e)?this._getAvailableIndex(e,0,null,i=>!ie(i)):-1}_getItems(){return Array.from(this.children)}_onKeyDown(e){if(super._onKeyDown(e),e.metaKey||e.ctrlKey)return;let{key:i,shiftKey:r}=e,n=this._getItems()||[],o=n.indexOf(this.focused),a,l,f=!this._vertical&&this.getAttribute("dir")==="rtl"?-1:1;this.__isPrevKeyPressed(i,r)?(l=-f,a=o-f):this.__isNextKeyPressed(i,r)?(l=f,a=o+f):i==="Home"?(l=1,a=0):i==="End"&&(l=-1,a=n.length-1),a=this._getAvailableIndex(n,a,l,u=>!ie(u)),!(this._tabNavigation&&i==="Tab"&&(a>o&&e.shiftKey||a<o&&!e.shiftKey||a===o))&&a>=0&&(e.preventDefault(),this._focus(a,{focusVisible:!0,preventScroll:!0},!0))}__isPrevKeyPressed(e,i){return this._vertical?e==="ArrowUp":e==="ArrowLeft"||this._tabNavigation&&e==="Tab"&&i}__isNextKeyPressed(e,i){return this._vertical?e==="ArrowDown":e==="ArrowRight"||this._tabNavigation&&e==="Tab"&&!i}_focus(e,i,r=!1){let n=this._getItems();this._focusItem(n[e],i,r)}_focusItem(e,i){e&&e.focus(i)}_getAvailableIndex(e,i,r,n){let o=e.length,a=i;for(let l=0;typeof a=="number"&&l<o;l+=1,a+=r||1){a<0?a=o-1:a>=o&&(a=0);let c=e[a];if(this._isItemFocusable(c)&&this.__isMatchingItem(c,n))return a}return-1}__isMatchingItem(e,i){return typeof i=="function"?i(e):!0}_isItemFocusable(e){return!e.hasAttribute("disabled")}};var hr=s=>class extends cr(s){static get properties(){return{disabled:{type:Boolean,value:!1,reflectToAttribute:!0},selected:{type:Number,reflectToAttribute:!0,notify:!0,sync:!0},orientation:{type:String,reflectToAttribute:!0,value:""},items:{type:Array,readOnly:!0,notify:!0},_searchBuf:{type:String,value:""}}}static get observers(){return["_enhanceItems(items, orientation, selected, disabled)"]}get _isRTL(){return!this._vertical&&this.getAttribute("dir")==="rtl"}get _scrollerElement(){return console.warn(`Please implement the '_scrollerElement' property in <${this.localName}>`),this}get _vertical(){return this.orientation!=="horizontal"}focus(e){this._observer&&this._observer.flush();let i=Array.isArray(this.items)?this.items:[],r=this._getAvailableIndex(i,0,null,n=>n.tabIndex===0&&!ie(n));r>=0?this._focus(r,e):super.focus(e)}ready(){super.ready(),this.addEventListener("click",i=>this._onClick(i));let e=this.shadowRoot.querySelector("slot:not([name])");this._observer=new V(e,()=>{this._setItems(this._filterItems([...this.children]))})}_getItems(){return this.items}_enhanceItems(e,i,r,n){if(!n&&e){this.setAttribute("aria-orientation",i||"vertical"),e.forEach(a=>{i?a.setAttribute("orientation",i):a.removeAttribute("orientation")}),this._setFocusable(r<0||!r?0:r);let o=e[r];e.forEach(a=>{a.selected=a===o}),o&&!o.disabled&&this._scrollToItem(r)}}_filterItems(e){return e.filter(i=>i._hasVaadinItemMixin)}_onClick(e){if(e.metaKey||e.shiftKey||e.ctrlKey||e.defaultPrevented)return;let i=this._filterItems(e.composedPath())[0],r;i&&!i.disabled&&(r=this.items.indexOf(i))>=0&&(this.selected=r)}_searchKey(e,i){this._searchReset=L.debounce(this._searchReset,Ue.after(500),()=>{this._searchBuf=""}),this._searchBuf+=i.toLowerCase(),this.items.some(n=>this.__isMatchingKey(n))||(this._searchBuf=i.toLowerCase());let r=this._searchBuf.length===1?e+1:e;return this._getAvailableIndex(this.items,r,1,n=>this.__isMatchingKey(n)&&getComputedStyle(n).display!=="none")}__isMatchingKey(e){return e.textContent.replace(/[^\p{L}\p{Nd}]/gu,"").toLowerCase().startsWith(this._searchBuf)}_onKeyDown(e){if(e.metaKey||e.ctrlKey)return;let i=e.key,r=this.items.indexOf(this.focused);if(/[\p{L}\p{Nd}]/u.test(i)&&i.length===1){let n=this._searchKey(r,i);n>=0&&this._focus(n);return}super._onKeyDown(e)}_setFocusable(e){e=this._getAvailableIndex(this.items,e,1);let i=this.items[e];this.items.forEach(r=>{r.tabIndex=r===i?0:-1})}_focus(e,i){this.items.forEach((r,n)=>{r.focused=n===e}),this._setFocusable(e),this._scrollToItem(e),super._focus(e,i??{preventScroll:!0})}_scrollToItem(e){let i=this._getItems()[e];i&&i.scrollIntoView({block:"nearest",inline:"nearest"})}_scroll(e){if(this._vertical)this._scrollerElement.scrollTop+=e;else{let i=this.getAttribute("dir")||"ltr",r=lr(this._scrollerElement,i)+e;dr(this._scrollerElement,i,r)}}_isItemFocusable(e){return e.disabled&&e.__shouldAllowFocusWhenDisabled?e.__shouldAllowFocusWhenDisabled():super._isItemFocusable(e)}};var ur=m`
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
`;var yi=class extends hr(C(I(x(k(_))))){static get is(){return"vaadin-select-list-box"}static get styles(){return ur}static get properties(){return{orientation:{readOnly:!0}}}get _scrollerElement(){return this.shadowRoot.querySelector('[part="items"]')}render(){return d`
      <div part="items">
        <slot></slot>
      </div>
    `}ready(){super.ready(),this.setAttribute("role","listbox")}};w(yi);var pr=m`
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
`;var wi={start:"top",end:"bottom"},xi={start:"left",end:"right"},fr=new ResizeObserver(s=>{setTimeout(()=>{s.forEach(t=>{t.target.__overlay&&t.target.__overlay._updatePosition()})})}),mr=s=>class extends s{static get properties(){return{positionTarget:{type:Object,value:null,sync:!0},horizontalAlign:{type:String,value:"start",sync:!0},verticalAlign:{type:String,value:"top",sync:!0},noHorizontalOverlap:{type:Boolean,value:!1,sync:!0},noVerticalOverlap:{type:Boolean,value:!1,sync:!0},requiredVerticalSpace:{type:Number,value:0,sync:!0}}}constructor(){super(),this._hasOverlayPositionMixin=!0,this.__onScroll=this.__onScroll.bind(this),this._updatePosition=this._updatePosition.bind(this)}connectedCallback(){super.connectedCallback(),this.opened&&this.__addUpdatePositionEventListeners()}disconnectedCallback(){super.disconnectedCallback(),this.__removeUpdatePositionEventListeners()}updated(e){if(super.updated(e),e.has("positionTarget")){let r=e.get("positionTarget");this.__oldContentWidth=void 0,this.__oldContentHeight=void 0,(!this.positionTarget&&r||this.positionTarget&&!r&&this.__margins)&&this.__resetPosition()}(e.has("opened")||e.has("positionTarget"))&&this.__updatePositionSettings(this.opened,this.positionTarget),["horizontalAlign","verticalAlign","noHorizontalOverlap","noVerticalOverlap","requiredVerticalSpace"].some(r=>e.has(r))&&this._updatePosition()}__addUpdatePositionEventListeners(){window.visualViewport.addEventListener("resize",this._updatePosition),window.visualViewport.addEventListener("scroll",this.__onScroll,!0),this.__positionTargetAncestorRootNodes=Xi(this.positionTarget),this.__positionTargetAncestorRootNodes.forEach(e=>{e.addEventListener("scroll",this.__onScroll,!0)}),this.positionTarget&&(this.__observePositionTargetMove=Js(this.positionTarget,()=>{this._updatePosition()}))}__removeUpdatePositionEventListeners(){window.visualViewport.removeEventListener("resize",this._updatePosition),window.visualViewport.removeEventListener("scroll",this.__onScroll,!0),this.__positionTargetAncestorRootNodes&&(this.__positionTargetAncestorRootNodes.forEach(e=>{e.removeEventListener("scroll",this.__onScroll,!0)}),this.__positionTargetAncestorRootNodes=null),this.__observePositionTargetMove&&(this.__observePositionTargetMove(),this.__observePositionTargetMove=null)}__updatePositionSettings(e,i){if(this.__removeUpdatePositionEventListeners(),i&&(i.__overlay=null,fr.unobserve(i),e&&(this.__addUpdatePositionEventListeners(),i.__overlay=this,fr.observe(i))),e){let r=getComputedStyle(this);this.__margins||(this.__margins={},["top","bottom","left","right"].forEach(n=>{this.__margins[n]=parseInt(r[n],10)})),this._updatePosition(),requestAnimationFrame(()=>this._updatePosition())}}__onScroll(e){e.target instanceof Node&&this._deepContains(e.target)||this._updatePosition()}__resetPosition(){this.__margins=null,Object.assign(this.style,{justifyContent:"",alignItems:"",top:"",bottom:"",left:"",right:""}),T(this,"bottom-aligned",!1),T(this,"top-aligned",!1),T(this,"end-aligned",!1),T(this,"start-aligned",!1)}_updatePosition(){if(!this.positionTarget||!this.opened||!this.__margins)return;let e=this.positionTarget.getBoundingClientRect();if(e.width===0&&e.height===0&&this.opened){this.opened=!1;return}let i=this.__shouldAlignStartVertically(e);this.style.justifyContent=i?"flex-start":"flex-end";let r=this.__isRTL,n=this.__shouldAlignStartHorizontally(e,r),o=!r&&n||r&&!n;this.style.alignItems=o?"flex-start":"flex-end";let a=this.getBoundingClientRect(),l=this.__calculatePositionInOneDimension(e,a,this.noVerticalOverlap,wi,this,i),c=this.__calculatePositionInOneDimension(e,a,this.noHorizontalOverlap,xi,this,n);Object.assign(this.style,l,c),T(this,"bottom-aligned",!i),T(this,"top-aligned",i),T(this,"end-aligned",!o),T(this,"start-aligned",o)}__shouldAlignStartHorizontally(e,i){let r=Math.max(this.__oldContentWidth||0,this.$.overlay.offsetWidth);this.__oldContentWidth=this.$.overlay.offsetWidth;let n=Math.min(window.innerWidth,document.documentElement.clientWidth),o=!i&&this.horizontalAlign==="start"||i&&this.horizontalAlign==="end";return this.__shouldAlignStart(e,r,n,this.__margins,o,this.noHorizontalOverlap,xi)}__shouldAlignStartVertically(e){let i=this.requiredVerticalSpace||Math.max(this.__oldContentHeight||0,this.$.overlay.offsetHeight);this.__oldContentHeight=this.$.overlay.offsetHeight;let r=Math.min(window.innerHeight,document.documentElement.clientHeight),n=this.verticalAlign==="top";return this.__shouldAlignStart(e,i,r,this.__margins,n,this.noVerticalOverlap,wi)}__shouldAlignStart(e,i,r,n,o,a,l){let c=r-e[a?l.end:l.start]-n[l.end],f=e[a?l.start:l.end]-n[l.start],u=o?c:f,b=u>(o?f:c)||u>i;return o===b}__adjustBottomProperty(e,i,r){let n;if(e===i.end){if(i.end===wi.end){let o=Math.min(window.innerHeight,document.documentElement.clientHeight);if(r>o&&this.__oldViewportHeight){let a=this.__oldViewportHeight-o;n=r-a}this.__oldViewportHeight=o}if(i.end===xi.end){let o=Math.min(window.innerWidth,document.documentElement.clientWidth);if(r>o&&this.__oldViewportWidth){let a=this.__oldViewportWidth-o;n=r-a}this.__oldViewportWidth=o}}return n}__calculatePositionInOneDimension(e,i,r,n,o,a){let l=a?n.start:n.end,c=a?n.end:n.start,f=parseFloat(o.style[l]||getComputedStyle(o)[l]),u=this.__adjustBottomProperty(l,n,f),g=i[a?n.start:n.end]-e[r===a?n.end:n.start],b=u?`${u}px`:`${f+g*(a?-1:1)}px`;return{[l]:b,[c]:""}}};var vr=s=>class extends mr(ut(I(s))){static get observers(){return["_updateOverlayWidth(opened, positionTarget)"]}ready(){super.ready(),this.restoreFocusOnClose=!0}get _contentRoot(){return this._rendererRoot}get _rendererRoot(){if(!this.__savedRoot){let e=document.createElement("div");e.setAttribute("slot","overlay"),this.owner.appendChild(e),this.__savedRoot=e}return this.__savedRoot}_shouldCloseOnOutsideClick(e){return!0}_mouseDownListener(e){super._mouseDownListener(e),e.preventDefault()}_getMenuElement(){return Array.from(this._rendererRoot.children).find(e=>e.localName!=="style")}_updateOverlayWidth(e,i){e&&i&&this.style.setProperty("--_vaadin-select-overlay-default-width",`${i.offsetWidth}px`)}requestContentUpdate(){if(super.requestContentUpdate(),this.owner){let e=this._getMenuElement();this.owner._assignMenuElement(e)}}};var ki=class extends vr(C(x(k(_)))){static get is(){return"vaadin-select-overlay"}static get styles(){return[Me,pr]}render(){return d`
      <div id="backdrop" part="backdrop" ?hidden="${!this.withBackdrop}"></div>
      <div part="overlay" id="overlay">
        <div part="content" id="content">
          <slot></slot>
        </div>
      </div>
    `}updated(t){super.updated(t),t.has("renderer")&&this.requestContentUpdate()}};w(ki);var gr=m`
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
`;var Ci=class extends pe(C(x(k(_)))){static get is(){return"vaadin-select-value-button"}static get styles(){return gr}render(){return d`
      <div class="vaadin-button-container">
        <span part="label">
          <slot></slot>
        </span>
      </div>
    `}};w(Ci);var _r=m`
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
`;var mt=[et,_r];var br=m`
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
`;var vt=class{constructor(t,e){this.query=t,this.callback=e,this._boundQueryHandler=this._queryHandler.bind(this)}hostConnected(){this._removeListener(),this._mediaQuery=window.matchMedia(this.query),this._addListener(),this._queryHandler(this._mediaQuery)}hostDisconnected(){this._removeListener()}_addListener(){this._mediaQuery&&this._mediaQuery.addListener(this._boundQueryHandler)}_removeListener(){this._mediaQuery&&this._mediaQuery.removeListener(this._boundQueryHandler),this._mediaQuery=null}_queryHandler(t){typeof this.callback=="function"&&this.callback(t.matches)}};var gt=class extends M{constructor(t){super(t,"value","vaadin-select-value-button",{initializer:(e,i)=>{i._setFocusElement(e),i.ariaTarget=e,i.stateTarget=e,e.setAttribute("aria-haspopup","listbox")}})}};var yr=s=>class extends K(G(P(ve(s)))){static get properties(){return{items:{type:Array,observer:"__itemsChanged"},opened:{type:Boolean,value:!1,notify:!0,observer:"_openedChanged",reflectToAttribute:!0,sync:!0},renderer:{type:Object},value:{type:String,value:"",notify:!0,observer:"_valueChanged",sync:!0},name:{type:String},placeholder:{type:String},readonly:{type:Boolean,value:!1,reflectToAttribute:!0},noVerticalOverlap:{type:Boolean,value:!1},_phone:Boolean,_phoneMediaQuery:{value:"(max-width: 450px), (max-height: 450px)"},_inputContainer:Object,_items:Object}}static get delegateAttrs(){return[...super.delegateAttrs,"invalid"]}static get observers(){return["_updateAriaExpanded(opened, focusElement)","_updateSelectedItem(value, _items, placeholder, focusElement)"]}constructor(){super(),this._itemId=`value-${this.localName}-${Xe()}`,this._srLabelController=new me(this),this._srLabelController.slotName="sr-label"}disconnectedCallback(){super.disconnectedCallback(),this.opened=!1}ready(){super.ready(),this._inputContainer=this.shadowRoot.querySelector('[part~="input-field"]'),this._overlayElement=this.$.overlay,this._valueButtonController=new gt(this),this.addController(this._valueButtonController),this.addController(this._srLabelController),this.addController(new vt(this._phoneMediaQuery,e=>{this._phone=e})),this._tooltipController=new R(this),this._tooltipController.setPosition("top"),this._tooltipController.setAriaTarget(this.focusElement),this.addController(this._tooltipController)}updated(e){super.updated(e),e.has("_phone")&&this.toggleAttribute("phone",this._phone)}requestContentUpdate(){this._overlayElement&&this._overlayElement.requestContentUpdate()}_requiredChanged(e){super._requiredChanged(e),e===!1&&this._requestValidation()}__itemsChanged(e,i){(e||i)&&this.requestContentUpdate()}_assignMenuElement(e){e&&e!==this.__lastMenuElement&&(this._menuElement=e,this.__initMenuItems(e),e.addEventListener("items-changed",()=>{this.__initMenuItems(e)}),e.addEventListener("selected-changed",()=>this.__updateValueButton()),e.addEventListener("keydown",i=>this._onKeyDownInside(i),!0),e.addEventListener("click",i=>{let r=i.composedPath().find(n=>n._hasVaadinItemMixin);this.__dispatchChangePending=r?.value!==void 0&&r.value!==this.value,this.opened=!1},!0),this.__lastMenuElement=e),this._menuElement&&this._menuElement.items&&this._updateSelectedItem(this.value,this._menuElement.items)}__initMenuItems(e){e.items&&(this._items=e.items)}_valueChanged(e,i){this.toggleAttribute("has-value",!!e),i!==void 0&&!this.__dispatchChangePending&&this._requestValidation()}_onClick(e){this.disabled||(e.preventDefault(),this.opened=!this.readonly)}_onEscape(e){this.opened&&(e.stopPropagation(),this.opened=!1)}_onToggleMouseDown(e){e.preventDefault(),this.opened||this.focusElement.focus()}_onKeyDown(e){if(super._onKeyDown(e),!(e.altKey||e.shiftKey||e.ctrlKey||e.metaKey)&&e.target===this.focusElement&&!this.readonly&&!this.disabled&&!this.opened){if(/^(Enter|SpaceBar|\s|ArrowDown|Down|ArrowUp|Up)$/u.test(e.key))e.preventDefault(),this.opened=!0;else if(/[\p{L}\p{Nd}]/u.test(e.key)&&e.key.length===1){let r=this._menuElement.selected??-1,n=this._menuElement._searchKey(r,e.key);n>=0&&(this.__dispatchChangePending=!0,this._updateAriaLive(!0),this._menuElement.selected=n)}}}_onKeyDownInside(e){e.key==="Tab"&&(this.focusElement.setAttribute("tabindex","-1"),this._overlayElement.restoreFocusOnClose=!1,this.opened=!1,setTimeout(()=>{this.focusElement.setAttribute("tabindex","0"),this._overlayElement.restoreFocusOnClose=!0}))}_openedChanged(e,i){if(e){if(this.disabled||this.readonly){this.opened=!1;return}this._updateAriaLive(!1);let r=this.hasAttribute("focus-ring");this._openedWithFocusRing=r,r&&this.removeAttribute("focus-ring")}else i&&(this._openedWithFocusRing&&this.setAttribute("focus-ring",""),!this.__dispatchChangePending&&!this._keyboardActive&&this._requestValidation())}_updateAriaExpanded(e,i){i&&i.setAttribute("aria-expanded",e?"true":"false")}_updateAriaLive(e){this.focusElement&&(e?this.focusElement.setAttribute("aria-live","polite"):this.focusElement.removeAttribute("aria-live"))}__attachSelectedItem(e){let i,r=e.getAttribute("label");r?i=this.__createItemElement({label:r}):i=e.cloneNode(!0),i._sourceItem=e,this.__appendValueItemElement(i,this.focusElement),i.selected=!0}__createItemElement(e){let i=document.createElement(e.component||"vaadin-select-item");return e.label&&(i.textContent=e.label),e.value&&(i.value=e.value),e.disabled&&(i.disabled=e.disabled),e.className&&(i.className=e.className),i}__appendValueItemElement(e,i){i.appendChild(e),e.removeAttribute("tabindex"),e.removeAttribute("aria-selected"),e.removeAttribute("role"),e.removeAttribute("focused"),e.removeAttribute("focus-ring"),e.removeAttribute("active"),e.setAttribute("id",this._itemId)}_accessibleNameChanged(e){this._srLabelController.setLabel(e),this._setCustomAriaLabelledBy(e?this._srLabelController.defaultId:null)}_accessibleNameRefChanged(e){this._setCustomAriaLabelledBy(e)}_setCustomAriaLabelledBy(e){let i=this._getLabelIdWithItemId(e);this._fieldAriaController.setLabelId(i,!0)}_getLabelIdWithItemId(e){let r=(this._items?this._items[this._menuElement.selected]:!1)||this.placeholder?this._itemId:"";return e?`${e} ${r}`.trim():null}__updateValueButton(){let e=this.focusElement;if(!e)return;e.innerHTML="";let i=this._items?this._items[this._menuElement.selected]:void 0;if(e.removeAttribute("placeholder"),this._hasContent(i))this.__attachSelectedItem(i);else if(this.placeholder){let n=this.__createItemElement({label:this.placeholder});this.__appendValueItemElement(n,e),e.setAttribute("placeholder","")}!this._valueChanging&&i&&(this._selectedChanging=!0,this.value=i.value||"",this.__dispatchChangePending&&this.__dispatchChange(),delete this._selectedChanging);let r=i||this.placeholder?{newId:this._itemId}:{oldId:this._itemId};J(e,"aria-labelledby",r),(this.accessibleName||this.accessibleNameRef)&&this._setCustomAriaLabelledBy(this.accessibleNameRef||this._srLabelController.defaultId)}_hasContent(e){if(!e)return!1;let i=!!(e.hasAttribute("label")?e.getAttribute("label"):e.textContent.trim()),r=e.childElementCount>0;return i||r}_updateSelectedItem(e,i,r){if(i){let n=e==null?e:e.toString();this._menuElement.selected=i.reduce((o,a,l)=>o===void 0&&a.value===n?l:o,void 0),this._selectedChanging||(this._valueChanging=!0,this.__updateValueButton(),delete this._valueChanging)}else r&&this.__updateValueButton()}_shouldRemoveFocus(e){return!this.contains(e.relatedTarget)}_setFocused(e){super._setFocused(e),!e&&document.hasFocus()&&this._requestValidation()}checkValidity(){return!this.required||this.readonly||!!this.value}__defaultRenderer(e,i){if(!this.items||this.items.length===0){e.textContent="";return}let r=e.firstElementChild;r||(r=document.createElement("vaadin-select-list-box"),e.appendChild(r)),r.textContent="",this.items.forEach(n=>{r.appendChild(this.__createItemElement(n))})}__dispatchChange(){this._requestValidation(),this.dispatchEvent(new CustomEvent("change",{bubbles:!0})),this.__dispatchChangePending=!1}};var Ai=class extends yr(S(C(x(k(_))))){static get is(){return"vaadin-select"}static get styles(){return[mt,Ve,br]}render(){return d`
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
          theme="${se(this._theme)}"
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
        theme="${se(this._theme)}"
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
    `}_onOpenedChanged(t){this.opened=t.detail.value}_onOverlayOpen(){this._menuElement&&this._menuElement.focus({focusVisible:W()})}};w(Ai);var wr=s=>class extends fe(P(s)){static get properties(){return{clearButtonVisible:{type:Boolean,reflectToAttribute:!0,value:!1}}}get clearElement(){return console.warn(`Please implement the 'clearElement' property in <${this.localName}>`),null}ready(){super.ready(),this.clearElement&&(this.clearElement.addEventListener("mousedown",e=>this._onClearButtonMouseDown(e)),this.clearElement.addEventListener("click",e=>this._onClearButtonClick(e)))}_onClearButtonClick(e){e.preventDefault(),this._onClearAction()}_onClearButtonMouseDown(e){this._shouldKeepFocusOnClearMousedown()&&e.preventDefault(),Us||this.inputElement.focus()}_onEscape(e){super._onEscape(e),this.clearButtonVisible&&this.value&&!this.readonly&&(e.stopPropagation(),this._onClearAction())}_onClearAction(){this._inputElementValue="",this.inputElement.dispatchEvent(new Event("input",{bubbles:!0,composed:!0})),this.inputElement.dispatchEvent(new Event("change",{bubbles:!0}))}_shouldKeepFocusOnClearMousedown(){return he(this.inputElement)}};var lo=s=>class extends G(ot(fe(s))){static get constraints(){return["required"]}static get delegateAttrs(){return[...super.delegateAttrs,"required"]}ready(){super.ready(),this._createConstraintsObserver()}checkValidity(){return this.inputElement&&this._hasValidConstraints(this.constructor.constraints.map(e=>this[e]))?this.inputElement.checkValidity():!this.invalid}_hasValidConstraints(e){return e.some(i=>this.__isValidConstraint(i))}_createConstraintsObserver(){this._createMethodObserver(`_constraintsChanged(stateTarget, ${this.constructor.constraints.join(", ")})`)}_constraintsChanged(e,...i){if(!e)return;let r=this._hasValidConstraints(i),n=this.__previousHasConstraints&&!r;(this._hasValue||this.invalid)&&r?this._requestValidation():n&&!this.manualValidation&&this._setInvalid(!1),this.__previousHasConstraints=r}_onChange(e){e.stopPropagation(),this._requestValidation(),this.dispatchEvent(new CustomEvent("change",{detail:{sourceEvent:e},bubbles:e.bubbles,cancelable:e.cancelable}))}__isValidConstraint(e){return!!e||e===0}},xr=E(lo);var kr=s=>class extends tt(K(xr(ve(wr(P(s)))))){static get properties(){return{allowedCharPattern:{type:String,observer:"_allowedCharPatternChanged"},autoselect:{type:Boolean,value:!1},name:{type:String,reflectToAttribute:!0},placeholder:{type:String,reflectToAttribute:!0},readonly:{type:Boolean,value:!1,reflectToAttribute:!0},title:{type:String,reflectToAttribute:!0}}}static get delegateAttrs(){return[...super.delegateAttrs,"name","type","placeholder","readonly","invalid","title"]}constructor(){super(),this._boundOnPaste=this._onPaste.bind(this),this._boundOnDrop=this._onDrop.bind(this),this._boundOnBeforeInput=this._onBeforeInput.bind(this)}get slotStyles(){let e=this.localName;return[`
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
        `]}_onFocus(e){super._onFocus(e),this.autoselect&&this.inputElement&&this.inputElement.select()}_addInputListeners(e){super._addInputListeners(e),e.addEventListener("paste",this._boundOnPaste),e.addEventListener("drop",this._boundOnDrop),e.addEventListener("beforeinput",this._boundOnBeforeInput)}_removeInputListeners(e){super._removeInputListeners(e),e.removeEventListener("paste",this._boundOnPaste),e.removeEventListener("drop",this._boundOnDrop),e.removeEventListener("beforeinput",this._boundOnBeforeInput)}_onKeyDown(e){super._onKeyDown(e),this.allowedCharPattern&&!this.__shouldAcceptKey(e)&&e.target===this.inputElement&&(e.preventDefault(),this._markInputPrevented())}_markInputPrevented(){this.setAttribute("input-prevented",""),this._preventInputDebouncer=L.debounce(this._preventInputDebouncer,Ue.after(200),()=>{this.removeAttribute("input-prevented")})}__shouldAcceptKey(e){return e.metaKey||e.ctrlKey||!e.key||e.key.length!==1||this.__allowedCharRegExp.test(e.key)}_onPaste(e){if(this.allowedCharPattern){let i=e.clipboardData.getData("text");this.__allowedTextRegExp.test(i)||(e.preventDefault(),this._markInputPrevented())}}_onDrop(e){if(this.allowedCharPattern){let i=e.dataTransfer.getData("text");this.__allowedTextRegExp.test(i)||(e.preventDefault(),this._markInputPrevented())}}_onBeforeInput(e){this.allowedCharPattern&&e.data&&!this.__allowedTextRegExp.test(e.data)&&(e.preventDefault(),this._markInputPrevented())}_allowedCharPatternChanged(e){if(e)try{this.__allowedCharRegExp=new RegExp(`^${e}$`,"u"),this.__allowedTextRegExp=new RegExp(`^${e}*$`,"u")}catch(i){console.error(i)}}};var Cr=s=>class extends kr(s){static get properties(){return{autocomplete:{type:String},autocorrect:{type:String,reflectToAttribute:!0},autocapitalize:{type:String,reflectToAttribute:!0}}}static get delegateAttrs(){return[...super.delegateAttrs,"autocapitalize","autocomplete","autocorrect"]}_inputElementChanged(e){super._inputElementChanged(e),e&&(e.value&&e.value!==this.value&&(console.warn(`Please define value on the <${this.localName}> component!`),e.value=""),this.value&&(e.value=this.value))}_setFocused(e){super._setFocused(e),!e&&document.hasFocus()&&this._requestValidation()}_onInput(e){super._onInput(e),this.invalid&&this._requestValidation()}_valueChanged(e,i){super._valueChanged(e,i),i!==void 0&&this.invalid&&this._requestValidation()}};var Ar=s=>class extends Cr(s){static get properties(){return{maxlength:{type:Number},minlength:{type:Number},pattern:{type:String}}}static get delegateAttrs(){return[...super.delegateAttrs,"maxlength","minlength","pattern"]}static get constraints(){return[...super.constraints,"maxlength","minlength","pattern"]}constructor(){super(),this._setType("text")}get clearElement(){return this.$.clearButton}ready(){super.ready(),this.addController(new ge(this,e=>{this._setInputElement(e),this._setFocusElement(e),this.stateTarget=e,this.ariaTarget=e})),this.addController(new _e(this.inputElement,this._labelController))}};var $i=class extends Ar(C(S(x(k(_))))){static get is(){return"vaadin-text-field"}static get styles(){return[mt]}render(){return d`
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
          theme="${se(this._theme)}"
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
    `}ready(){super.ready(),this._tooltipController=new R(this),this._tooltipController.setPosition("top"),this._tooltipController.setAriaTarget(this.inputElement),this.addController(this._tooltipController)}_renderSuffix(){return d`
      <slot name="suffix" slot="suffix"></slot>
      <div id="clearButton" part="field-button clear-button" slot="suffix" aria-hidden="true"></div>
    `}};w($i);var p={},$r={expand:"button.expand_diff",collapse:"button.collapse_diff",expandAll:"button.expand_all",collapseAll:"button.collapse_all",selectAll:"button.select_all",selectNone:"button.select_none",wrapLines:"button.wrap_lines",unwrapLines:"button.unwrap_lines",wrapAllLines:"button.wrap_all_lines",unwrapAllLines:"button.unwrap_all_lines",changeList:"heading.change_list",deletedDevicesPreview:"heading.deleted_devices_preview",retainedDevicesPreview:"heading.retained_devices_preview",gitAccess:"heading.git_access",applyPreview:"heading.git_to_ha",savePreview:"heading.ha_to_git",apply:"action.apply",deleteRetainedDevices:"action.delete_retained_devices",removeDeletedEntries:"action.remove_deleted_entries",revertDeletedDevices:"action.revert_changes",save:"action.save",useGitVersion:"action.use_git_version",useHaVersion:"action.use_ha_version",retryApply:"action.retry_apply",acknowledgeBackup:"action.acknowledge_backup",backupRequired:"message.backup_required",confirmDeletedDevicesDelete:"confirm.deleted_devices_delete",confirmRetainedDevicesDelete:"confirm.retained_devices_delete",reloadHaOps:"action.reload_ha_ops",acknowledgeRisksContinue:"action.acknowledge_risks_continue",versionMismatchTitle:"heading.version_mismatch",versionMismatchWarning:"warning.version_mismatch",includeFile:"label.include_preview_file",area:"label.area",id:"label.id",entityId:"label.entity_id",generatedAt:"label.generated_at",identifiers:"label.identifiers",name:"label.name",manufacturerModel:"label.manufacturer_model",originalName:"label.original_name",originalDeviceClass:"label.original_device_class",retainedDiscoveryTopics:"label.retained_discovery_topics",source:"label.source",deleteLabel:"label.delete",commitSubject:"label.commit_subject",versionChoice:"label.preview_version_choice",loadingDiff:"message.loading_diff",loadingPreviewDiff:"message.loading_preview_diff",unavailableDiff:"text.diff_detail_unavailable",noDeletedDevices:"text.no_deleted_devices",noRetainedDevices:"text.no_retained_devices",retainedPreviewNotice:"notice.retained_devices_preview",retainedDeleteNotice:"notice.retained_devices_delete",deletedDevicesLabel:"label.deleted_devices",deletedEntitiesLabel:"label.deleted_entities",deletedDevicesAndEntitiesLabel:"label.deleted_devices_and_entities",activeEntitiesLabel:"label.active_entities",entitiesToRemoveLabel:"label.entities_to_remove",deletedDevicesPendingNotice:"notice.deleted_devices_pending",pendingDeletedDevicesMessage:"message.pending_deleted_devices",pendingDeletedDevicesRemoved:"text.cleanup_removed",pendingDeletedDevicesTitle:"heading.pending_deleted_devices_diff",pendingDiffUnavailable:"error.pending_diff_unavailable",advancedRawDiff:"heading.advanced_raw_diff",registryChanges:"heading.registry_changes",registryAdded:"text.registry_added",registryRemoved:"text.registry_removed",registryChanged:"text.registry_changed",registryFields:"text.registry_fields",registryReview:"text.registry_review",rawDiffLoadsOnExpand:"text.raw_diff_loads_on_expand",deletedDeviceGroupActiveCount:"text.deleted_device_group_active_count",deletedDeviceGroupRemoveCount:"text.deleted_device_group_remove_count",deletedDevicePreviousZigbee2mqttApp:"text.deleted_device_previous_zigbee2mqtt_app",conflictDiffTitle:"title.conflict_diff",statusDone:"status.done",statusPendingDecision:"status.pending_decision",confirm:"action.confirm",confirmChanges:"action.confirm_changes"},y=(s,t={})=>{let e=p.catalog?.[s]||s;for(let[i,r]of Object.entries(t))e=e.replaceAll(`{${i}}`,String(r));return e},Er=new Set(["native_inspect_save","native_inspect_apply","native_rollback_apply","native_leave_apply","native_verify_apply","native_reboot_host"]),Sr=new Set(["native_prepare","native_confirm_selection","native_preview","native_review_save","native_save","native_inspect_save","native_history","native_history_diff","native_review_restore","native_review_apply","native_apply","native_inspect_apply","native_rollback_apply","native_leave_apply","native_verify_apply","native_reboot_host","disk_usage","deleted_devices_preview","retained_devices_preview","retained_devices_delete","select_retained_device","deleted_devices_delete","deleted_devices_confirm","deleted_devices_revert"]),co=new Set(["deleted_devices_confirm","deleted_devices_revert"]);function Y(s){let t=String(s||"").trim();return!!t&&t!=="unknown"}function ho(s,t){let e=s.currentTarget,i=e.checked;return e.checked=!!t,i}function uo(s){return s.startsWith("@@")?"hunk":s.startsWith("+++")||s.startsWith("---")?"meta":s.startsWith("+")?"add":s.startsWith("-")?"del":s.startsWith("diff --git")?"meta":"ctx"}function po(s,t){let e=0,i=Math.min(s.length,t.length);for(;e<i&&s[e]===t[e];)e+=1;let r=0,n=Math.min(s.length,t.length)-e;for(;r<n&&s[s.length-r-1]===t[t.length-r-1];)r+=1;return[[e,s.length-r],[e,t.length-r]]}var Or=/\\(?:U[0-9A-Fa-f]{8}|u[0-9A-Fa-f]{4})/g;function fo(s){let t=Number.parseInt(s.slice(2),16);if(t>=55296&&t<=57343)return null;try{return String.fromCodePoint(t)}catch{return null}}function mo(s,t){let[e,i]=t;for(let r of s.matchAll(Or))r.index<i&&e<r.index+r[0].length&&(e=Math.min(e,r.index),i=Math.max(i,r.index+r[0].length));return[e,i]}function Ie(s){let t=[],e=0;for(let i of s.matchAll(Or)){i.index>e&&t.push(s.slice(e,i.index));let r=fo(i[0]);t.push(r?d`<span class="unicode-escape" title=${r} data-unicode-char=${r}>${i[0]}</span>`:i[0]),e=i.index+i[0].length}return e<s.length&&t.push(s.slice(e)),t}function vo(s,t){let[e,i]=mo(s,t);return e>=i?Ie(s):[...Ie(s.slice(0,e)),d`<span class="diff-changed">${Ie(s.slice(e,i))}</span>`,...Ie(s.slice(i))]}function Te(s,t=null){let e=uo(s),i={add:"diff-add",del:"diff-del",hunk:"diff-hunk",meta:"diff-file",ctx:"diff-context"}[e],r=t&&(e==="add"||e==="del")?[s.slice(0,1),...vo(s.slice(1),t)]:Ie(s||" ");return d`<span class=${`line ${e} diff-line ${i}`}>${r}</span>`}function go(s){let t=String(s||"").split(`
`),e=[],i=0;for(;i<t.length;){let r=[],n=[],o=i;for(;o<t.length&&t[o].startsWith("-")&&!t[o].startsWith("---");)r.push(t[o]),o+=1;for(;o<t.length&&t[o].startsWith("+")&&!t[o].startsWith("+++");)n.push(t[o]),o+=1;if(r.length||n.length){let a=Math.min(r.length,n.length);for(let l=0;l<a;l+=1){let[c,f]=po(r[l].slice(1),n[l].slice(1));e.push(Te(r[l],c)),e.push(Te(n[l],f))}for(let l of r.slice(a))e.push(Te(l));for(let l of n.slice(a))e.push(Te(l));i=o}else e.push(Te(t[i])),i+=1}return e}function _o(){if(globalThis.crypto?.randomUUID)return globalThis.crypto.randomUUID();let s=new Uint8Array(16);if(globalThis.crypto?.getRandomValues)globalThis.crypto.getRandomValues(s);else for(let e=0;e<s.length;e+=1)s[e]=Math.floor(Math.random()*256);s[6]=s[6]&15|64,s[8]=s[8]&63|128;let t=Array.from(s,e=>e.toString(16).padStart(2,"0")).join("");return`${t.slice(0,8)}-${t.slice(8,12)}-${t.slice(12,16)}-${t.slice(16,20)}-${t.slice(20)}`}function q(){let s=new URL(window.location.href);if(!s.pathname.endsWith("/")){let t=s.pathname.lastIndexOf("/"),e=s.pathname.slice(t+1);s.pathname=e&&!e.includes(".")?`${s.pathname}/`:s.pathname.slice(0,t+1)}return s}function bo(){let s=new URL("ws",q());return s.protocol=window.location.protocol==="https:"?"wss:":"ws:",s.href}var Si=class extends _{static properties={severity:{type:String,reflect:!0},label:{type:String},accessibleLabel:{type:String,attribute:"accessible-label"}};static styles=m`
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
  `;constructor(){super(),this.severity="idle",this.label="",this.accessibleLabel=""}get badgeTheme(){return this.severity==="error"?"error":["warning","pending","pending decision","interrupted","transport"].includes(this.severity)?"warning":["running","conflicts","version","neutral"].includes(this.severity)?"":"success"}render(){return d`<vaadin-badge theme=${this.badgeTheme} aria-label=${this.accessibleLabel||h}>${this.label}</vaadin-badge>`}};customElements.define("ha-ops-status-badge",Si);var Mi=class extends _{static properties={lines:{type:Array},status:{type:String},operation:{type:Object},journal:{type:Array},connection:{type:String},csrf:{type:String},supervisorLines:{state:!0},logNotice:{state:!0},logsEnabled:{state:!0},logLoading:{state:!0}};static styles=m`
    :host { display: contents; }
    vaadin-button[disabled] { background:#e9ecef !important; color:#7b838b !important; border:1px solid #ced4da !important; opacity:1 !important; }
    vaadin-button[disabled]::part(label) { color:#7b838b; }
    pre { box-sizing: border-box; min-height:160px; height: 100%; margin: 0; overflow: auto; white-space: pre-wrap; }
  `;constructor(){super(),this.lines=[],this.status="idle",this.supervisorLines=[],this.logNotice="",this.logsEnabled=!1,this.logLoading=!1,this.logEpoch=0,this.seenLogIds=new Set}render(){return d`<p><a href="https://www.home-assistant.io/docs/locked_out/" target="_blank" rel="noopener noreferrer">Home Assistant OS access help</a></p>
      ${this.operation?d`<vaadin-button data-testid="load-supervisor-logs" ?disabled=${!["connected","http"].includes(this.connection)||this.logLoading} @click=${()=>this.toggleRelevantLogs()}>${this.logsEnabled?"Stop refreshing Supervisor Logs":"Load relevant Supervisor Logs"}</vaadin-button>`:h}
      ${this.logNotice?d`<p role="status">${this.logNotice}</p>`:h}
      <pre data-testid="operation-log" aria-label="Operation log">${[...this.lines,...(this.journal||[]).map(t=>`${t.at} Apply: ${t.phase.replaceAll("_"," ")}`),...this.supervisorLines].join(`
`)}</pre>`}stopRelevantLogs(){this.logsEnabled=!1,this.logEpoch++,clearTimeout(this.logTimer),this.logController?.abort(),this.logController=null,this.logLoading=!1}disconnectedCallback(){this.stopRelevantLogs(),super.disconnectedCallback?.()}toggleRelevantLogs(){if(!(!this.operation||!["connected","http"].includes(this.connection)||this.logLoading)){if(this.logsEnabled){this.stopRelevantLogs();return}this.logsEnabled=!0,this.fetchRelevantLogs()}}async fetchRelevantLogs(){if(!this.logsEnabled||this.logLoading||!this.operation||!["connected","http"].includes(this.connection))return;let t=this.operation.operation_id,e=this.logEpoch;this.logLoading=!0;let i=new AbortController;this.logController=i;let r=setTimeout(()=>i.abort(),12e3);try{let n=await fetch(new URL("native-apply-logs",q()),{method:"POST",headers:{"Content-Type":"application/json",...window.haOpsDirect?{"X-CSRF-Token":this.csrf||""}:{}},body:JSON.stringify({operation_id:t}),signal:i.signal}),o=await n.json();if(e!==this.logEpoch||t!==this.operation?.operation_id||!this.logsEnabled||!["connected","http"].includes(this.connection))return;if([401,403].includes(n.status)){this.stopRelevantLogs(),this.logNotice="Supervisor log refresh stopped. Reopen protected authorization before loading logs again.";return}if(!n.ok||!o.ok)throw Error("Relevant timestamped Supervisor logs are unavailable.");for(let a of o.lines||[])this.seenLogIds.has(a.id)||(this.seenLogIds.add(a.id),this.supervisorLines=[...this.supervisorLines,String(a.text)]);for(this.supervisorLines=this.supervisorLines.slice(-500);this.supervisorLines.join(`
`).length>65536;)this.supervisorLines.shift();this.seenLogIds.size>2e3?(this.seenLogIds=new Set((o.lines||[]).map(a=>a.id)),this.logNotice="Bounded display history; earlier entries may be omitted."):this.logNotice=[o.interval,o.warning].filter(Boolean).join(" ")}catch{e===this.logEpoch&&this.logsEnabled&&(this.logNotice="Relevant timestamped Supervisor logs are unavailable; local progress is preserved.")}finally{clearTimeout(r),e===this.logEpoch&&(this.logLoading=!1,this.logController=null,this.logsEnabled&&(this.logTimer=setTimeout(()=>this.fetchRelevantLogs(),5e3)))}}firstUpdated(){let t=this.renderRoot.querySelector("pre"),e=null;try{e=JSON.parse(sessionStorage.getItem("haOpsLogScrollState")||"null")}catch{}requestAnimationFrame(()=>{t.scrollTop=e?.sticky===!1?Math.min(e.scrollTop||0,t.scrollHeight-t.clientHeight):t.scrollHeight}),t.addEventListener("scroll",()=>{let i=t.scrollHeight-t.scrollTop-t.clientHeight<=4;sessionStorage.setItem("haOpsLogScrollState",JSON.stringify({sticky:i,scrollTop:t.scrollTop}))},{passive:!0})}updated(t){t?.has("operation")&&t.get("operation")?.operation_id!==this.operation?.operation_id&&(this.stopRelevantLogs(),this.supervisorLines=[],this.seenLogIds=new Set,this.logNotice=""),(!this.operation||!["connected","http"].includes(this.connection))&&this.stopRelevantLogs();let e=this.renderRoot.querySelector("pre"),i=null;try{i=JSON.parse(sessionStorage.getItem("haOpsLogScrollState")||"null")}catch{}(!i||i.sticky!==!1)&&requestAnimationFrame(()=>{e.scrollTop=e.scrollHeight})}};customElements.define("ha-ops-log",Mi);var mv=m`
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
`;function yo(s,t){let e=new Set(["accepted","running","failed_unknown"]);return Object.values(s.command_records||{}).some(i=>t.includes(i.command)&&e.has(i.status))}function Mr(s,t,e=null){let i=b=>typeof b=="string"&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(b),r=s?.command_records||{},n=s?.active_operation?.command==="native_apply"?s.active_operation.command_id:t?.apply_operation?.operation_id,o=n||t?.apply_status?.command_id;if(e&&o&&o!==e.ownerId)return null;let a=e?.ownerId||n||t?.apply_status?.command_id;if(!i(a))return null;let l=e?.id;if(!l){let b=Object.entries(r).filter(([$,A])=>i($)&&A?.command_id===$&&A.command==="native_rollback_apply"&&A.recovery_owner===a&&Number.isFinite(Date.parse(A.accepted_at)));b.sort(([$,A],[be,Re])=>Date.parse(Re.accepted_at)-Date.parse(A.accepted_at)||be.localeCompare($)),l=b[0]?.[0]}if(!i(l))return null;let c=(b,$,A=!1)=>({commandId:l,ownerId:a,kind:b,message:$,settled:A,revision:s?.state_revision}),f=()=>c("unknown","Roll Back outcome is unconfirmed. Checking the stored outcome; the request is not repeated."),u=r[l],g=r[a];return!u||u.command_id!==l||u.command!=="native_rollback_apply"||u.recovery_owner!==a||!g||g.command_id!==a||g.command!=="native_apply"?f():["accepted","running"].includes(u.status)?c("running","Roll Back is running. Checking the stored outcome; the request is not repeated."):u.status!=="terminal"||typeof u.result?.ok!="boolean"||typeof u.result.message!="string"||!u.result.message.trim()?f():u.result.ok===!1?u.result.original_resolution_durable===!0?g.status!=="terminal"||g.result?.ok!==!0||typeof g.result.message!="string"||!g.result.message.trim()?f():c("interrupted",`${u.result.message} Stored Apply outcome: ${g.result.message}`,!0):c("failed",u.result.message,!0):g.status!=="terminal"||g.result?.ok!==!0||typeof g.result.message!="string"||!g.result.message.trim()?f():c("completed",g.result.message,!0)}function Tr(s,t="last_deleted_devices"){let e=Number(s[`${t}_device_count`]||0),i=Number(s[`${t}_entity_count`]||0);return e&&i?p.deletedDevicesAndEntitiesLabel:i?p.deletedEntitiesLabel:p.deletedDevicesLabel}function Ir(s){return!!(s.deleted_devices_pending_confirmation&&s.deleted_devices_rollback_path)||(s.deleted_devices_pending_diff="",s.deleted_devices_pending_diff_error=""),s}function wo(s){if(!s?.length)return d`<p>${p.noDeletedDevices}</p>`;let t={area:["area",p.area,o=>o.area||""],id:["id",p.id,o=>o.id||""],"entity-id":["entity-id",p.entityId,o=>o.entity_id||""],name:["name",p.name,o=>o.recovered_name||""],device:["device","Manufacturer and Model",o=>{let a=[o.recovered_model,o.recovered_model_id].filter(Boolean).join(" / ");return[o.recovered_manufacturer,a].filter(Boolean).join(`
`)}],identifiers:["identifiers",p.identifiers,o=>(o.recovered_identifiers||[]).slice(0,3).map(a=>Array.isArray(a)?a.join(":"):String(a)).join(", ")],"original-name":["original-name",p.originalName,o=>o.original_name||""],source:["source",p.source,o=>[String(o.source_commit||"").slice(0,12),o.source_path].filter(Boolean).join(" ")]},e=["id","original-name","area","device"],i=["identifiers","name","entity-id","source"],r=(o,a)=>o.map(l=>{let[c,f]=t[l];return d`<div class=${`deleted-device-header-cell deleted-device-cell-${a} deleted-device-col-${l}`}>${f}</div>`}),n=(o,a,l)=>o.map(c=>{let[f,u,g]=t[c],b=String(g(a));return d`<div class=${`deleted-device-cell deleted-device-cell-${l} deleted-device-cell-${c} deleted-device-col-${c}`}>
          ${["id","entity-id","identifiers","source"].includes(c)?d`<code>${b}</code>`:b}
        </div>`});return d`
    <div class="table-scroll">
      <div class="deleted-devices-table">
        <div class="deleted-device-header">
          ${r(e,"primary")}
          ${r(i,"secondary")}
        </div>
        ${s.map(o=>d`<div class="deleted-device-row">
          ${n(e,o,"primary")}
          ${n(i,o,"secondary")}
        </div>`)}
      </div>
    </div>
  `}function xo(s){return s?.entity_id||s?.name||s?.id||""}function Ei(s,t){return t?.length?d`<p class="deleted-entity-label">${s}</p><ul>${t.map(e=>d`<li>${xo(e)}</li>`)}</ul>`:h}function Rr(s){if(!s||typeof s!="object")return d`<p>${p.noDeletedDevices}</p>`;let t=s.device_groups||[],e=s.orphan_entity_groups||[];return!t.length&&!e.length?d`<p>${p.noDeletedDevices}</p>`:d`
    <div class="deleted-devices-tree">
      ${(s.warnings||[]).map(i=>d`<p class="action-hint">${i}</p>`)}
      ${t.map(i=>{let r=i.device||{},n=i.counts||{},o=[r.manufacturer,r.model,r.model_id].filter(Boolean).join(" / "),a=[r.label||r.id||p.deletedDevicesLabel,o,r.area].filter(Boolean).join(" \xB7 "),l=Number(n.deleted_entities||0),c=Number(n.active_entities||0),f=[(p.deletedDeviceGroupRemoveCount||"{deleted} entities to remove").replace("{deleted}",String(l))];c>0&&f.push((p.deletedDeviceGroupActiveCount||"{active} active entities").replace("{active}",String(c)));let u=f.join(", "),g=[String(r.source_commit||"").slice(0,12),r.source_path].filter(Boolean).join(" "),b=(r.identifiers||[]).slice(0,3).map(A=>Array.isArray(A)?A.join(":"):String(A)).join(", "),$=i.presentation_reason||{};return d`
          <vaadin-details class="deleted-device-group" opened>
            <vaadin-details-summary slot="summary">
              <div class="deleted-device-summary-row">
                <span class="deleted-device-summary-left">
                  <span class="deleted-device-summary-main">${a}</span>
                  <span class="deleted-device-summary-meta">${u}</span>
                </span>
                ${b?d`<code class="deleted-device-summary-identifier">${b}</code>`:h}
              </div>
            </vaadin-details-summary>
            ${g?d`<p><small>${g}</small></p>`:h}
            ${$.kind==="previous_zigbee2mqtt_app"?d`<p class="action-hint">${(p.deletedDevicePreviousZigbee2mqttApp||"Historical presentation only: these entities are associated with previous Zigbee2MQTT App/Supervisor slug {old_slug}; current App slug is {current_slug}.").replace("{old_slug}",$.old_slug||"").replace("{current_slug}",$.current_slug||"")}</p>`:h}
            ${Ei(p.entitiesToRemoveLabel||"Entities to remove",i.deleted_entities||[])}
            ${Ei(p.activeEntitiesLabel||"Active entities",i.active_entities||[])}
          </vaadin-details>
        `})}
      ${e.map(i=>d`
        <vaadin-details class="deleted-device-group orphan-entities" opened>
          <vaadin-details-summary slot="summary">
            <span class="deleted-device-summary-main">${i.label||p.deletedEntitiesLabel}</span>
          </vaadin-details-summary>
          ${Ei(p.entitiesToRemoveLabel||"Entities to remove",i.deleted_entities||[])}
        </vaadin-details>
      `)}
    </div>
  `}var Ti=class extends _{static properties={opened:{type:Boolean},diff:{type:String},diffState:{type:String}};static styles=m`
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
  `;constructor(){super(),this.opened=!1,this.diff="",this.diffState="idle"}render(){return d`
      <vaadin-details .opened=${this.opened} @opened-changed=${this.onOpenedChanged}>
        <vaadin-details-summary slot="summary">${p.advancedRawDiff||"Advanced raw diff"}</vaadin-details-summary>
        ${this.diffState==="loaded"?d`<pre aria-label=${p.conflictDiffTitle||"Conflict diff"}>${go(this.diff)}</pre>`:d`<div role="status">${this.diffState==="error"?this.diff:p.rawDiffLoadsOnExpand||"Raw registry diff loads only when this section is expanded."}</div>`}
      </vaadin-details>
    `}async onOpenedChanged(t){let e=!!t.detail.value;if(this.opened=e,!(!e||this.diffState==="loaded"||this.diffState==="loading")){this.diffState="loading";try{let i=await fetch("pending-deleted-devices-diff-get"),r=await i.json();if(!i.ok||!r.ok)throw new Error(r.message||"Raw diff unavailable");this.diff=r.diff||"",this.diffState="loaded"}catch(i){this.diff=i.message,this.diffState="error"}}}};customElements.define("ha-ops-pending-raw-diff",Ti);function ko(s,t,e){return s?.length?d`
    <div class="table-scroll">
      <table class="retained-devices-table">
        <colgroup><col class="checkbox-col"><col><col><col><col></colgroup>
        <thead><tr>
          <th class="checkbox-col" aria-label=${p.deleteLabel}></th>
          <th>${p.identifiers}</th>
          <th>${p.name}</th>
          <th>${p.manufacturerModel}</th>
          <th>${p.retainedDiscoveryTopics}</th>
        </tr></thead>
        <tbody>
          ${s.map(i=>d`<tr>
            <td class="checkbox-col">
              <vaadin-checkbox aria-label=${`${p.deleteLabel} ${i.name||i.identity||""}`}
                .checked=${!!i.selected} ?disabled=${t}
                @change=${r=>{let n=ho(r,i.selected);e(i.identity,n)}}></vaadin-checkbox>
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
  `:d`<p>${p.noRetainedDevices}</p>`}var Ii=class extends _{static properties={refreshState:{attribute:!1},rollbackReceipt:{attribute:!1},recoveryConfirm:{state:!0},recoveryTick:{state:!0},history:{state:!0},historyDiff:{state:!0},historySelected:{state:!0},applyReview:{state:!0},applyConfirmOpen:{state:!0},applyAck:{state:!0},applyParentsAck:{state:!0},applyBackupAck:{state:!0},applyMessage:{state:!0},saveReview:{state:!0},saveSubject:{state:!0},parentsAck:{state:!0},scopeAck:{state:!0},saveConfirmOpen:{state:!0},saveMessage:{state:!0},config:{type:Object},blocked:{type:Boolean},connection:{type:String},backendVersion:{type:String},selectedFiles:{state:!0},runCommand:{},folders:{state:!0},expanded:{state:!0},draft:{state:!0},dirty:{state:!0},result:{state:!0,noAccessor:!0},error:{state:!0},pending:{state:!0},confirmOpen:{state:!0}};static styles=m`
    :host { display:block; margin: 16px 0; padding: 20px; border:1px solid var(--ha-border, #d7dce0); border-radius:12px; background:var(--ha-card-bg, white); color:var(--ha-text, #111827); overflow-wrap:anywhere;
      --vaadin-text-color: var(--ha-text, #111827); --vaadin-text-color-secondary: var(--ha-muted, #56616b);
      --vaadin-background-color: var(--ha-card-bg, white); --vaadin-background-container: var(--ha-card-bg, white);
      --vaadin-border-color: var(--ha-border, #d7dce0); --vaadin-border-color-secondary: var(--ha-border, #d7dce0);
    }
    h2 { margin-top:0; } code, pre { overflow-wrap:anywhere; } pre { white-space:pre-wrap; background:var(--ha-code-bg, #f4f6f8); color:var(--ha-text, #111827); padding:12px; overflow:auto; max-height:480px; }
    .file-row { border-top:1px solid var(--ha-border, #d7dce0); padding-block:16px; }
    .intraline .added { background:color-mix(in srgb, var(--ha-success, #43a047) 25%, transparent); text-decoration:underline; }
    .intraline .removed { background:color-mix(in srgb, var(--ha-error, #db4437) 22%, transparent); text-decoration:line-through; }
    .fragment-key { font-size:.9em; } .hunk-label { display:block; color:var(--ha-muted, #56616b); }
    .actions { display:flex; flex-wrap:wrap; gap:8px; margin:12px 0; } .folder { margin:8px 0; } .children { margin-left:20px; }
    vaadin-button[disabled] { background:#e9ecef !important; color:#7b838b !important; border:1px solid #ced4da !important; opacity:1 !important; }
    vaadin-button[disabled]::part(label) { color:#7b838b; } .error { color:#a52222; } .muted { color:var(--ha-muted, #56616b); } dl { margin:8px 0; }
  `;constructor(){super(),this.history=null,this.historyDiff=null,this.historySelected=new Set,this.config={},this.folders={},this.expanded={},this.draft={include:[],exclude:[]},this.dirty=!1,this.result=null,this.error="",this.pending=!1,this.confirmOpen=!1,this.displayEpoch=0,this.applyReview=null,this.applyConfirmOpen=!1,this.applyAck=!1,this.applyParentsAck=!1,this.applyBackupAck=!1,this.applyMessage="",this.saveReview=null,this.saveSubject="Save selected Home Assistant changes",this.parentsAck=!1,this.scopeAck=!1,this.saveConfirmOpen=!1,this.saveMessage=""}get result(){return this._result}set result(t){let e=this._result;this._result=t,e!==t&&(this.applyReview=null,this.applyConfirmOpen=!1,this.saveReview=null,this.saveConfirmOpen=!1,this.selectedFiles=new Set,this.requestUpdate?.("result",e))}invalidateResult(){this.history=null,this.historyDiff=null,this.historySelected=new Set,this.applyAck=!1,this.applyParentsAck=!1,this.applyBackupAck=!1,this.applyReview=null,this.applyConfirmOpen=!1,this.result=null,this.saveReview=null,this.saveConfirmOpen=!1,this.selectedFiles=new Set,this.displayEpoch++}connectedCallback(){super.connectedCallback?.(),this.invalidateResult(),this.recoveryTimer=setInterval(()=>{this.recoveryTick=performance.now(),this.config?.apply_operation?.lifecycle&&this.refreshRecoveryStatus()},1e3)}async refreshRecoveryStatus(){if(!(this.recoveryRefreshing||!["connected","http"].includes(this.connection))&&!(this.lastRecoveryRefresh&&performance.now()-this.lastRecoveryRefresh<3e3)){this.lastRecoveryRefresh=performance.now(),this.recoveryRefreshing=!0;try{await this.refreshState?.()}finally{this.recoveryRefreshing=!1}}}recoveryRemaining(t){let e=t?.recovery_status?.remaining??300;return Math.max(0,e-Math.floor(Math.max(0,performance.now()-(this.recoveryReceived||performance.now()))/1e3))}recoveryDeadline(t){let e=new Date(t?.lifecycle?.deadline*1e3);return Number.isFinite(e.getTime())?e.toISOString():"unavailable"}disconnectedCallback(){this.recoveryAction=null,clearInterval(this.recoveryTimer),this.recoveryConfirm=null,this.invalidateResult(),super.disconnectedCallback?.()}fileChoiceBlocked(){return this.blocked||this.pending||!["connected","http"].includes(this.connection)||!this.result}toggleFile(t,e,i){let r=this.result?.patches?.some(o=>o.path===t);if(this.fileChoiceBlocked()||!r){i&&(i.checked=this.selectedFiles.has(t));return}let n=new Set(this.selectedFiles);e?n.add(t):n.delete(t),this.selectedFiles=n,this.applyReview=null,this.applyConfirmOpen=!1,this.saveReview=null,this.saveConfirmOpen=!1,i&&(i.checked=n.has(t))}metadataText(t){let e=i=>i?`UID ${i.uid}, GID ${i.gid}, mode ${i.mode}`:"unavailable";return`before ${e(t?.before)} \u2192 ${t?.after?e(t.after):t?.deleted?"deleted":"unavailable"}`}fileRows(){return(this.result?.patches||[]).map(t=>d`<section class="file-row" data-file-path=${t.path}>
      <vaadin-checkbox .label=${`Select file: ${t.path}`} .checked=${this.selectedFiles.has(t.path)} ?disabled=${this.fileChoiceBlocked()}
        @change=${e=>this.toggleFile(t.path,e.target.checked,e.target)}></vaadin-checkbox>
      <p><code>${t.path}</code>: ${t.patch?"Raw Git patch available.":"No content changes; inspect metadata observations."}</p>
      <p>${this.metadataText(t.metadata)}</p>
      <vaadin-details><vaadin-details-summary slot="summary">Associated parent metadata (observation only)</vaadin-details-summary>
        ${(t.parents||[]).map(e=>d`<p><code>${e.path}</code>: ${this.metadataText(e)}</p>`)}
      </vaadin-details>
      <p class="muted">${t.intraline?.reason||"Intraline display unavailable; inspect raw Git patch."}</p>
      ${t.intraline?.status==="available"?d`<p class="fragment-key">Git fragments: <ins>added</ins>, <del>removed</del>. Background and decoration also mark whitespace changes.</p>
        <pre class="intraline" aria-label="Git intraline fragments">${t.intraline.hunks.map(e=>d`<span class="hunk-label">${e.label}</span>${e.runs.map(i=>i.kind==="added"?d`<ins class="added" aria-label="Added text">${i.text}</ins>`:i.kind==="removed"?d`<del class="removed" aria-label="Removed text">${i.text}</del>`:i.text)}`)}</pre>`:h}
      <vaadin-details class="raw-file-patch"><vaadin-details-summary slot="summary">Raw Git patch: ${t.path}</vaadin-details-summary><pre>${t.patch||"No content patch."}</pre></vaadin-details>
    </section>`)}updated(t){if(t.has("rollbackReceipt")&&this.showRollbackReceipt(),t.has("backendVersion")&&t.get("backendVersion")!==this.backendVersion&&this.invalidateResult(),t.has("blocked")&&this.blocked&&(this.confirmOpen=!1,this.saveConfirmOpen=!1,this.applyConfirmOpen=!1),t.has("config")&&this.config){this.recoveryReceived=performance.now(),t.get("config")?.apply_operation?.operation_id!==this.config.apply_operation?.operation_id&&(this.recoveryConfirm=null),!this.config.apply_operation&&this.config.apply_status&&!this.rollbackReceipt&&(this.applyMessage=this.config.apply_status.message?`Recorded Apply outcome: ${this.config.apply_status.message}`:""),t.get("config")?.save_operation&&!this.config.save_operation&&this.config.save_status&&(this.error=this.config.save_status.ok?"":this.config.save_status.message||"",this.saveMessage=this.config.save_status.ok&&this.config.save_status.message||"");let e=JSON.stringify([this.config.confirmed,this.config.prepared,this.config.error]);e!==this.readinessKey&&(this.readinessKey=e,this.invalidateResult());let i=JSON.stringify(this.config.selection);i!==this.selectionKey&&(this.selectionKey=i,this.draft=structuredClone(this.config.selection||{include:[],exclude:[]}),this.dirty=!1,this.invalidateResult()),this.source!==this.config.source&&(this.source=this.config.source,this.invalidateResult()),!this.folders.root&&!this.blocked&&!this.loadingFolders&&this.loadFolders()}t.has("connection")&&!["connected","http"].includes(this.connection)&&(this.invalidateResult(),this.confirmOpen=!1)}async loadFolders(t){this.loadingFolders=!0;try{let e=new URL("native-folders",q());t&&e.searchParams.set("path",t);let i=await fetch(e),r=await i.json();if(!i.ok||!r.ok)throw new Error(r.message);this.folders={...this.folders,[t||"root"]:r.folders}}catch(e){this.error=e.message}finally{this.loadingFolders=!1}}folderSelected(t,e=this.draft){let i=!1,r=-1;for(let[n,o]of[[!0,e.include],[!1,e.exclude]])for(let a of o)(t===a||t.startsWith(a+"/"))&&a.length>r&&(i=n,r=a.length);return i}folderState(t){let e=this.folderSelected(t),i=[...this.draft.include,...this.draft.exclude].some(r=>r.startsWith(t+"/")&&this.folderSelected(r)!==e);return{checked:e,indeterminate:i}}toggleFolder(t,e){let i=n=>n!==t&&!n.startsWith(t+"/"),r={include:this.draft.include.filter(i),exclude:this.draft.exclude.filter(i)};this.folderSelected(t,r)!==e&&r[e?"include":"exclude"].push(t),r.include.sort(),r.exclude.sort(),this.draft=r,this.dirty=!0,this.invalidateResult()}async act(t){if(this.pending||this.blocked)return;this.pending=!0,this.invalidateResult(),this.error="",this.confirmOpen=!1;let e=this.displayEpoch;try{let i=await this.runCommand(t,t==="native_confirm_selection"?{include:this.draft.include,exclude:this.draft.exclude}:{});i?.native_result&&t==="native_preview"&&e===this.displayEpoch&&["connected","http"].includes(this.connection)&&(this.result=i.native_result),t==="native_confirm_selection"&&(this.dirty=!1)}catch(i){this.error=i.message}finally{this.pending=!1}}setSaveAcknowledgement(t,e,i){let r=t==="parents"?"parentsAck":"scopeAck";if(this.blocked||this.pending||!this.saveReview||!["connected","http"].includes(this.connection)){i&&(i.checked=this[r]);return}this[r]=!!e,i&&(i.checked=this[r])}nativeSaveMessage(t){if(t?.native_result?.message)return t.native_result.message;let e=t?.command_record,i=e?.result;return e?.status==="terminal"?`${i?.message||"Recorded Save command completed."}${i?.commit?` Commit ${i.commit}`:""} No publication was repeated.`:"Save command is already accepted or its outcome is uncertain. Inspect publication status; no publication was repeated."}async reviewSave(){if(this.fileChoiceBlocked()||this.dirty)return;let t=this.displayEpoch,e=this.result;this.pending=!0,this.saveReview=null,this.saveMessage="",this.error="",this.parentsAck=!1,this.scopeAck=!1;try{let i=await this.runCommand("native_review_save",{selected:[...this.selectedFiles],subject:this.saveSubject});t===this.displayEpoch&&e===this.result&&["connected","http"].includes(this.connection)&&(this.saveReview=i?.native_result?.review_id?i.native_result:null,this.saveReview||(this.saveMessage="Review is diagnostic only; request a fresh Review Save."))}catch(i){this.error=i.message}finally{this.pending=!1}}async confirmSave(){if(this.blocked||this.pending||!this.saveReview)return;let t=this.saveReview;if(t.parent_required&&!this.parentsAck||t.scope_changed&&!this.scopeAck)return;let e={review_id:t.review_id,parents_ack:this.parentsAck,scope_ack:this.scopeAck};this.pending=!0,this.invalidateResult(),this.error="";try{let i=await this.runCommand("native_save",e);this.saveMessage=this.nativeSaveMessage(i)}catch(i){this.error=i.message}finally{this.pending=!1}}async inspectSave(){let t=this.config?.save_operation;if(!(this.pending||!t||!t.inspect_available||!["connected","http"].includes(this.connection))){this.pending=!0,this.invalidateResult(),this.error="";try{let e=await this.runCommand("native_inspect_save",{operation_id:t.operation_id});this.saveMessage=this.nativeSaveMessage(e)}catch(e){this.error=e.message}finally{this.pending=!1}}}async loadHistory(t=0){if(this.blocked||this.pending||this.dirty||!this.config?.prepared||!["connected","http"].includes(this.connection))return;let e=this.history;this.invalidateResult();let i=this.displayEpoch;this.pending=!0,this.error="";try{let r=await this.runCommand("native_history",t?{offset:t,source:e?.source,scope:e?.scope}:{});i===this.displayEpoch&&["connected","http"].includes(this.connection)&&(this.history=r?.native_result||null)}catch(r){this.error=r.message}finally{this.pending=!1}}async chooseHistory(t){if(this.blocked||this.pending||!["connected","http"].includes(this.connection)||!this.history?.commits.some(i=>i.commit===t))return;this.applyReview=null,this.applyConfirmOpen=!1,this.historyDiff=null,this.historySelected=new Set;let e=++this.displayEpoch;this.pending=!0,this.error="";try{let i=await this.runCommand("native_history_diff",{commit:t});e===this.displayEpoch&&["connected","http"].includes(this.connection)&&(this.historyDiff=i?.native_result||null)}catch(i){this.error=i.message}finally{this.pending=!1}}toggleHistory(t,e,i){if(this.blocked||this.pending||!["connected","http"].includes(this.connection)||!this.historyDiff?.paths.includes(t)){i&&(i.checked=this.historySelected.has(t));return}let r=new Set(this.historySelected);e?r.add(t):r.delete(t),this.historySelected=r,this.applyReview=null,this.applyConfirmOpen=!1}async reviewRestore(){if(this.blocked||this.pending||this.dirty||!this.historyDiff||!this.historySelected.size||!["connected","http"].includes(this.connection))return;let t=this.displayEpoch,e=this.historyDiff;this.applyReview=null,this.applyConfirmOpen=!1,this.applyAck=!1,this.applyParentsAck=!1,this.applyBackupAck=!1,this.pending=!0,this.error="";try{let i=await this.runCommand("native_review_restore",{commit:e.commit,selected:[...this.historySelected]});t===this.displayEpoch&&e===this.historyDiff&&["connected","http"].includes(this.connection)&&(this.applyReview=i?.native_result?.review_id?i.native_result:null)}catch(i){this.error=i.message}finally{this.pending=!1}}historyTemplate(t){return d`<vaadin-button data-testid="native-history" ?disabled=${t||this.dirty||!this.config?.prepared} @click=${()=>this.loadHistory()}>Git History</vaadin-button>
      ${this.history?d`<h3>Reachable Git history</h3><p>Prepared source: <code>${this.history.source}</code></p>
        ${this.history.commits.map(e=>d`<p><vaadin-button ?disabled=${t} @click=${()=>this.chooseHistory(e.commit)}>${e.subject} — ${e.date}</vaadin-button> <code>${e.commit}</code></p>`)}
        ${this.history.next_offset!==null?d`<vaadin-button ?disabled=${t} @click=${()=>this.loadHistory(this.history.next_offset)}>Next history page</vaadin-button>`:d`<p>End of reachable history.</p>`}`:h}
      ${this.historyDiff?d`<h3>Historical raw Git diff</h3><p>${this.historyDiff.semantics}: <code>${this.historyDiff.commit}</code></p><pre>${this.historyDiff.patch||"No selected-scope content changes in this commit."}</pre>
        <h4>Choose exact Restore files</h4><p>Restore replaces newer selected edits with this historical state. Files absent in the selected commit are deleted. Other files remain unchanged.</p>
        ${this.historyDiff.paths.map(e=>d`<p><vaadin-checkbox .label=${`Restore file: ${e}`} .checked=${this.historySelected.has(e)} ?disabled=${t} @change=${i=>this.toggleHistory(e,i.target.checked,i.target)}></vaadin-checkbox></p>`)}
        <vaadin-button data-testid="native-review-restore" ?disabled=${t||!this.historySelected.size} @click=${()=>this.reviewRestore()}>Restore Preview</vaadin-button>`:h}`}applyAttributesText(t){let e=i=>typeof i=="number"?i.toString(8).padStart(4,"0"):i;return JSON.stringify((t||[]).map(i=>({...i,current:i.current?{...i.current,mode:e(i.current.mode)}:null,changes:Object.fromEntries(Object.entries(i.changes||{}).map(([r,n])=>[r,r==="mode"?{before:e(n.before),after:e(n.after)}:n]))})),null,2)}setApplyAcknowledgement(t,e,i){if(["applyAck","applyParentsAck","applyBackupAck"].includes(t)){if(this.blocked||this.pending||!this.applyReview||!["connected","http"].includes(this.connection)||t==="applyBackupAck"&&!this.applyReview.backup_warning){i&&(i.checked=this[t]);return}this[t]=!!e,i&&(i.checked=this[t])}}async reviewApply(){if(this.fileChoiceBlocked()||this.dirty||!this.selectedFiles.size)return;let t=this.displayEpoch,e=this.result;this.pending=!0,this.applyReview=null,this.applyAck=!1,this.applyParentsAck=!1,this.applyBackupAck=!1,this.error="";try{let i=await this.runCommand("native_review_apply",{selected:[...this.selectedFiles]});t===this.displayEpoch&&e===this.result&&["connected","http"].includes(this.connection)&&(this.applyReview=i?.native_result?.review_id?i.native_result:null)}catch(i){this.error=i.message}finally{this.pending=!1}}async confirmApply(){if(this.blocked||this.pending||!this.applyReview||this.applyReview.file_metadata_required&&!this.applyAck||this.applyReview.parent_required&&!this.applyParentsAck||this.applyReview.backup_unavailable||this.applyReview.backup_warning&&!this.applyBackupAck||!["connected","http"].includes(this.connection))return;let t={review_id:this.applyReview.review_id,metadata_ack:this.applyAck,backup_ack:this.applyBackupAck,parents_ack:this.applyParentsAck};this.pending=!0,this.invalidateResult(),this.error="";try{let e=await this.runCommand("native_apply",t);this.applyMessage=e?.native_result?.message||e?.message||"Apply command recorded; inspect recovery."}catch(e){this.error=e.message}finally{this.pending=!1}}recoveryActionCurrent(t){let e=this.config?.apply_operation?.operation_id||this.config?.apply_status?.command_id;return this.recoveryAction===t&&this.isConnected!==!1&&(!e||e===t.ownerId)}rollbackUnconfirmed(t){return!!(this.rollbackReceipt&&this.rollbackReceipt.ownerId===t?.operation_id&&!this.rollbackReceipt.settled)}showRollbackReceipt(){let t=this.rollbackReceipt,e=this.recoveryAction;!t||this.config?.apply_operation?.operation_id&&this.config.apply_operation.operation_id!==t.ownerId||t.settled&&e?.command==="native_rollback_apply"&&e.ownerId===t.ownerId&&(this.pending=!1,this.recoveryError?.action===e&&this.error===this.recoveryError.message&&(this.error="",this.recoveryError=null))}async resolveApply(t,e=!1){let i=this.config?.apply_operation;if(this.pending||!i?.available||!["connected","http"].includes(this.connection)||i.storage&&["native_leave_apply","native_verify_apply","native_reboot_host"].includes(t)||t==="native_reboot_host"&&(this.rebootAttempted===i.operation_id||!e||!i.recovery_status?.reboot_available||this.recoveryRemaining(i)>0)||t==="native_verify_apply"&&(!e||!i.recovery_status?.verify_available)||t==="native_rollback_apply"&&(i.recovery_status?.rollback_blocked||this.rollbackUnconfirmed(i)))return;t==="native_reboot_host"&&(this.rebootAttempted=i.operation_id);let r={command:t,ownerId:i.operation_id};this.recoveryAction=r,t==="native_rollback_apply"&&(this.applyMessage=""),this.recoveryConfirm=null,this.pending=!0,this.invalidateResult(),this.error="";try{let n=await this.runCommand(t,{operation_id:i.operation_id,...t==="native_reboot_host"?{confirmed:!0}:{}});if(!this.recoveryActionCurrent(r)||n?.observerDetached)return;t!=="native_rollback_apply"&&(this.applyMessage=[n?.native_result?.message||n?.message||"Recovery command recorded",n?.native_result?.reason].filter(Boolean).join(" ")),this.showRollbackReceipt()}catch(n){if(!this.recoveryActionCurrent(r))return;t==="native_rollback_apply"&&this.rollbackReceipt?.settled&&this.rollbackReceipt.ownerId===r.ownerId||(this.error=n.message,this.recoveryError={action:r,message:n.message})}finally{this.recoveryActionCurrent(r)&&(this.pending=!1)}}applyTemplate(t){let e=this.applyReview,i=this.config?.apply_operation,r=e?.write_policy==="restore";return d`${this.rollbackReceipt?d`<p role="status" aria-live="polite" data-testid="native-rollback-status" data-status=${this.rollbackReceipt.kind}>${this.rollbackReceipt.message}</p>`:h}${this.result?d`<vaadin-button data-testid="native-review-apply" ?disabled=${t||this.dirty||!this.selectedFiles.size} @click=${()=>this.reviewApply()}>Review Apply</vaadin-button>`:h}
      ${e?d`<h3>${r?"Review exact historical Restore":"Review Apply to Home Assistant"}</h3>${r?d`<p>Historical target <code>${e.target_commit}</code></p>`:h}<p>${e.message}</p>${e.service_policy?d`<p data-testid="native-apply-lifecycle">${e.storage?"Stop Core, apply the exact reviewed .storage patch, check configuration, then start Core and verify readiness":"After validation: "+(e.service_policy.restart?"restart Core once and verify readiness":"use the reviewed reload policy")}. Recovery remains available if the outcome is uncertain.</p>`:h}<p>Source <code>${e.source}</code></p><pre>${e.patch||"Metadata only"}</pre>
        <pre>${this.applyAttributesText(e.attributes)}</pre><h4>Separate parent attribute group</h4><pre>${this.applyAttributesText(e.parent_changes)}</pre>
        <vaadin-checkbox label="Approve displayed parent attribute deltas and required new parent attributes" .checked=${this.applyParentsAck} ?disabled=${t} @change=${n=>this.setApplyAcknowledgement("applyParentsAck",n.target.checked,n.target)}></vaadin-checkbox>
        <vaadin-checkbox .label=${r?"Approve all exact historical file UID, GID and full modes":"Approve displayed file attribute deltas and required creation attributes"} .checked=${this.applyAck} ?disabled=${t} @change=${n=>this.setApplyAcknowledgement("applyAck",n.target.checked,n.target)}></vaadin-checkbox>
        <p>Backup admission: ${e.backup_status}</p>
        ${e.backup_warning?d`<vaadin-checkbox .label=${r?"Continue without a fresh backup for this exact Restore":"Continue without a fresh backup for this reviewed Apply"} .checked=${this.applyBackupAck} ?disabled=${t} @change=${n=>this.setApplyAcknowledgement("applyBackupAck",n.target.checked,n.target)}></vaadin-checkbox>`:h}
        <vaadin-button data-testid="native-confirm-apply" ?disabled=${t||e.file_metadata_required&&!this.applyAck||e.parent_required&&!this.applyParentsAck||e.backup_unavailable||e.backup_warning&&!this.applyBackupAck} @click=${()=>{!t&&this.applyReview&&(this.applyConfirmOpen=!0)}}>${r?"Confirm exact Restore":"Confirm Apply"}</vaadin-button>
        <vaadin-confirm-dialog .opened=${this.applyConfirmOpen} .header=${r?"Replace selected files exactly?":"Apply reviewed patch?"} .confirmText=${r?"Restore exact historical state":"Apply to Home Assistant"} cancel-button-visible @cancel=${()=>{this.applyConfirmOpen=!1,r&&this.chooseHistory(this.historyDiff?.commit)}} @confirm=${()=>this.confirmApply()}><p>${r?"Replace selected bytes, existence and required historical attributes. Newer selected edits are overwritten.":"Apply only this immutable patch and explicitly approved attributes."} ${e.storage?"Core is stopped before the recovery point is captured. Any selected change while stopping requires a new Review.":"A recovery point is captured first."} ${!e.storage&&e.service_policy?.restart?"Successful validation is followed by one Core restart; this replaces YAML and theme reloads.":""}</p></vaadin-confirm-dialog>`:h}
      ${i?d`<p>Native ${i.write_policy==="restore"?"exact Restore":"Apply"} ${i.phase}. Recovery is explicit; nothing repeats on reload.</p>
        ${i.storage?d`<p>Whole .storage recovery. Roll Back rewinds ALL storage changes since the stopped checkpoint, including credentials and integration settings. Core remains stopped. Private copies can enter whole-config backups. Stop/Start never repeat. Roll Back requires positively stopped Core and no pending Start; no automatic compensation. Stop: ${i.storage_lifecycle?.stop?.outcome||"no recorded request"}. Start: ${i.storage_lifecycle?.start?.outcome||"no recorded request"}. ${i.recovery_status?.reason||""}</p>`:h}
        <vaadin-button data-testid="native-inspect-apply" ?disabled=${this.pending||!i.available||!["connected","http"].includes(this.connection)} @click=${()=>this.resolveApply("native_inspect_apply")}>${i.write_policy==="restore"?"Inspect Restore":"Inspect Apply"}</vaadin-button>
        <vaadin-button data-testid="native-rollback-apply" ?disabled=${this.pending||this.rollbackUnconfirmed(i)||!i.available||i.recovery_status?.rollback_blocked||!["connected","http"].includes(this.connection)} @click=${()=>this.resolveApply("native_rollback_apply")}>Roll Back</vaadin-button>
        ${!i.storage&&i.lifecycle&&!["returned_success","returned_error","never_sent"].includes(i.lifecycle.outcome)?d`<p data-testid="native-calm-wait">Please allow Home Assistant time to recover. Last observed Core readiness: ${i.recovery_status?.core||"unknown"}. Elapsed: ${Math.max(0,300-this.recoveryRemaining(i))} seconds of the original 300-second wait. Original deadline: ${this.recoveryDeadline(i)}. No restart or reboot repeats automatically.</p><p>Restart response: ${i.lifecycle.outcome}. The original request is never repeated. ${i.recovery_status?.rollback_blocked?"Roll Back is blocked until a verified new host boot because the old restart could still execute.":""}</p>
          ${i.recovery_status?.reboot?d`<p>Host reboot attempt: ${i.recovery_status.reboot.outcome}. This attempt is consumed and will not repeat. ${!i.recovery_status.new_boot&&!["returned_error","never_sent"].includes(i.recovery_status.reboot.outcome)?"Core readiness cannot settle a possible host reboot; Verify waits for a positively new host boot.":""}</p>`:h}
          <vaadin-button data-testid="native-verify-apply" ?disabled=${this.pending||!i.available||!i.recovery_status?.verify_available||!["connected","http"].includes(this.connection)} @click=${()=>{!this.pending&&i.available&&i.recovery_status?.verify_available&&(this.recoveryConfirm="native_verify_apply")}}>Verify Apply</vaadin-button>
          <vaadin-button data-testid="native-reboot-host" ?disabled=${this.pending||this.rebootAttempted===i.operation_id||!i.available||!i.recovery_status?.reboot_available||this.recoveryRemaining(i)>0||!["connected","http"].includes(this.connection)} @click=${()=>{!this.pending&&i.available&&i.recovery_status?.reboot_available&&!this.recoveryRemaining(i)&&(this.recoveryConfirm="native_reboot_host")}}>${this.recoveryRemaining(i)>0?`Reboot HA (${this.recoveryRemaining(i)})`:"Reboot HA"}</vaadin-button>
          <vaadin-confirm-dialog .opened=${!!this.recoveryConfirm} .header=${this.recoveryConfirm==="native_reboot_host"?"Reboot Home Assistant host?":"Verify current Apply configuration?"} confirm-text="Confirm" cancel-button-visible @cancel=${()=>{this.recoveryConfirm=null}} @confirm=${()=>this.resolveApply(this.recoveryConfirm,!0)}><p>${this.recoveryConfirm==="native_reboot_host"?"Send one non-forced host reboot request. This interrupts Home Assistant and the other Apps on this host. The original recovery point remains. A lost response never enables a retry.":"Verify current selected files, attributes, Home Assistant configuration and readiness. This does not prove the original restart outcome or count. A late same-boot restart cannot be ruled out."}</p></vaadin-confirm-dialog>`:h}
        ${!i.storage&&!i.app_service&&(!i.lifecycle||["returned_success","returned_error","never_sent"].includes(i.lifecycle.outcome))?d`<vaadin-button data-testid="native-leave-apply" ?disabled=${this.pending||!i.available||!["connected","http"].includes(this.connection)} @click=${()=>this.resolveApply("native_leave_apply")}>Leave as Is</vaadin-button>`:h}`:h}
      ${this.applyMessage&&this.applyMessage!==this.rollbackReceipt?.message?d`<p role="status">${this.applyMessage}</p>`:h}`}saveTemplate(t){let e=this.saveReview;return d`${this.config?.save_operation?d`<p role="status">${this.config.save_operation.phase==="recovery_required"?"Native Save publication is fenced. Inspect checks evidence and never retries publication.":"Save is running. Other actions remain disabled."}</p><vaadin-button data-testid="native-inspect-save" ?disabled=${this.pending||!this.config.save_operation.inspect_available||!["connected","http"].includes(this.connection)} @click=${()=>this.inspectSave()}>Inspect Save publication</vaadin-button>`:h}
      ${this.saveMessage?d`<p role="status" data-testid="native-save-message">${this.saveMessage}</p>`:h}
      ${this.result?d`<vaadin-text-field label="Commit subject" .value=${this.saveSubject} ?disabled=${t} @value-changed=${i=>{this.saveSubject!==i.detail.value&&(this.saveSubject=i.detail.value,this.saveReview=null)}}></vaadin-text-field>
        <vaadin-button data-testid="native-review-save" ?disabled=${t||this.dirty} @click=${()=>this.reviewSave()}>Review Save</vaadin-button>`:h}
      ${e?d`<section data-testid="native-save-review"><h3>Review Save to Git</h3><p>Source <code>${e.source}</code>, branch <code>${e.branch}</code></p><p>Commit subject: ${e.subject}</p>
        <p>Only these selected files and the exact reviewed controls enter Git. Save never writes live Home Assistant files.</p>
        ${e.files.map(i=>d`<vaadin-details opened><vaadin-details-summary slot="summary">${i.path}</vaadin-details-summary><p>${this.metadataText(i.metadata)}</p><pre>${i.patch||"No content patch; file attributes are reviewed above."}</pre></vaadin-details>`)}
        <h4>Shared parent metadata changes</h4><p>These directory attributes are shared history observations, separate from file choices.</p>
        ${e.parent_changes.map(i=>d`<p><code>${i.path}</code>: ${this.metadataText(i)}</p>`)}
        ${e.parent_changes.length||e.parent_required?d`<vaadin-checkbox label="Include these shared parent attributes" .checked=${this.parentsAck} ?disabled=${t} @change=${i=>this.setSaveAcknowledgement("parents",i.target.checked,i.target)}></vaadin-checkbox><p>${e.parent_required?"Required: selected files need new parent records.":"Optional: leaving unchecked preserves historical parent attributes."}</p>`:d`<p>No parent attribute changes.</p>`}
        ${e.scope_changed?d`<h4>Atomic folder configuration and index-only exclusions</h4><p>These removals leave live files untouched.</p>${e.exclusions.map(i=>d`<p>Remove from Git index: <code>${i}</code></p>`)}
          <vaadin-checkbox label="Approve this complete folder/control and exclusion group" .checked=${this.scopeAck} ?disabled=${t} @change=${i=>this.setSaveAcknowledgement("scope",i.target.checked,i.target)}></vaadin-checkbox>
          <vaadin-details><vaadin-details-summary slot="summary">Exact folder control before / after</vaadin-details-summary><pre>${e.previous_scope_document||"No previous control document."}</pre><pre>${e.scope_document}</pre></vaadin-details>`:h}
        ${e.ambiguous_preserved.length?d`<p>Unproven old ownership: these repository entries are preserved.</p>${e.ambiguous_preserved.map(i=>d`<p><code>${i}</code></p>`)}`:h}
        <vaadin-details><vaadin-details-summary slot="summary">Exact permissions control before / after</vaadin-details-summary><pre>${e.previous_permissions||"No historical numeric metadata."}</pre><pre>${this.parentsAck?e.permissions_with_parents:e.permissions_preserved||"Parent acknowledgement required before this manifest can be saved."}</pre></vaadin-details>
        <vaadin-button data-testid="native-confirm-save" ?disabled=${t||e.parent_required&&!this.parentsAck||e.scope_changed&&!this.scopeAck} @click=${()=>{this.saveConfirmOpen=!0}}>Confirm Save to Git</vaadin-button>
      </section>`:h}
      <vaadin-confirm-dialog .opened=${this.saveConfirmOpen&&!t} header="Publish reviewed Save?" confirm-text="Save to Git" cancel-button-visible @confirm=${()=>this.confirmSave()} @cancel=${()=>{this.saveConfirmOpen=!1}}><p>Publish only the selected files and exact reviewed control groups to ${e?.branch||""}?</p><p>${e?.subject||""}</p><p>Live Home Assistant files remain unchanged.</p></vaadin-confirm-dialog>`}folderRows(t="root"){let e=this.blocked||this.pending;return(this.folders[t]||[]).map(i=>d`<div class="folder" data-path=${i.path}>
      <vaadin-button theme="tertiary small" ?disabled=${e||!i.selectable} @click=${async()=>{let r=!this.expanded[i.path];this.expanded={...this.expanded,[i.path]:r},r&&!this.folders[i.path]&&await this.loadFolders(i.path)}} aria-label=${`Expand ${i.path}`}>${this.expanded[i.path]?"\u25BE":"\u25B8"} ${i.path}</vaadin-button>
      <vaadin-checkbox .label=${`Select recursively: ${i.path}`} .checked=${this.folderState(i.path).checked} .indeterminate=${this.folderState(i.path).indeterminate} ?disabled=${e||!i.selectable}
        @change=${r=>{let n=this.folderState(i.path).indeterminate?!0:r.target.checked;r.target.checked=n,r.target.indeterminate=!1,this.toggleFolder(i.path,n)}}></vaadin-checkbox>
      ${i.reason?d`<span>${i.reason}</span>`:h}
      ${this.expanded[i.path]?d`<div class="children">${this.folderRows(i.path)}</div>`:h}
    </div>`)}render(){let t=this.blocked||this.pending;return d`<h2>Native Git Preview</h2><p>Choose actual folders, confirm the configuration, then compare Git source → current live bytes. Review Save can publish your explicitly confirmed choices. Review Apply uses the selected live-to-Git patch. Stop-dependent paths remain unqualified.</p>
      <p class="muted">Refresh Git Source explicitly fetches and prepares the ordinary index. Preview reads prepared state only.</p>
      <div class="actions"><vaadin-button data-testid="native-prepare" ?disabled=${t} @click=${()=>this.act("native_prepare")}>Refresh Git Source</vaadin-button></div>
      <p>Source: <code>${this.config?.source||"Refresh Git Source required"}</code></p>
      <div data-testid="native-folders">${this.folderRows()}</div>
      <p>Include: <code>${this.draft.include.join(", ")||"(none)"}</code><br>Exclude: <code>${this.draft.exclude.join(", ")||"(none)"}</code></p>
      <div class="actions"><vaadin-button data-testid="native-confirm" ?disabled=${t} @click=${()=>{this.confirmOpen=!0}}>Confirm Selection</vaadin-button>
      <vaadin-button data-testid="native-preview" ?disabled=${t||this.dirty||!this.config?.confirmed||!this.config?.prepared} @click=${()=>this.act("native_preview")}>Git Preview</vaadin-button></div>
      <p role="status">${this.pending?"Native operation running\u2026":this.dirty?"Draft changed. Confirm Selection before Preview.":this.config?.confirmed?"Folder configuration confirmed.":"Select folders and confirm before Preview."}</p>
      ${this.error||this.config?.error?d`<p role="alert" class="error">${this.error||this.config.error}</p>`:h}
      ${this.result?d`<section data-testid="native-result"><h3>Git source → current live bytes</h3><p><code>${this.result.source}</code></p><p>${this.result.normalization}</p>
        <p>Git directory: <code>${this.result.mapping.git_dir}</code><br>Live root: <code>${this.result.mapping.worktree}</code></p>
        <h4>Ignore policy</h4>${this.result.policies.length?this.result.policies.map(e=>d`<p><code>${e.path}</code>: ${e.status} (${e.source})</p>`):d`<p>No source .gitignore entries.</p>`}
        ${[...this.result.blocked,...this.result.issues].map(e=>d`<p><code>${e.path}</code>: ${e.reason}${e.policy?` (${e.policy}:${e.line} ${e.pattern})`:""}</p>`)}
        <h4>Files</h4><p role="status" data-testid="native-selected-count">Selected files: ${this.selectedFiles.size} / ${this.result.patches.length}</p>
        <p class="muted">File choices stay on this page until Review Save; only a separate explicit confirmation authorizes publication. All file and parent evidence remains visible. Raw Git patch records exact line and end-of-file details; Git normalization applies.</p>
        ${this.fileRows()}
      </section>`:h}
      ${this.historyTemplate(t)}${this.saveTemplate(t)}${this.applyTemplate(t)}
      <vaadin-confirm-dialog .opened=${this.confirmOpen&&!t} header="Confirm folder configuration" confirm-text="Confirm Selection" cancel-button-visible @confirm=${()=>this.act("native_confirm_selection")} @cancel=${()=>{this.confirmOpen=!1}}><p>Include recursively: ${this.draft.include.join(", ")||"(none)"}</p><p>Exclude recursively: ${this.draft.exclude.join(", ")||"(none)"}</p><p>This stores folder configuration only.</p></vaadin-confirm-dialog>`}};customElements.define("ha-ops-native-preview",Ii);var Ri=class extends _{static properties={connection:{type:String},revision:{type:Number},state:{type:Object},view:{type:Object},confirmOpen:{type:Boolean},confirmMessage:{type:String},clientVersion:{type:String},backendVersion:{type:String},versionMismatchOpen:{type:Boolean},acceptedCommandId:{type:String},uncertainCommandId:{type:String},clientError:{type:String},rollbackReceipt:{attribute:!1}};static styles=m`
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
  `;constructor(){super(),this.connection="connecting",this.revision=0,this.state={},this.view={},this.confirmOpen=!1,this.confirmMessage="",this.clientVersion=Y(window.__HA_OPS_BOOT_VERSION__)?String(window.__HA_OPS_BOOT_VERSION__):null,this.backendVersion=this.clientVersion,this.acknowledgedBackendVersion=null,this.versionMismatchOpen=!1,this.socket=null,this.pending=new Map,this.nextRequestId=1,this.reconnectTimer=null,this.httpPollTimer=null,this.reconnectStableTimer=null,this.reconnectDelayMs=1200,this.replayPending=!0,this.queuedFrames=[],this.shouldReconnect=!1,this.acceptedCommandId=null,this.uncertainCommandId=null,this.commandIntent=null,this.rollbackRequest=null,this.rollbackReceipt=null,this.clientError=""}connectedCallback(){super.connectedCallback(),this.directMode=window.haOpsDirect===!0,this.shouldReconnect=!0,this.connect(),window.__HA_OPS_ENABLE_TEST_HOOKS__===!0&&(window.__haOpsTestCloseWs=()=>this.socket?.close())}disconnectedCallback(){this.reconnectTimer&&clearTimeout(this.reconnectTimer),this.httpPollTimer&&clearTimeout(this.httpPollTimer),this.reconnectStableTimer&&clearTimeout(this.reconnectStableTimer),this.shouldReconnect=!1,this.httpReadEpoch=(this.httpReadEpoch||0)+1,this.httpReadController?.abort(),this.rollbackRequest?.resolveJournal?.({observerDetached:!0}),this.forgetCommandIntent(),this.socket&&this.socket.close(),super.disconnectedCallback()}createRenderRoot(){return this}updated(){this.resizeObserver||this.observeLayout()}actionButton(t,e,{disabled:i=!1,confirm:r="",payload:n={},theme:o="secondary"}={}){return d`<vaadin-button theme=${o} ?disabled=${i||!!(this.directMode&&!Er.has(t))}
      @click=${()=>this.issue(t,n,r)}>${e}</vaadin-button>`}issue(t,e={},i=""){if(i){this.confirmCommand={command:t,payload:e},this.confirmMessage=i,this.confirmOpen=!0;return}let r=new URL(t.replaceAll("_","-"),q()).href;this.dispatchCommand(t,r,e).catch(n=>this.handleCommandError(n))}mutationBlocked(){return!!(this.commandIntent||this.acceptedCommandId||this.uncertainCommandId)||this.replayPending||!["connected","http"].includes(this.connection)||this.isRunning()||!!this.state.active_operation||!!(this.state.deleted_devices_recovery_phase&&this.state.deleted_devices_recovery_phase!=="none")||!!this.state.docker_build_cache_prune_fence}gitAccessBlocked(){return this.directMode||this.mutationBlocked()||!!this.state.deleted_devices_pending_confirmation||this.versionMismatchOpen}renderGitAccess(){let t=this.view.git_access||{},e=t.mode||"none",i=e==="manual"?"notice.git_auth_manual":e==="generated"?"notice.git_auth_generated":"notice.git_auth_no_key",r=t.uses_ssh?e==="none"?"notice.git_auth_ssh_hint":"":"notice.git_auth_non_ssh";return d`<section class="card wide" data-testid="git-access-section">
      <h2>${y("heading.git_access")}</h2>
      <p>${y(i)}</p>
      ${r?d`<p>${y(r)}</p>`:h}
      <div class="actions"><div class="action-row">${this.actionButton("generate_key",y(e==="generated"?"action.regenerate_deploy_key":"action.generate_deploy_key"),{disabled:this.gitAccessBlocked()})}</div></div>
      ${e==="generated"?d`<p>${y("notice.git_auth_generated_hint")}</p>
        <pre>${t.public_key||""}</pre>`:h}
    </section>`}render(){if(!Object.keys(this.view||{}).length)return d`<main><section class="card wide" role="status"><h1>HA Ops</h1><p>${this.clientError||"Loading\u2026"}</p></section></main>`;let t=this.mutationBlocked(),e=!!this.state.deleted_devices_pending_confirmation,i=t||e||this.directMode,r=e?"pending decision":this.state.last_status||"idle",n=this.connection==="unknown"?"unknown":r==="success"?p.statusDone||"done":r;return d`
      <main>
        <ha-ops-native-preview .refreshState=${()=>this.loadHttpBaseline()} .rollbackReceipt=${this.rollbackReceipt} .backendVersion=${this.backendVersion} .config=${this.view.native} .blocked=${i} .connection=${this.connection} .runCommand=${async(o,a)=>{let l=await this.dispatchCommand(o,new URL(o.replaceAll("_","-"),q()).href,a);return l?.view&&this.applyBaseline(l),l}}></ha-ops-native-preview>
        <div class="top-grid">
          <section class="card control-card">
            <div class="title-row"><h1>${y("title.site")}</h1><div class="header-badges">
              <ha-ops-status-badge .severity=${r} .label=${n} data-status-code=${r} data-connection-state=${this.connection} data-testid="status-badge"></ha-ops-status-badge>
              <ha-ops-status-badge severity="version" .label=${this.backendVersion||""} data-testid="version-badge"></ha-ops-status-badge>
            </div></div>
            <p>Review and publish selected changes with the native Git workflow.</p>
            <dl>
              <dt>${y("field.branch")}</dt><dd><code>${this.view.branch||""}</code></dd>
              <dt>${y("field.auth_mode")}</dt><dd>${this.view.auth_mode||""}</dd>
              <dt>${y("field.last_run")}</dt><dd>${this.view.display_times?.last_run_at||this.state.last_run_at||""}</dd>
            </dl>
            <p id="client-status" class="client-status" role="status">${this.clientError}</p>
            <div class="actions">
              <section class="action-section"><h2>${y("heading.disk_usage")}</h2><div class="action-row">
                ${this.actionButton("disk_usage",y("action.check_disk_usage"),{disabled:i})}
                ${this.actionButton("docker_build_cache_prune",y("action.clear_docker_build_cache"),{disabled:i||!this.view.docker_build_cache?.available,confirm:y("confirm.docker_build_cache_prune")})}
              </div></section>
              ${this.view.docker_build_cache?.available?this.state.docker_build_cache_prune_fence?d`<p class="muted" role="status">${y("docker_prune.disabled.fence")}</p>`:h:d`<p class="muted" role="status">${this.view.docker_build_cache?.reason||""} ${this.view.docker_build_cache?.remedy||""}</p>`}
              <section class="action-section"><h2>${y("heading.deleted_devices")}</h2><div class="action-row">
                ${this.actionButton("deleted_devices_preview",y("action.check_deleted_devices"),{disabled:i})}
              </div></section>
              <section class="action-section"><h2>${y("heading.retained_devices")}</h2><div class="action-row">
                ${this.actionButton("retained_devices_preview",y("action.check_retained_devices"),{disabled:i})}
              </div></section>
            </div>
          </section>
          <section class="card details-card"><div class="details-header"><h2>${y("heading.log")}</h2></div>
            <ha-ops-log .journal=${this.view.native?.apply_operation?.journal||this.view.native?.apply_status?.journal||[]} .operation=${this.view.native?.apply_operation} .connection=${this.connection} .csrf=${this.directCsrf} .lines=${[...this.state.last_details||[],...this.view.native?.apply_status?.message?[this.view.native.apply_status.message]:[],...this.state.last_message&&this.state.last_details?.at(-1)!==this.state.last_message?[this.state.last_message]:[]]} .status=${this.state.last_status||"idle"}></ha-ops-log>
          </section>
        </div>
        ${this.state.active_operation?.phase==="recovery_required"?d`
          <section class="card wide" role="alert" data-testid="operation-recovery">
            <h2>${y("heading.manual_recovery")}</h2>
            <p>${y("notice.operation_uncertain").replace("{command}",this.state.active_operation.command||"Operation")}</p>
            <p>${this.state.active_operation.evidence?.guidance||this.state.active_operation.message||y("notice.inspect_affected_state")}</p>
            ${this.state.active_operation.evidence?.kind?d`<p>${y("recovery.observed_kind",{kind:this.state.active_operation.evidence.kind.replaceAll("_"," ")})}</p>`:h}
            ${Number.isInteger(this.state.active_operation.evidence?.observed_path_count)?d`
              <p>${y("recovery.observed_paths",{count:this.state.active_operation.evidence.observed_path_count})}</p>`:h}
            ${typeof this.state.active_operation.evidence?.refs_match_pre=="boolean"?d`
              <p>${y("recovery.pre_refs_match",{value:y(this.state.active_operation.evidence.refs_match_pre?"text.yes":"text.no")})}</p>`:h}
            ${this.state.active_operation.evidence?.optional_snapshot_recorded?d`
              <p>${y("recovery.snapshot_available",{value:y(this.state.active_operation.evidence.optional_snapshot_available?"text.yes":"text.no")})}</p>`:h}
            ${this.state.active_operation.evidence?.affected_targets?.length?d`
              <p>${y("label.affected_targets").replace("{targets}",this.state.active_operation.evidence.affected_targets.join(", "))}</p>`:h}
          </section>`:h}
        ${this.view.docker_prune_recovery&&this.view.docker_prune_recovery.kind!=="idle"?d`
          <section class="card wide" role="alert" data-testid="docker-prune-recovery">
            <h2>${y("heading.disk_usage")}</h2>
            <p>${this.view.docker_prune_recovery?.kind==="corrupt"?y("message.docker_prune_ambiguity_corrupt"):this.view.docker_prune_recovery?.phase==="accepted"?y("message.docker_prune_phase_accepted"):this.view.docker_prune_recovery?.phase==="dispatching"?y("message.docker_prune_phase_dispatching"):y("message.docker_prune_ambiguity_valid")}</p>
            ${this.view.docker_prune_recovery?.phase==="resolution_required"?this.actionButton("docker_build_cache_prune_resolve",y("action.acknowledge_docker_prune"),{disabled:this.directMode||!!(this.acceptedCommandId||this.uncertainCommandId||this.replayPending)||!["connected","http"].includes(this.connection),payload:this.view.docker_prune_recovery.kind==="corrupt"?{mode:"corrupt",recovery_token:this.view.docker_prune_recovery.recovery_token}:{mode:"operation",operation_id:this.view.docker_prune_recovery.operation_id}}):h}
          </section>`:h}
        <div id="reactive-previews" data-testid="reactive-previews">${this.previewTemplate()}</div>
        ${this.renderGitAccess()}
        <section class="card wide"><h2>Direct HTTPS recovery</h2>
          ${this.directMode?d`<p>Recovery transport only. Normal Git and tool actions are disabled. Reload obtains a fresh protected session; commands never replay.</p>`:d`<p>${this.view.direct_access?.message||"Previously authorized browsers can use configured HTTPS recovery while Core is unavailable."}</p><vaadin-button data-testid="direct-allow-browser" ?disabled=${!this.view.direct_access?.available||this.directBusy} @click=${this.allowDirectBrowser}>Allow this browser</vaadin-button>`}
        </section>
      </main>
      <vaadin-confirm-dialog
        .opened=${this.confirmOpen}
        .message=${this.confirmMessage}
        .confirmText=${p.confirm}
        cancel-button-visible
        @confirm=${this.confirmMutation}
        @cancel=${()=>{this.confirmOpen=!1,this.confirmCommand=null}}
      ></vaadin-confirm-dialog>
      <vaadin-confirm-dialog
        class="version-mismatch"
        .opened=${this.versionMismatchOpen}
        .header=${p.versionMismatchTitle||"New HA Ops Version Available"}
        .message=${this.versionMismatchMessage()}
        .confirmText=${p.reloadHaOps||"Reload HA Ops"}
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
          ${p.acknowledgeRisksContinue||"Acknowledge Risks & Continue"}
        </vaadin-button>
      </vaadin-confirm-dialog>
    `}observeLayout(){let t=this.querySelector(".control-card"),e=this.querySelector(".details-card");if(!t||!e)return;let i=()=>{Math.abs(t.getBoundingClientRect().top-e.getBoundingClientRect().top)<2?e.style.setProperty("--details-card-height",`${t.getBoundingClientRect().height}px`):e.style.removeProperty("--details-card-height")};this.resizeObserver=new ResizeObserver(i),this.resizeObserver.observe(t),window.addEventListener("resize",i),i()}confirmMutation=()=>{let t=this.confirmCommand;this.confirmOpen=!1,this.confirmCommand=null,t&&this.issue(t.command,t.payload)};async allowDirectBrowser(){this.directBusy=!0,this.requestUpdate();let t;try{if(t=window.open("about:blank","_blank"),!t)throw Error("Popup blocked");t.opener=null;let e=t.document.createElement("meta");e.name="referrer",e.content="no-referrer",t.document.head.append(e)}catch{t&&!t.closed&&t.close(),this.clientError="Allow popups, then explicitly allow this browser again.",this.directBusy=!1,this.requestUpdate();return}try{let e=await fetch(new URL("api/direct-access/setup",q()),{cache:"no-store"}),i=await e.json();if(!e.ok||!i.ok)throw Error(i.message||"HTTPS recovery unavailable.");let r=await fetch(new URL("api/direct-access/allow",q()),{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({nonce:i.nonce,address:i.origin})}),n=await r.json();if(!r.ok||!n.ok)throw Error(n.message||"Browser authorization refused.");if(t.closed)throw Error("The recovery window was closed; explicitly allow this browser again.");t.location.replace(n.url)}catch(e){t.close(),this.clientError=e.message}finally{this.directBusy=!1,this.requestUpdate()}}async dispatchCommand(t,e,i={}){if(this.directMode&&!Er.has(t))throw new Error("Direct HTTPS permits existing recovery only.");if(this.commandIntent||t==="generate_key"&&this.gitAccessBlocked())return;let r={command_id:_o(),command:t,generation:Number(this.state.operation_generation||0),payload:structuredClone(i)},n={id:r.command_id,generation:r.generation,command:t,sent:!1,recordSeen:!1};t==="native_rollback_apply"&&(n.ownerId=i.operation_id,n.journalPromise=new Promise(a=>{n.resolveJournal=a}),this.rollbackRequest=n,this.updateRollbackReceipt()),this.commandIntent=n,this.requestUpdate();let o=!1;try{let a=this.socket,l=t==="native_preview"||t==="native_review_apply";if(!l&&Sr.has(t)&&a&&a.readyState===window.WebSocket.OPEN&&!this.replayPending){let g=String(this.nextRequestId++),b=new Promise((be,Re)=>this.pending.set(g,{resolve:be,reject:Re,sent:!1,commandId:r.command_id})),$=this.pending.get(g);a.send(JSON.stringify({id:g,...r})),n.sent=!0,$.sent=!0;let A=await this.waitForRollbackJournal(n,b);if(A.observerDetached)return A;if(this.provenRollbackRefusal(n,A,A.status)&&(n.definitiveRefusal=A.message),!A.ok)throw o=!0,new Error(A.message||"Command rejected");return this.commandIntent===n&&(this.acceptedCommandId=r.command_id),this.reconcileAcceptedCommand(),this.requestUpdate(),co.has(t)&&await this.pollCommandState(r.command_id),A}if(!l&&Sr.has(t)&&a&&a.readyState!==window.WebSocket?.CLOSED)throw new Error("Connection state is unknown; the command was not retried.");n.sent=!0;let c,f=fetch(e,{method:"POST",headers:{Accept:"application/json","Content-Type":"application/json","X-Requested-With":"fetch",...this.directMode?{"X-CSRF-Token":this.directCsrf||""}:{}},body:JSON.stringify(r)}).then(async g=>{c=g.status;let b=await g.json();return g.ok?b:{...b,ok:!1}}),u=await this.waitForRollbackJournal(n,f);if(u.observerDetached)return u;if(this.provenRollbackRefusal(n,u,c)&&(n.definitiveRefusal=u.message),!u.ok)throw o=!0,new Error(u.message||"Command rejected");return this.commandIntent===n&&(this.acceptedCommandId=r.command_id),this.reconcileAcceptedCommand(),this.requestUpdate(),t!=="native_rollback_apply"&&!u.journal_receipt&&await this.pollHttpCommand(r.command_id),u}catch(a){let l=this.commandIntent===n;if(t==="native_rollback_apply"&&n.sent){let c=Mr(this.state,this.view.native,n);if(c?.settled)return this.rollbackJournalResult(c);if(n.transportError=a.message,n.definitiveRefusal&&!Object.hasOwn(this.state.command_records||{},n.id)){let f=this.updateRollbackReceipt();if(f?.settled)return this.rollbackJournalResult(f)}throw this.rollbackRequest===n&&(this.uncertainCommandId=n.id,this.scheduleHttpPoll(0)),a}throw!n.sent||o?(!n.sent&&this.rollbackRequest===n&&(this.rollbackRequest=null,this.updateRollbackReceipt()),l&&(this.commandIntent=null),this.acceptedCommandId===n.id&&(this.acceptedCommandId=null),this.uncertainCommandId===n.id&&(this.uncertainCommandId=null),this.reconcileAcceptedCommand(),this.requestUpdate()):l&&(this.uncertainCommandId=n.id,this.reconcileAcceptedCommand(),this.requestUpdate()),a}}provenRollbackRefusal(t,e,i){if(t.command!=="native_rollback_apply"||i!==409||e?.status!==409||e?.ok!==!1||e.schema_version!==1||typeof e.message!="string"||!e.message.trim())return!1;let r=e.unclaimed_rollback,n=e.state;return!!(r&&Object.keys(r).sort().join(",")==="command,command_id,generation,operation_id,state_revision"&&Number.isSafeInteger(r.generation)&&r.generation>=0&&r.command==="native_rollback_apply"&&r.command_id===t.id&&r.operation_id===t.ownerId&&r.generation===t.generation&&Number.isSafeInteger(r.state_revision)&&r.state_revision>=0&&r.state_revision===n?.state_revision&&n?.command_records&&typeof n.command_records=="object"&&!Array.isArray(n.command_records)&&!Object.hasOwn(n.command_records,t.id)&&!Object.hasOwn(this.state.command_records||{},t.id))}rollbackJournalResult(t){return{ok:t.kind==="completed",message:t.message,native_result:{message:t.message},journal_receipt:t}}updateRollbackReceipt(){let t=this.rollbackRequest;this.rollbackReceipt=Mr(this.state,this.view.native,t),t?.definitiveRefusal&&!Object.hasOwn(this.state.command_records||{},t.id)&&this.rollbackReceipt?.kind==="unknown"&&(this.rollbackReceipt={commandId:t.id,ownerId:t.ownerId,kind:"failed",message:t.definitiveRefusal,settled:!0});let e=(this.state.active_operation?.command==="native_apply"?this.state.active_operation.command_id:this.view.native?.apply_operation?.operation_id)||this.view.native?.apply_status?.command_id;t&&e&&e!==t.ownerId&&(t.superseded=!0);let i=this.rollbackReceipt;return t&&i&&!i.settled&&Object.hasOwn(this.state.command_records||{},t.id)&&(t.definitiveRefusal=null,t.observationSettled=!1,t.sent&&!t.superseded&&(this.acceptedCommandId=t.id)),t&&i?.settled&&i.commandId===t.id&&i.ownerId===t.ownerId&&(t.observationSettled=!0,this.commandIntent===t&&(this.commandIntent=null),this.acceptedCommandId===t.id&&(this.acceptedCommandId=null),this.uncertainCommandId===t.id&&(this.uncertainCommandId=null),!this.httpAuthorizationFailed&&(this.clientError===t.transportError||this.clientError===this.rollbackObservationError)&&(this.clientError=""),t.resolveJournal?.(this.rollbackJournalResult(i))),i}waitForRollbackJournal(t,e){return t.command!=="native_rollback_apply"?e:(this.scheduleHttpPoll(0),Promise.race([e,t.journalPromise]))}async pollHttpCommand(t){await this.pollCommandState(t),(!this.socket||this.socket.readyState!==window.WebSocket.OPEN)&&this.setConnection("http")}async pollCommandState(t,e=1e4,i=100){let r=Date.now()+e;for(;Date.now()<r;){let n=await fetch("api/v1/state");if(!n.ok)throw new Error("Could not refresh HA Ops state.");this.applyBaseline(await n.json());let o=this.state.command_records?.[t]?.status;if(o==="terminal")return;if(o==="failed_unknown")throw new Error("Command outcome is unknown.");await new Promise(a=>setTimeout(a,i))}throw new Error("Command did not finish before the HTTP fallback timeout.")}connect(){if(this.directMode){this.socket=null,Promise.resolve(window.haOpsBootstrap).then(()=>this.loadHttpBaseline());return}if(this.reconnectTimer&&clearTimeout(this.reconnectTimer),this.reconnectTimer=null,this.setConnection("connecting"),this.replayPending=!0,typeof window.WebSocket!="function"){this.socket=null,this.loadHttpBaseline();return}let t=new WebSocket(bo());this.socket=t,t.addEventListener("open",()=>{this.setConnection("replaying"),t.send(JSON.stringify({id:String(this.nextRequestId++),command:"replay"}))}),t.addEventListener("message",e=>this.receive(JSON.parse(e.data))),t.addEventListener("close",()=>{if(!this.shouldReconnect)return;this.setConnection("reconnecting"),this.reconnectStableTimer&&clearTimeout(this.reconnectStableTimer);for(let i of this.pending.values())i.sent&&(this.uncertainCommandId=i.commandId),i.reject(new Error(i.sent?"Command outcome is unknown after disconnect.":"WebSocket unavailable."));this.pending.clear();let e=this.reconnectDelayMs;this.reconnectDelayMs=Math.min(this.reconnectDelayMs*2,3e4),this.reconnectTimer=setTimeout(()=>this.connect(),e)})}async loadHttpBaseline(){if(this.httpReadPromise)return this.httpReadPromise;if(!this.shouldReconnect||this.httpAuthorizationFailed)return;let t=this.httpReadEpoch,e=new AbortController;this.httpReadController=e;let i=!this.directMode&&this.socket?.readyState===window.WebSocket.OPEN&&this.connection==="connected"&&!this.replayPending,r=setTimeout(()=>e.abort(),5e3);return this.httpReadPromise=(async()=>{await Promise.resolve();try{if(this.directMode&&!this.directCsrf){let a=await fetch(new URL("api/session",q()),{cache:"no-store",signal:e.signal});if([401,403].includes(a.status))throw this.httpAuthorizationFailed=!0,new Error("Authorization required. Allow this browser from Home Assistant again.");if(!a.ok)throw new Error("Could not refresh the protected browser session.");let l=await a.json();if(typeof l.csrf!="string"||!l.csrf)throw new Error("Protected browser session is unavailable.");if(!this.shouldReconnect||t!==this.httpReadEpoch)return;this.directCsrf=l.csrf}let n=await fetch(new URL("api/v1/state",q()),{cache:"no-store",signal:e.signal});if(n.status===401||n.status===403)throw this.httpAuthorizationFailed=!0,new Error("Authorization required. Allow this browser from Home Assistant again.");if(!n.ok)throw new Error("Could not refresh HA Ops state.");let o=await n.json();if(!this.shouldReconnect||t!==this.httpReadEpoch||!this.applyBaseline(o))return;(this.directMode||!this.socket||this.socket.readyState!==window.WebSocket.OPEN)&&(this.replayPending=!1,this.setConnection("http"))}catch(n){if(!this.shouldReconnect||t!==this.httpReadEpoch)return;this.rollbackObservationError=n.message,i&&this.socket?.readyState===window.WebSocket.OPEN&&!this.httpAuthorizationFailed?(this.clientError=n.message,this.requestUpdate()):this.markUnknown(n),this.rollbackReceipt&&!this.rollbackReceipt.settled&&(this.rollbackReceipt={...this.rollbackReceipt,kind:"unknown",message:this.httpAuthorizationFailed?n.message:"Roll Back outcome is unconfirmed. Checking the stored outcome; the request is not repeated."})}finally{clearTimeout(r),this.httpReadController===e&&(this.httpReadController=null),this.httpReadPromise=null,this.scheduleHttpPoll()}})(),this.httpReadPromise}scheduleHttpPoll(t=2e3){if(this.httpPollTimer&&clearTimeout(this.httpPollTimer),this.httpPollTimer=null,!this.shouldReconnect||this.httpAuthorizationFailed)return;let e=this.rollbackRequest&&!this.rollbackRequest.observationSettled&&!this.rollbackRequest.superseded;!this.directMode&&this.socket?.readyState===window.WebSocket.OPEN&&!e||(this.httpPollTimer=setTimeout(()=>{this.httpPollTimer=null,this.loadHttpBaseline()},t))}receive(t){if(t.type==="ready"||t.type==="replay"){if(!this.applyBaseline(t))return;this.replayPending=!1,this.setConnection("connected"),this.reconnectStableTimer&&clearTimeout(this.reconnectStableTimer),this.reconnectStableTimer=setTimeout(()=>{this.reconnectDelayMs=1200,this.reconnectStableTimer=null},1e4);for(let e of this.queuedFrames.splice(0))this.receive(e);return}if(this.replayPending&&["state_patch","log_line","command_status"].includes(t.type)){this.queuedFrames.push(t);return}if(t.type==="state_patch"&&this.applyPatch(t),t.type==="state"&&this.applyBaseline(t),t.type==="result"&&t.id&&this.pending.has(t.id)){let e=this.pending.get(t.id);this.pending.delete(t.id),e.resolve(t)}}applyBaseline(t){if(!t.state)return!1;if(t.schema_version!==1)return this.markUnknown(new Error("Incompatible HA Ops response; reload the page.")),!1;let e=Number(t.revision??t.state_revision??t.state.state_revision??0);return!Number.isSafeInteger(e)||e<0?(this.markUnknown(new Error("Invalid HA Ops state revision; reload the page.")),!1):e<this.revision?!1:(p=Object.fromEntries(Object.entries($r).map(([i,r])=>[i,t.text?.[r]||r])),p.catalog=t.text||{},this.view=t.view||{},!this.clientVersion&&Y(t.backend_version)&&(this.clientVersion=String(t.backend_version)),this.observeBackendVersion(t.backend_version),this.state=Ir(structuredClone(t.state)),!this.httpAuthorizationFailed&&(!this.rollbackRequest||this.clientError===this.rollbackRequest.transportError||this.clientError===this.rollbackObservationError)&&(this.clientError=""),this.reconcileAcceptedCommand(),this.revision=e,!0)}applyPatch(t){if(t.schema_version!==1){this.markUnknown(new Error("Incompatible HA Ops response; reload the page."));return}this.observeBackendVersion(t.backend_version);let e=Number(t.base_revision),i=Number(t.revision);if(!(i<=this.revision)){if(e!==this.revision){this.replayPending=!0,this.setConnection("replaying"),this.socket?.send(JSON.stringify({id:String(this.nextRequestId++),command:"replay"}));return}this.state=Ir({...this.state,...t.patch||{}}),t.view&&(this.view=t.view),this.reconcileAcceptedCommand(),t.text&&(p=Object.fromEntries(Object.entries($r).map(([r,n])=>[r,t.text[n]||n])),p.catalog=t.text),this.revision=i}}observeBackendVersion(t){if(Y(t)&&Y(this.backendVersion)&&String(t)!==this.backendVersion&&this.forgetCommandIntent(),!Y(t)||!Y(this.clientVersion)){this.backendVersion=Y(t)?String(t):this.backendVersion,this.versionMismatchOpen=!1;return}let e=String(t);this.backendVersion=e,this.versionMismatchOpen=e!==this.clientVersion&&this.acknowledgedBackendVersion!==e}versionMismatchMessage(){let t=this.backendVersion||"";return(p.versionMismatchWarning||"A new HA Ops version {version} is available. Correct client operation is not guaranteed until you reload HA Ops.").replaceAll("{version}",t)}reloadHaOps=()=>{window.location.reload()};acknowledgeVersionMismatch=()=>{Y(this.backendVersion)&&(this.acknowledgedBackendVersion=String(this.backendVersion)),this.versionMismatchOpen=!1};isRunning(){return this.state.last_status==="running"||Object.values(this.state.command_records||{}).some(t=>["accepted","running","failed_unknown"].includes(t.status))}forgetCommandIntent(){this.commandIntent?.sent&&(this.acceptedCommandId=this.commandIntent.id),this.commandIntent=null}previewEditBlocked(){return!!(this.commandIntent||this.acceptedCommandId||this.uncertainCommandId)||this.isRunning()||!!this.state.active_operation||!!(this.state.deleted_devices_recovery_phase&&this.state.deleted_devices_recovery_phase!=="none")||!!this.state.docker_build_cache_prune_fence}reconcileAcceptedCommand(){this.updateRollbackReceipt();let t=this.rollbackRequest?.id,e=this.commandIntent;if(e&&e.id!==t){let r=this.state.command_records?.[e.id];r&&r.command!==e.command||!r&&e.recordSeen?this.forgetCommandIntent():r?.status==="terminal"?this.commandIntent=null:r&&(e.recordSeen=!0)}if(this.uncertainCommandId&&this.uncertainCommandId!==t){let r=this.state.command_records?.[this.uncertainCommandId];r?.status==="terminal"?(this.uncertainCommandId=null,this.clientError=""):(r?.status==="accepted"||r?.status==="running")&&(this.acceptedCommandId=this.uncertainCommandId)}if(!this.acceptedCommandId||this.acceptedCommandId===t)return;this.state.command_records?.[this.acceptedCommandId]?.status==="terminal"&&(this.acceptedCommandId=null)}previewTemplate(){let t=yo(this.state,["deleted_devices_preview","retained_devices_preview","deleted_devices_delete","retained_devices_delete"]);return d`${this.renderDeletedPreview(t)}${this.renderRetainedPreview(t)}`}renderDeletedPreview(t){if(this.state.deleted_devices_pending_confirmation){let c=Tr(this.state,"deleted_devices_pending"),f=Number(this.state.deleted_devices_pending_device_count||0)+Number(this.state.deleted_devices_pending_entity_count||0),u=(p.pendingDeletedDevicesTitle||"Pending {entries} cleanup").replace("{entries}",c),g=(p.pendingDeletedDevicesRemoved||"- {entries} removed by this cleanup: {count}").replace("{entries}",c).replace("{count}",String(f)).replace(/^\s*-\s*/,""),b=this.state.deleted_devices_pending_tree,$=this.state.deleted_devices_pending_tree_error||"",A=p.pendingDiffUnavailable||"Pending diff unavailable: {error}";return d`
        <section class="card wide" data-testid="deleted-devices-preview-section">
          <h2>${u}</h2>
          <p>${this.state.last_message||p.pendingDeletedDevicesMessage||"Deleted devices cleanup is waiting for your decision."}</p>
          <p>${g}</p>
          <p>${p.deletedDevicesPendingNotice||"Confirm Changes keeps this cleanup. Revert Changes restores only entries removed by this cleanup."}</p>
          ${b?Rr(b):d`<p>${A.replace("{error}",$)}</p>`}
          <ha-ops-pending-raw-diff></ha-ops-pending-raw-diff>
          <div class="actions deletion-actions"><div class="action-row">
            ${this.actionButton("deleted_devices_confirm",p.confirmChanges||"Confirm Changes",{disabled:this.directMode||this.mutationBlocked(),theme:"primary"})}
            ${this.actionButton("deleted_devices_revert",p.revertDeletedDevices||"Revert Changes",{disabled:this.directMode||this.isRunning()})}
          </div></div>
        </section>
      `}let e=this.state.last_deleted_devices_rows||[],i=this.state.last_deleted_devices_tree,r=Number(this.state.last_deleted_devices_count||0);if(!(!!this.state.last_deleted_devices_generated_at||t&&this.state.last_action==="deleted_devices_preview"))return h;let o=this.directMode||this.isRunning()||!!this.state.deleted_devices_pending_confirmation||!r||!this.state.last_deleted_devices_fingerprint,a=Tr(this.state),l=p.confirmDeletedDevicesDelete.replace("{entries}",a);return d`
      <section class="card wide" data-testid="deleted-devices-preview-section">
        <h2>${p.deletedDevicesPreview}</h2>
        <p>${p.generatedAt} <span data-transient="deleted-devices-generated">${this.view.display_times?.last_deleted_devices_generated_at||this.state.last_deleted_devices_generated_at||""}</span></p>
        <div data-transient="deleted-devices-preview">${i?Rr(i):wo(e)}</div>
        ${r>0?d`
          <div class="actions deletion-actions"><div class="action-row">
            ${this.actionButton("deleted_devices_delete",p.removeDeletedEntries,{disabled:o,confirm:l,theme:"primary"})}
          </div></div>
        `:h}
      </section>
    `}renderRetainedPreview(t){let e=this.state.last_retained_devices_rows||[],i=e.filter(o=>o.selected).map(o=>o.identity);if(!(!!this.state.last_retained_devices_generated_at||t&&this.state.last_action==="retained_devices_preview"))return h;let n=this.directMode||this.isRunning()||!!this.state.deleted_devices_pending_confirmation||!e.length||!this.state.last_retained_devices_fingerprint;return d`
      <section class="card wide" data-testid="retained-devices-preview-section">
        <h2>${p.retainedDevicesPreview}</h2>
        <p class="muted">${p.retainedPreviewNotice}</p>
        <p class="muted">${p.retainedDeleteNotice}</p>
        <p>${p.generatedAt} <span data-transient="retained-devices-generated">${this.view.display_times?.last_retained_devices_generated_at||this.state.last_retained_devices_generated_at||""}</span></p>
          <div data-transient="retained-devices-preview">${ko(e,n,(o,a)=>this.issue("select_retained_device",{retained_preview_fingerprint:this.state.last_retained_devices_fingerprint||"",retained_preview_generated_at:this.state.last_retained_devices_generated_at||"",identity:o,selected:a}))}</div>
          ${e.length?d`<div class="actions deletion-actions"><div class="action-row">
            ${this.actionButton("retained_devices_delete",p.deleteRetainedDevices,{disabled:n||!i.length,payload:{retained_preview_fingerprint:this.state.last_retained_devices_fingerprint||"",retained_preview_generated_at:this.state.last_retained_devices_generated_at||"",candidate:i},confirm:p.confirmRetainedDevicesDelete,theme:"primary"})}
          </div></div>`:h}
      </section>
    `}markUnknown(t){this.setConnection("unknown"),this.clientError=t.message,this.requestUpdate()}handleCommandError(t){let e=t?.message||String(t);if(e.includes("unknown")||e.includes("Connection state")||e.includes("WebSocket unavailable")||e.includes("disconnect")){this.markUnknown(new Error(e));return}this.clientError=e,this.updateStatusBadge()}setConnection(t){["connecting","reconnecting","unknown"].includes(t)&&this.forgetCommandIntent(),t!=="http"&&this.httpPollTimer&&(clearTimeout(this.httpPollTimer),this.httpPollTimer=null),this.connection=t,this.updateStatusBadge()}isDegradedConnection(){return["reconnecting","http","unknown"].includes(this.connection)}updateStatusBadge(){this.requestUpdate()}};customElements.define("ha-ops-app",Ri);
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
@vaadin/input-container/src/styles/vaadin-input-container-base-styles.js:
@vaadin/input-container/src/vaadin-input-container.js:
@vaadin/component-base/src/dir-utils.js:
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
  (**
   * @license
   * Copyright (c) 2000 - 2026 Vaadin Ltd.
   * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
   *)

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
*/
