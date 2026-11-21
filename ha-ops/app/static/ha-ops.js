var Te=globalThis,Oe=Te.ShadowRoot&&(Te.ShadyCSS===void 0||Te.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,bt=Symbol(),ji=new WeakMap,se=class{constructor(t,e,i){if(this._$cssResult$=!0,i!==bt)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=e}get styleSheet(){let t=this.o,e=this.t;if(Oe&&t===void 0){let i=e!==void 0&&e.length===1;i&&(t=ji.get(e)),t===void 0&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),i&&ji.set(e,t))}return t}toString(){return this.cssText}},m=s=>new se(typeof s=="string"?s:s+"",void 0,bt),f=(s,...t)=>{let e=s.length===1?s[0]:t.reduce((i,n,r)=>i+(a=>{if(a._$cssResult$===!0)return a.cssText;if(typeof a=="number")return a;throw Error("Value passed to 'css' function must be a 'css' function result: "+a+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(n)+s[r+1],s[0]);return new se(e,s,bt)},De=(s,t)=>{if(Oe)s.adoptedStyleSheets=t.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let e of t){let i=document.createElement("style"),n=Te.litNonce;n!==void 0&&i.setAttribute("nonce",n),i.textContent=e.cssText,s.appendChild(i)}},yt=Oe?s=>s:s=>s instanceof CSSStyleSheet?(t=>{let e="";for(let i of t.cssRules)e+=i.cssText;return m(e)})(s):s;var{is:qn,defineProperty:Hn,getOwnPropertyDescriptor:Kn,getOwnPropertyNames:Wn,getOwnPropertySymbols:Gn,getPrototypeOf:Jn}=Object,Pe=globalThis,Fi=Pe.trustedTypes,Yn=Fi?Fi.emptyScript:"",Zn=Pe.reactiveElementPolyfillSupport,_e=(s,t)=>s,wt={toAttribute(s,t){switch(t){case Boolean:s=s?Yn:null;break;case Object:case Array:s=s==null?s:JSON.stringify(s)}return s},fromAttribute(s,t){let e=s;switch(t){case Boolean:e=s!==null;break;case Number:e=s===null?null:Number(s);break;case Object:case Array:try{e=JSON.parse(s)}catch{e=null}}return e}},Re=(s,t)=>!qn(s,t),Vi={attribute:!0,type:String,converter:wt,reflect:!1,useDefault:!1,hasChanged:Re};Symbol.metadata??=Symbol("metadata"),Pe.litPropertyMetadata??=new WeakMap;var B=class extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??=[]).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,e=Vi){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(t,e),!e.noAccessor){let i=Symbol(),n=this.getPropertyDescriptor(t,i,e);n!==void 0&&Hn(this.prototype,t,n)}}static getPropertyDescriptor(t,e,i){let{get:n,set:r}=Kn(this.prototype,t)??{get(){return this[e]},set(a){this[e]=a}};return{get:n,set(a){let o=n?.call(this);r?.call(this,a),this.requestUpdate(t,o,i)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)??Vi}static _$Ei(){if(this.hasOwnProperty(_e("elementProperties")))return;let t=Jn(this);t.finalize(),t.l!==void 0&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(_e("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(_e("properties"))){let e=this.properties,i=[...Wn(e),...Gn(e)];for(let n of i)this.createProperty(n,e[n])}let t=this[Symbol.metadata];if(t!==null){let e=litPropertyMetadata.get(t);if(e!==void 0)for(let[i,n]of e)this.elementProperties.set(i,n)}this._$Eh=new Map;for(let[e,i]of this.elementProperties){let n=this._$Eu(e,i);n!==void 0&&this._$Eh.set(n,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){let e=[];if(Array.isArray(t)){let i=new Set(t.flat(1/0).reverse());for(let n of i)e.unshift(yt(n))}else t!==void 0&&e.push(yt(t));return e}static _$Eu(t,e){let i=e.attribute;return i===!1?void 0:typeof i=="string"?i:typeof t=="string"?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(t=>t(this))}addController(t){(this._$EO??=new Set).add(t),this.renderRoot!==void 0&&this.isConnected&&t.hostConnected?.()}removeController(t){this._$EO?.delete(t)}_$E_(){let t=new Map,e=this.constructor.elementProperties;for(let i of e.keys())this.hasOwnProperty(i)&&(t.set(i,this[i]),delete this[i]);t.size>0&&(this._$Ep=t)}createRenderRoot(){let t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return De(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(t=>t.hostConnected?.())}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach(t=>t.hostDisconnected?.())}attributeChangedCallback(t,e,i){this._$AK(t,i)}_$ET(t,e){let i=this.constructor.elementProperties.get(t),n=this.constructor._$Eu(t,i);if(n!==void 0&&i.reflect===!0){let r=(i.converter?.toAttribute!==void 0?i.converter:wt).toAttribute(e,i.type);this._$Em=t,r==null?this.removeAttribute(n):this.setAttribute(n,r),this._$Em=null}}_$AK(t,e){let i=this.constructor,n=i._$Eh.get(t);if(n!==void 0&&this._$Em!==n){let r=i.getPropertyOptions(n),a=typeof r.converter=="function"?{fromAttribute:r.converter}:r.converter?.fromAttribute!==void 0?r.converter:wt;this._$Em=n;let o=a.fromAttribute(e,r.type);this[n]=o??this._$Ej?.get(n)??o,this._$Em=null}}requestUpdate(t,e,i,n=!1,r){if(t!==void 0){let a=this.constructor;if(n===!1&&(r=this[t]),i??=a.getPropertyOptions(t),!((i.hasChanged??Re)(r,e)||i.useDefault&&i.reflect&&r===this._$Ej?.get(t)&&!this.hasAttribute(a._$Eu(t,i))))return;this.C(t,e,i)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(t,e,{useDefault:i,reflect:n,wrapped:r},a){i&&!(this._$Ej??=new Map).has(t)&&(this._$Ej.set(t,a??e??this[t]),r!==!0||a!==void 0)||(this._$AL.has(t)||(this.hasUpdated||i||(e=void 0),this._$AL.set(t,e)),n===!0&&this._$Em!==t&&(this._$Eq??=new Set).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let t=this.scheduleUpdate();return t!=null&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[n,r]of this._$Ep)this[n]=r;this._$Ep=void 0}let i=this.constructor.elementProperties;if(i.size>0)for(let[n,r]of i){let{wrapped:a}=r,o=this[n];a!==!0||this._$AL.has(n)||o===void 0||this.C(n,void 0,r,o)}}let t=!1,e=this._$AL;try{t=this.shouldUpdate(e),t?(this.willUpdate(e),this._$EO?.forEach(i=>i.hostUpdate?.()),this.update(e)):this._$EM()}catch(i){throw t=!1,this._$EM(),i}t&&this._$AE(e)}willUpdate(t){}_$AE(t){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(t){}firstUpdated(t){}};B.elementStyles=[],B.shadowRootOptions={mode:"open"},B[_e("elementProperties")]=new Map,B[_e("finalized")]=new Map,Zn?.({ReactiveElement:B}),(Pe.reactiveElementVersions??=[]).push("2.1.2");var Et=globalThis,zi=s=>s,Le=Et.trustedTypes,Ui=Le?Le.createPolicy("lit-html",{createHTML:s=>s}):void 0,Ji="$lit$",U=`lit$${Math.random().toFixed(9).slice(2)}$`,Yi="?"+U,Xn=`<${Yi}>`,X=document,ye=()=>X.createComment(""),we=s=>s===null||typeof s!="object"&&typeof s!="function",Mt=Array.isArray,Qn=s=>Mt(s)||typeof s?.[Symbol.iterator]=="function",xt=`[ 	
\f\r]`,be=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,qi=/-->/g,Hi=/>/g,Y=RegExp(`>|${xt}(?:([^\\s"'>=/]+)(${xt}*=${xt}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),Ki=/'/g,Wi=/"/g,Zi=/^(?:script|style|textarea|title)$/i,It=s=>(t,...e)=>({_$litType$:s,strings:t,values:e}),l=It(1),Pa=It(2),Ra=It(3),N=Symbol.for("lit-noChange"),p=Symbol.for("lit-nothing"),Gi=new WeakMap,Z=X.createTreeWalker(X,129);function Xi(s,t){if(!Mt(s)||!s.hasOwnProperty("raw"))throw Error("invalid template strings array");return Ui!==void 0?Ui.createHTML(t):t}var er=(s,t)=>{let e=s.length-1,i=[],n,r=t===2?"<svg>":t===3?"<math>":"",a=be;for(let o=0;o<e;o++){let d=s[o],u,v,_=-1,C=0;for(;C<d.length&&(a.lastIndex=C,v=a.exec(d),v!==null);)C=a.lastIndex,a===be?v[1]==="!--"?a=qi:v[1]!==void 0?a=Hi:v[2]!==void 0?(Zi.test(v[2])&&(n=RegExp("</"+v[2],"g")),a=Y):v[3]!==void 0&&(a=Y):a===Y?v[0]===">"?(a=n??be,_=-1):v[1]===void 0?_=-2:(_=a.lastIndex-v[2].length,u=v[1],a=v[3]===void 0?Y:v[3]==='"'?Wi:Ki):a===Wi||a===Ki?a=Y:a===qi||a===Hi?a=be:(a=Y,n=void 0);let k=a===Y&&s[o+1].startsWith("/>")?" ":"";r+=a===be?d+Xn:_>=0?(i.push(u),d.slice(0,_)+Ji+d.slice(_)+U+k):d+U+(_===-2?o:k)}return[Xi(s,r+(s[e]||"<?>")+(t===2?"</svg>":t===3?"</math>":"")),i]},xe=class s{constructor({strings:t,_$litType$:e},i){let n;this.parts=[];let r=0,a=0,o=t.length-1,d=this.parts,[u,v]=er(t,e);if(this.el=s.createElement(u,i),Z.currentNode=this.el.content,e===2||e===3){let _=this.el.content.firstChild;_.replaceWith(..._.childNodes)}for(;(n=Z.nextNode())!==null&&d.length<o;){if(n.nodeType===1){if(n.hasAttributes())for(let _ of n.getAttributeNames())if(_.endsWith(Ji)){let C=v[a++],k=n.getAttribute(_).split(U),M=/([.?@])?(.*)/.exec(C);d.push({type:1,index:r,name:M[2],strings:k,ctor:M[1]==="."?Ct:M[1]==="?"?$t:M[1]==="@"?At:re}),n.removeAttribute(_)}else _.startsWith(U)&&(d.push({type:6,index:r}),n.removeAttribute(_));if(Zi.test(n.tagName)){let _=n.textContent.split(U),C=_.length-1;if(C>0){n.textContent=Le?Le.emptyScript:"";for(let k=0;k<C;k++)n.append(_[k],ye()),Z.nextNode(),d.push({type:2,index:++r});n.append(_[C],ye())}}}else if(n.nodeType===8)if(n.data===Yi)d.push({type:2,index:r});else{let _=-1;for(;(_=n.data.indexOf(U,_+1))!==-1;)d.push({type:7,index:r}),_+=U.length-1}r++}}static createElement(t,e){let i=X.createElement("template");return i.innerHTML=t,i}};function ne(s,t,e=s,i){if(t===N)return t;let n=i!==void 0?e._$Co?.[i]:e._$Cl,r=we(t)?void 0:t._$litDirective$;return n?.constructor!==r&&(n?._$AO?.(!1),r===void 0?n=void 0:(n=new r(s),n._$AT(s,e,i)),i!==void 0?(e._$Co??=[])[i]=n:e._$Cl=n),n!==void 0&&(t=ne(s,n._$AS(s,t.values),n,i)),t}var kt=class{constructor(t,e){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){let{el:{content:e},parts:i}=this._$AD,n=(t?.creationScope??X).importNode(e,!0);Z.currentNode=n;let r=Z.nextNode(),a=0,o=0,d=i[0];for(;d!==void 0;){if(a===d.index){let u;d.type===2?u=new ke(r,r.nextSibling,this,t):d.type===1?u=new d.ctor(r,d.name,d.strings,this,t):d.type===6&&(u=new St(r,this,t)),this._$AV.push(u),d=i[++o]}a!==d?.index&&(r=Z.nextNode(),a++)}return Z.currentNode=X,n}p(t){let e=0;for(let i of this._$AV)i!==void 0&&(i.strings!==void 0?(i._$AI(t,i,e),e+=i.strings.length-2):i._$AI(t[e])),e++}},ke=class s{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,e,i,n){this.type=2,this._$AH=p,this._$AN=void 0,this._$AA=t,this._$AB=e,this._$AM=i,this.options=n,this._$Cv=n?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode,e=this._$AM;return e!==void 0&&t?.nodeType===11&&(t=e.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,e=this){t=ne(this,t,e),we(t)?t===p||t==null||t===""?(this._$AH!==p&&this._$AR(),this._$AH=p):t!==this._$AH&&t!==N&&this._(t):t._$litType$!==void 0?this.$(t):t.nodeType!==void 0?this.T(t):Qn(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==p&&we(this._$AH)?this._$AA.nextSibling.data=t:this.T(X.createTextNode(t)),this._$AH=t}$(t){let{values:e,_$litType$:i}=t,n=typeof i=="number"?this._$AC(t):(i.el===void 0&&(i.el=xe.createElement(Xi(i.h,i.h[0]),this.options)),i);if(this._$AH?._$AD===n)this._$AH.p(e);else{let r=new kt(n,this),a=r.u(this.options);r.p(e),this.T(a),this._$AH=r}}_$AC(t){let e=Gi.get(t.strings);return e===void 0&&Gi.set(t.strings,e=new xe(t)),e}k(t){Mt(this._$AH)||(this._$AH=[],this._$AR());let e=this._$AH,i,n=0;for(let r of t)n===e.length?e.push(i=new s(this.O(ye()),this.O(ye()),this,this.options)):i=e[n],i._$AI(r),n++;n<e.length&&(this._$AR(i&&i._$AB.nextSibling,n),e.length=n)}_$AR(t=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);t!==this._$AB;){let i=zi(t).nextSibling;zi(t).remove(),t=i}}setConnected(t){this._$AM===void 0&&(this._$Cv=t,this._$AP?.(t))}},re=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,e,i,n,r){this.type=1,this._$AH=p,this._$AN=void 0,this.element=t,this.name=e,this._$AM=n,this.options=r,i.length>2||i[0]!==""||i[1]!==""?(this._$AH=Array(i.length-1).fill(new String),this.strings=i):this._$AH=p}_$AI(t,e=this,i,n){let r=this.strings,a=!1;if(r===void 0)t=ne(this,t,e,0),a=!we(t)||t!==this._$AH&&t!==N,a&&(this._$AH=t);else{let o=t,d,u;for(t=r[0],d=0;d<r.length-1;d++)u=ne(this,o[i+d],e,d),u===N&&(u=this._$AH[d]),a||=!we(u)||u!==this._$AH[d],u===p?t=p:t!==p&&(t+=(u??"")+r[d+1]),this._$AH[d]=u}a&&!n&&this.j(t)}j(t){t===p?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}},Ct=class extends re{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===p?void 0:t}},$t=class extends re{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==p)}},At=class extends re{constructor(t,e,i,n,r){super(t,e,i,n,r),this.type=5}_$AI(t,e=this){if((t=ne(this,t,e,0)??p)===N)return;let i=this._$AH,n=t===p&&i!==p||t.capture!==i.capture||t.once!==i.once||t.passive!==i.passive,r=t!==p&&(i===p||n);n&&this.element.removeEventListener(this.name,this,i),r&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}},St=class{constructor(t,e,i){this.element=t,this.type=6,this._$AN=void 0,this._$AM=e,this.options=i}get _$AU(){return this._$AM._$AU}_$AI(t){ne(this,t)}};var tr=Et.litHtmlPolyfillSupport;tr?.(xe,ke),(Et.litHtmlVersions??=[]).push("3.3.3");var Qi=(s,t,e)=>{let i=e?.renderBefore??t,n=i._$litPart$;if(n===void 0){let r=e?.renderBefore??null;i._$litPart$=n=new ke(t.insertBefore(ye(),r),r,void 0,e??{})}return n._$AI(s),n};var Tt=globalThis,g=class extends B{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){let e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=Qi(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return N}};g._$litElement$=!0,g.finalized=!0,Tt.litElementHydrateSupport?.({LitElement:g});var ir=Tt.litElementPolyfillSupport;ir?.({LitElement:g});(Tt.litElementVersions??=[]).push("4.2.2");var es={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},ts=s=>(...t)=>({_$litDirective$:s,values:t}),Be=class{constructor(t){}get _$AU(){return this._$AM._$AU}_$AT(t,e,i){this._$Ct=t,this._$AM=e,this._$Ci=i}_$AS(t,e){return this.update(t,e)}update(t,e){return this.render(...e)}};var Ne=ts(class extends Be{constructor(s){if(super(s),s.type!==es.ATTRIBUTE||s.name!=="class"||s.strings?.length>2)throw Error("`classMap()` can only be used in the `class` attribute and must be the only part in the attribute.")}render(s){return" "+Object.keys(s).filter(t=>s[t]).join(" ")+" "}update(s,[t]){if(this.st===void 0){this.st=new Set,s.strings!==void 0&&(this.nt=new Set(s.strings.join(" ").split(/\s/).filter(i=>i!=="")));for(let i in t)t[i]&&!this.nt?.has(i)&&this.st.add(i);return this.render(t)}let e=s.element.classList;for(let i of this.st)i in t||(e.remove(i),this.st.delete(i));for(let i in t){let n=!!t[i];n===this.st.has(i)||this.nt?.has(i)||(n?(e.add(i),this.st.add(i)):(e.remove(i),this.st.delete(i)))}return N}});var je=f`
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
`;window.Vaadin||={};window.Vaadin.featureFlags||={};function sr(s){return s.replace(/-[a-z]/gu,t=>t[1].toUpperCase())}var j={};function b(s,t="25.2.9"){if(Object.defineProperty(s,"version",{get(){return t}}),s.experimental){let i=typeof s.experimental=="string"?s.experimental:`${sr(s.is.split("-").slice(1).join("-"))}Component`;if(!window.Vaadin.featureFlags[i]&&!j[i]){j[i]=new Set,j[i].add(s),Object.defineProperty(window.Vaadin.featureFlags,i,{get(){return j[i].size===0},set(n){n&&j[i].size>0&&(j[i].forEach(r=>{customElements.define(r.is,r)}),j[i].clear())}});return}else if(j[i]){j[i].add(s);return}}let e=customElements.get(s.is);if(!e)customElements.define(s.is,s);else{let i=e.version;i&&s.version&&i===s.version?console.warn(`The component ${s.is} has been loaded twice`):console.error(`Tried to define ${s.is} version ${s.version} when version ${e.version} is already in use. Something will probably break.`)}}function is(s){let t=[];for(;s;){if(s.nodeType===Node.DOCUMENT_NODE){t.push(s);break}if(s.nodeType===Node.DOCUMENT_FRAGMENT_NODE){t.push(s),s=s.host;continue}if(s.assignedSlot){s=s.assignedSlot;continue}s=s.parentNode}return t}function Fe(s){return s?new Set(s.split(" ")):new Set}function Ce(s){return s?[...s].join(" "):""}function Ot(s,t,e){let i=Fe(s.getAttribute(t));i.add(e),s.setAttribute(t,Ce(i))}function ss(s,t,e){let i=Fe(s.getAttribute(t));if(i.delete(e),i.size===0){s.removeAttribute(t);return}s.setAttribute(t,Ce(i))}function Ve(s){return s.nodeType===Node.TEXT_NODE&&s.textContent.trim()===""}var nr=/\/\*[\*!]\s+vaadin-dev-mode:start([\s\S]*)vaadin-dev-mode:end\s+\*\*\//i,ze=window.Vaadin&&window.Vaadin.Flow&&window.Vaadin.Flow.clients;function rr(){function s(){return!0}return ns(s)}function ar(){try{return or()?!0:lr()?ze?!dr():!rr():!1}catch{return!1}}function or(){return localStorage.getItem("vaadin.developmentmode.force")}function lr(){return["localhost","127.0.0.1"].indexOf(window.location.hostname)>=0}function dr(){return!!(ze&&Object.keys(ze).map(t=>ze[t]).filter(t=>t.productionMode).length>0)}function ns(s,t){if(typeof s!="function")return;let e=nr.exec(s.toString());if(e)try{s=new Function(e[1])}catch(i){console.log("vaadin-development-mode-detector: uncommentAndRun() failed",i)}return s(t)}window.Vaadin=window.Vaadin||{};var Dt=function(s,t){if(window.Vaadin.developmentMode)return ns(s,t)};window.Vaadin.developmentMode===void 0&&(window.Vaadin.developmentMode=ar());function cr(){}var rs=function(){if(typeof Dt=="function")return Dt(cr)};var as=0,os=0,ae=[],Pt=!1;function hr(){Pt=!1;let s=ae.length;for(let t=0;t<s;t++){let e=ae[t];if(e)try{e()}catch(i){setTimeout(()=>{throw i})}}ae.splice(0,s),os+=s}var Ue={after(s){return{run(t){return window.setTimeout(t,s)},cancel(t){window.clearTimeout(t)}}},run(s,t){return window.setTimeout(s,t)},cancel(s){window.clearTimeout(s)}};var ls={run(s){return window.requestAnimationFrame(s)},cancel(s){window.cancelAnimationFrame(s)}};var ds={run(s){return window.requestIdleCallback?window.requestIdleCallback(s):window.setTimeout(s,16)},cancel(s){window.cancelIdleCallback?window.cancelIdleCallback(s):window.clearTimeout(s)}};var cs={run(s){Pt||(Pt=!0,queueMicrotask(()=>hr())),ae.push(s);let t=as;return as+=1,t},cancel(s){let t=s-os;if(t>=0){if(!ae[t])throw new Error(`invalid async handle: ${s}`);ae[t]=null}}};var Rt=new Set,P=class s{static debounce(t,e,i){return t instanceof s?t._cancelAsync():t=new s,t.setConfig(e,i),t}constructor(){this._asyncModule=null,this._callback=null,this._timer=null}setConfig(t,e){this._asyncModule=t,this._callback=e,this._timer=this._asyncModule.run(()=>{this._timer=null,Rt.delete(this),this._callback()})}cancel(){this.isActive()&&(this._cancelAsync(),Rt.delete(this))}_cancelAsync(){this.isActive()&&(this._asyncModule.cancel(this._timer),this._timer=null)}flush(){this.isActive()&&(this.cancel(),this._callback())}isActive(){return this._timer!=null}};function hs(s){Rt.add(s)}var F=[];function Lt(s,t,e=s.getAttribute("dir")){t?s.setAttribute("dir",t):e!=null&&s.removeAttribute("dir")}function Bt(){return document.documentElement.getAttribute("dir")}function ur(){let s=Bt();F.forEach(t=>{Lt(t,s)})}var pr=new MutationObserver(ur);pr.observe(document.documentElement,{attributes:!0,attributeFilter:["dir"]});var I=s=>class extends s{static get properties(){return{dir:{type:String,value:"",reflectToAttribute:!0,converter:{fromAttribute:e=>e||"",toAttribute:e=>e===""?null:e}}}}get __isRTL(){return this.getAttribute("dir")==="rtl"}connectedCallback(){super.connectedCallback(),(!this.hasAttribute("dir")||this.__restoreSubscription)&&(this.__subscribe(),Lt(this,Bt(),null))}attributeChangedCallback(e,i,n){if(super.attributeChangedCallback(e,i,n),e!=="dir")return;let r=Bt(),a=n===r&&F.indexOf(this)===-1,o=!n&&i&&F.indexOf(this)===-1;a||o?(this.__subscribe(),Lt(this,r,n)):n!==r&&i===r&&this.__unsubscribe()}disconnectedCallback(){super.disconnectedCallback(),this.__restoreSubscription=F.includes(this),this.__unsubscribe()}_valueToNodeAttribute(e,i,n){n==="dir"&&i===""&&!e.hasAttribute("dir")||super._valueToNodeAttribute(e,i,n)}_attributeToProperty(e,i,n){e==="dir"&&!i?this.dir="":super._attributeToProperty(e,i,n)}__subscribe(){F.includes(this)||F.push(this)}__unsubscribe(){F.includes(this)&&F.splice(F.indexOf(this),1)}};window.Vaadin||(window.Vaadin={});window.Vaadin.registrations||(window.Vaadin.registrations=[]);window.Vaadin.developmentModeCallback||(window.Vaadin.developmentModeCallback={});window.Vaadin.developmentModeCallback["vaadin-usage-statistics"]=function(){rs()};var Nt,us=new Set,A=s=>class extends I(s){static _ensureRegistrations(){let{is:e}=this;if(e&&!us.has(e)){window.Vaadin.registrations.push(this),us.add(e);let i=window.Vaadin.developmentModeCallback;i&&(Nt=P.debounce(Nt,ds,()=>{i["vaadin-usage-statistics"]()}),hs(Nt))}}constructor(){super(),document.doctype===null&&console.warn('Vaadin components require the "standards mode" declaration. Please add <!DOCTYPE html> to the HTML document.'),this.constructor._ensureRegistrations()}};var ps=new WeakMap;function fr(s,t){let e=t;for(;e;){if(ps.get(e)===s)return!0;e=Object.getPrototypeOf(e)}return!1}function $(s){return t=>{if(fr(s,t))return t;let e=s(t);return ps.set(e,s),e}}function fs(s,t){return s.split(".").reduce((e,i)=>e?e[i]:void 0,t)}function ms(s,t,e){let i=s.split("."),n=i.pop(),r=i.reduce((a,o)=>a[o],e);r[n]=t}var jt={},mr=/([A-Z])/gu;function vs(s){return jt[s]||(jt[s]=s.replace(mr,"-$1").toLowerCase()),jt[s]}function gs(s){return s[0].toUpperCase()+s.substring(1)}function Ft(s){let[t,e]=s.split("("),i=e.replace(")","").split(",").map(n=>n.trim());return{method:t,observerProps:i}}function Vt(s,t){return Object.prototype.hasOwnProperty.call(s,t)||(s[t]=new Map(s[t])),s[t]}var vr=s=>{class t extends s{static enabledWarnings=[];static createProperty(i,n){[String,Boolean,Number,Array].includes(n)&&(n={type:n}),n?.reflectToAttribute&&(n.reflect=!0),super.createProperty(i,n)}static getOrCreateMap(i){return Vt(this,i)}static finalize(){if(window.litIssuedWarnings&&(window.litIssuedWarnings.add("no-override-create-property"),window.litIssuedWarnings.add("no-override-get-property-descriptor")),super.finalize(),Array.isArray(this.observers)){let i=this.getOrCreateMap("__complexObservers");this.observers.forEach(n=>{let{method:r,observerProps:a}=Ft(n);i.set(r,a)})}}static addCheckedInitializer(i){super.addInitializer(n=>{n instanceof this&&i(n)})}static getPropertyDescriptor(i,n,r){let a=super.getPropertyDescriptor(i,n,r),o=a;if(this.getOrCreateMap("__propKeys").set(i,n),r.sync&&(o={get:a.get,set(d){let u=this[i];Re(d,u)&&(this[n]=d,this.requestUpdate(i,u,r),this.hasUpdated&&this.performUpdate())},configurable:!0,enumerable:!0}),r.readOnly){let d=o.set;this.addCheckedInitializer(u=>{u[`_set${gs(i)}`]=function(v){d.call(u,v)}}),o={get:o.get,set(){},configurable:!0,enumerable:!0}}if("value"in r&&this.addCheckedInitializer(d=>{let u=typeof r.value=="function"?r.value.call(d):r.value;r.readOnly?d[`_set${gs(i)}`](u):d[i]=u}),r.observer){let d=r.observer;this.getOrCreateMap("__observers").set(i,d),this.addCheckedInitializer(u=>{u[d]||console.warn(`observer method ${d} not defined`)})}if(r.notify){if(!this.__notifyProps)this.__notifyProps=new Set;else if(!this.hasOwnProperty("__notifyProps")){let d=this.__notifyProps;this.__notifyProps=new Set(d)}this.__notifyProps.add(i)}if(r.computed){let d=`__assignComputed${i}`,u=Ft(r.computed);this.prototype[d]=function(...v){this[i]=this[u.method](...v)},this.getOrCreateMap("__computedObservers").set(d,u.observerProps)}return r.attribute||(r.attribute=vs(i)),o}static get polylitConfig(){return{asyncFirstRender:!1}}connectedCallback(){super.connectedCallback();let{polylitConfig:i}=this.constructor;!this.hasUpdated&&!i.asyncFirstRender&&this.performUpdate()}firstUpdated(){super.firstUpdated(),this.$||(this.$={}),this.renderRoot.querySelectorAll("[id]").forEach(i=>{this.$[i.id]=i})}ready(){}willUpdate(i){this.constructor.__computedObservers&&this.__runComplexObservers(i,this.constructor.__computedObservers)}updated(i){let n=this.__isReadyInvoked;this.__isReadyInvoked=!0,this.constructor.__observers&&this.__runObservers(i,this.constructor.__observers),this.constructor.__complexObservers&&this.__runComplexObservers(i,this.constructor.__complexObservers),this.__dynamicPropertyObservers&&this.__runDynamicObservers(i,this.__dynamicPropertyObservers),this.__dynamicMethodObservers&&this.__runComplexObservers(i,this.__dynamicMethodObservers),this.constructor.__notifyProps&&this.__runNotifyProps(i,this.constructor.__notifyProps),n||this.ready()}setProperties(i){Object.entries(i).forEach(([n,r])=>{let a=this.constructor.__propKeys.get(n),o=this[a];this[a]=r,this.requestUpdate(n,o)}),this.hasUpdated&&this.performUpdate()}_createMethodObserver(i){let n=Vt(this,"__dynamicMethodObservers"),{method:r,observerProps:a}=Ft(i);n.set(r,a)}_createPropertyObserver(i,n){Vt(this,"__dynamicPropertyObservers").set(n,i)}__runComplexObservers(i,n){n.forEach((r,a)=>{r.some(o=>i.has(o))&&(this[a]?this[a](...r.map(o=>this[o])):console.warn(`observer method ${a} not defined`))})}__runDynamicObservers(i,n){n.forEach((r,a)=>{i.has(r)&&this[a]&&this[a](this[r],i.get(r))})}__runObservers(i,n){i.forEach((r,a)=>{let o=n.get(a);o!==void 0&&this[o]&&this[o](this[a],r)})}__runNotifyProps(i,n){i.forEach((r,a)=>{n.has(a)&&this.dispatchEvent(new CustomEvent(`${vs(a)}-changed`,{detail:{value:this[a]}}))})}_get(i,n){return fs(i,n)}_set(i,n,r){ms(i,n,r)}}return t},y=$(vr);var V=class{constructor(t,e,i={}){this.target=t,this.callback=e,this.forceInitial=i.forceInitial,this._storedNodes=[],this._isSlot=t instanceof HTMLSlotElement,this._connected=!1,this._scheduled=!1,this._boundSchedule=()=>{this._schedule()},this.connect(),i.syncInitial?this.flush():this._schedule()}connect(){this.target.addEventListener("slotchange",this._boundSchedule),this._connected=!0}disconnect(){this.target.removeEventListener("slotchange",this._boundSchedule),this._connected=!1}_schedule(){this._scheduled||(this._scheduled=!0,queueMicrotask(()=>{this._scheduled&&this.flush()}))}flush(){this._connected&&(this._scheduled=!1,this._processNodes())}_collectNodes(){let t=this._isSlot?[this.target]:[...this.target.querySelectorAll("slot")];return[...new Set(t.flatMap(e=>e.assignedNodes({flatten:!0})))]}_groupNodesBySlot(t){let e=new Map;return t.forEach(i=>{let n=i.assignedSlot;e.set(n,e.get(n)??[]),e.get(n).push(i)}),e}_collectMovedNodes(t){let e=this._groupNodesBySlot(t),i=this._groupNodesBySlot(this._storedNodes),n=[];return e.forEach((r,a)=>{let o=i.get(a)||[];new Set(o).difference(new Set(r)).size>0||o.forEach((d,u)=>{r.indexOf(d)!==u&&n.push(d)})}),n}_processNodes(){let t=this._collectNodes(),e=t.filter(r=>!this._storedNodes.includes(r)),i=this._storedNodes.filter(r=>!t.includes(r)),n=this._collectMovedNodes(t);(e.length||i.length||n.length||this.forceInitial)&&this.callback({addedNodes:e,currentNodes:t,movedNodes:n,removedNodes:i}),this.forceInitial&&(this.forceInitial=!1),this._storedNodes=t}};function qe(s){try{CSS.registerProperty(s)}catch(t){if(t instanceof DOMException&&t.name==="InvalidModificationError")console.warn(`The CSS property ${s.name} has already been registered.`);else throw t}}var _s=(s,...t)=>{let e=document.createElement("style");e.id=s,e.textContent=t.map(i=>i.toString()).join(`
`),document.head.insertAdjacentElement("afterbegin",e)};var He=class s extends EventTarget{#s;#e=new Set;#t;#i=!1;constructor(t){super(),this.#s=t,this.#t=new CSSStyleSheet}#r(t){let{propertyName:e}=t;this.#e.has(e)&&this.dispatchEvent(new CustomEvent("property-changed",{detail:{propertyName:e}}))}observe(t){this.connect(),!this.#e.has(t)&&(this.#e.add(t),this.#t.replaceSync(`
      :root::before, :host::before {
        content: '' !important;
        position: absolute !important;
        top: -9999px !important;
        left: -9999px !important;
        visibility: hidden !important;
        transition: 1ms allow-discrete step-end !important;
        transition-property: ${[...this.#e].join(", ")} !important;
      }
    `))}connect(){this.#i||(this.#s.adoptedStyleSheets.unshift(this.#t),this.#n.addEventListener("transitionstart",t=>this.#r(t)),this.#n.addEventListener("transitionend",t=>this.#r(t)),this.#i=!0)}disconnect(){this.#e.clear(),this.#s.adoptedStyleSheets=this.#s.adoptedStyleSheets.filter(t=>t!==this.#t),this.#n.removeEventListener("transitionstart",this.#r),this.#n.removeEventListener("transitionend",this.#r),this.#i=!1}get#n(){return this.#s.documentElement??this.#s.host}static for(t){return t.__cssPropertyObserver||=new s(t),t.__cssPropertyObserver}};function gr(s){let{baseStyles:t,themeStyles:e,elementStyles:i,lumoInjector:n}=s.constructor,r=s.__lumoStyleSheet;return r?[...n.includeBaseStyles?t??i:[],r,...e??[]]:i}function zt(s){De(s.shadowRoot,gr(s))}function Ut(s,t){s.__lumoStyleSheet=t,zt(s)}function Ke(s){s.__lumoStyleSheet=void 0,zt(s)}var bs=new Set;function qt(s){bs.has(s)||(bs.add(s),console.warn(s))}var ys=new WeakMap;function ws(s){try{return s.media.mediaText}catch{return qt('[LumoInjector] Browser denied to access property "mediaText" for some CSS rules, so they were skipped.'),""}}function _r(s){try{return s.cssRules}catch{return qt('[LumoInjector] Browser denied to access property "cssRules" for some CSS stylesheets, so they were skipped.'),[]}}function xs(s,t={tags:new Map,modules:new Map}){for(let e of _r(s)){if(e instanceof CSSImportRule){let i=ws(e);i.startsWith("lumo_")?t.modules.set(i,[...e.styleSheet.cssRules]):xs(e.styleSheet,t);continue}if(e instanceof CSSMediaRule){let i=ws(e);i.startsWith("lumo_")&&t.modules.set(i,[...e.cssRules]);continue}if(e instanceof CSSStyleRule&&e.cssText.includes("-inject")){for(let i of e.style){let n=i.match(/^--_lumo-(.*)-inject-modules$/u)?.[1];if(!n)continue;let r=e.style.getPropertyValue(i);t.tags.set(n,r.split(",").map(a=>a.trim().replace(/'|"/gu,"")))}continue}}return t}function ks(s){let t=new Map,e=new Map;for(let i of s){let n=ys.get(i);n||(n=xs(i),ys.set(i,n)),t=new Map([...t,...n.tags]),e=new Map([...e,...n.modules])}return{tags:t,modules:e}}function Ht(s){return`--_lumo-${s.is}-inject`}var We=class{#s;#e;#t=new Map;#i=new Map;constructor(t=document){this.#s=t,this.handlePropertyChange=this.handlePropertyChange.bind(this),this.#e=He.for(t),this.#e.addEventListener("property-changed",this.handlePropertyChange)}disconnect(){this.#e.removeEventListener("property-changed",this.handlePropertyChange),this.#t.clear(),this.#i.values().forEach(t=>t.forEach(Ke))}forceUpdate(){for(let t of this.#t.keys())this.#n(t)}componentConnected(t){let{lumoInjector:e}=t.constructor,{is:i}=e;this.#i.set(i,this.#i.get(i)??new Set),this.#i.get(i).add(t);let n=this.#t.get(i);if(n){n.cssRules.length>0&&Ut(t,n);return}this.#r(i);let r=Ht(e);this.#e.observe(r)}componentDisconnected(t){let{is:e}=t.constructor.lumoInjector;this.#i.get(e)?.delete(t),Ke(t)}handlePropertyChange(t){let{propertyName:e}=t.detail,i=e.match(/^--_lumo-(.*)-inject$/u)?.[1];i&&this.#n(i)}#r(t){this.#t.set(t,new CSSStyleSheet),this.#n(t)}#n(t){let{tags:e,modules:i}=ks(this.#a),n=(e.get(t)??[]).flatMap(a=>i.get(a)??[]).map(a=>a.cssText).join(`
`),r=this.#t.get(t);r.replaceSync(n),this.#i.get(t)?.forEach(a=>{n?Ut(a,r):Ke(a)})}get#a(){let t=new Set;for(let e of[this.#s,document])t=t.union(new Set(e.styleSheets)),t=t.union(new Set(e.adoptedStyleSheets));return[...t]}};var Cs=new Set;function $s(s){let t=s.getRootNode();return t.host&&t.host.constructor.version?$s(t.host):t}var w=s=>class extends s{static finalize(){super.finalize();let e=Ht(this.lumoInjector);this.is&&!Cs.has(e)&&(Cs.add(e),qe({name:e,syntax:"<number>",inherits:!0,initialValue:"0"}))}static get lumoInjector(){return{is:this.is,includeBaseStyles:!1}}connectedCallback(){super.connectedCallback();let e=$s(this);e.__lumoInjectorDisabled||this.isConnected&&(e.__lumoInjector||=new We(e),this.__lumoInjector=e.__lumoInjector,this.__lumoInjector.componentConnected(this))}disconnectedCallback(){super.disconnectedCallback(),this.__lumoInjector&&(this.__lumoInjector.componentDisconnected(this),this.__lumoInjector=void 0)}};var Ge=s=>class extends s{static get properties(){return{_theme:{type:String,readOnly:!0}}}static get observedAttributes(){return[...super.observedAttributes,"theme"]}attributeChangedCallback(e,i,n){super.attributeChangedCallback(e,i,n),e==="theme"&&this._set_theme(n)}};var Kt=[],br=new Set,yr=new Set;function wr(s){return s&&Object.prototype.hasOwnProperty.call(s,"__themes")}function xr(s,t){return(s||"").split(" ").some(e=>new RegExp(`^${e.split("*").join(".*")}$`,"u").test(t))}function kr(s){return s.map(t=>t.cssText).join(`
`)}var Cr="vaadin-themable-mixin-style";function $r(s,t){let e=document.createElement("style");e.id=Cr,e.textContent=kr(s),t.content.appendChild(e)}function Ar(s=""){let t=0;return s.startsWith("lumo-")||s.startsWith("material-")?t=1:s.startsWith("vaadin-")&&(t=2),t}function As(s){let t=[];return s.include&&[].concat(s.include).forEach(e=>{let i=Kt.find(n=>n.moduleId===e);i?t.push(...As(i),...i.styles):console.warn(`Included moduleId ${e} not found in style registry`)},s.styles),t}function Sr(s){let t=`${s}-default-theme`,e=Kt.filter(i=>i.moduleId!==t&&xr(i.themeFor,s)).map(i=>({...i,styles:[...As(i),...i.styles],includePriority:Ar(i.moduleId)})).sort((i,n)=>n.includePriority-i.includePriority);return e.length>0?e:Kt.filter(i=>i.moduleId===t)}var x=s=>class extends Ge(s){constructor(){super(),br.add(new WeakRef(this))}static finalize(){if(super.finalize(),this.is&&yr.add(this.is),this.elementStyles)return;let e=this.prototype._template;!e||wr(this)||$r(this.getStylesForThis(),e)}static finalizeStyles(e){return this.baseStyles=e?[e].flat(1/0):[],this.themeStyles=this.getStylesForThis(),[...this.baseStyles,...this.themeStyles]}static getStylesForThis(){let e=s.__themes||[],i=Object.getPrototypeOf(this.prototype),n=(i?i.constructor.__themes:[])||[];this.__themes=[...e,...n,...Sr(this.is)];let r=this.__themes.flatMap(a=>a.styles);return r.filter((a,o)=>o===r.lastIndexOf(a))}};["--vaadin-text-color","--vaadin-text-color-disabled","--vaadin-text-color-secondary","--vaadin-border-color","--vaadin-border-color-secondary","--vaadin-background-color"].forEach(s=>{qe({name:s,syntax:"<color>",inherits:!0,initialValue:"transparent"})});_s("vaadin-base",f`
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
  `);var Ss=f`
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
`;var Wt=class extends A(x(y(w(g)))){static get is(){return"vaadin-badge"}static get styles(){return[Ss,je]}static get lumoInjector(){return{...super.lumoInjector,includeBaseStyles:!0}}static get properties(){return{number:{type:Number}}}render(){let t=(this._theme||"").split(" "),e=t.includes("icon-only"),i=t.includes("number-only"),n=t.includes("dot");return l`
      <div part="icon" class="${Ne({"sr-only":i||n})}">
        <slot name="icon"></slot>
      </div>
      <div part="number" class="${Ne({"sr-only":e||n})}">${this.number}</div>
      <div part="content" class="${Ne({"sr-only":i||e||n})}">
        <slot></slot>
      </div>
    `}willUpdate(t){super.willUpdate(t),t.has("number")&&this.toggleAttribute("has-number",this.number!=null)}firstUpdated(){super.firstUpdated();let t=this.shadowRoot.querySelector("slot:not([name])");this.__slotObserver=new V(t,({currentNodes:i})=>{this.toggleAttribute("has-content",i.filter(n=>!Ve(n)).length>0)},{syncInitial:!0});let e=this.shadowRoot.querySelector('slot[name="icon"]');this.__iconSlotObserver=new V(e,({currentNodes:i})=>{this.toggleAttribute("has-icon",i.length>0)},{syncInitial:!0})}};b(Wt);var Er=0;function Je(){return Er++}var S=class extends EventTarget{static generateId(t,e="default"){return`${e}-${t.localName}-${Je()}`}constructor(t,e,i,n={}){super();let{initializer:r,multiple:a,observe:o,useUniqueId:d,uniqueIdPrefix:u}=n;this.host=t,this.slotName=e,this.tagName=i,this.observe=typeof o=="boolean"?o:!0,this.multiple=typeof a=="boolean"?a:!1,this.slotInitializer=r,a&&(this.nodes=[]),d&&(this.defaultId=this.constructor.generateId(t,u||e))}hostConnected(){this.initialized||(this.multiple?this.initMultiple():this.initSingle(),this.observe&&this.observeSlot(),this.initialized=!0)}initSingle(){let t=this.getSlotChild();t?(this.node=t,this.initAddedNode(t)):(t=this.attachDefaultNode(),this.initNode(t))}initMultiple(){let t=this.getSlotChildren();if(t.length===0){let e=this.attachDefaultNode();e&&(this.nodes=[e],this.initNode(e))}else this.nodes=t,t.forEach(e=>{this.initAddedNode(e)})}attachDefaultNode(){let{host:t,slotName:e,tagName:i}=this,n=this.defaultNode;return!n&&i&&(n=document.createElement(i),n instanceof Element&&(e!==""&&n.setAttribute("slot",e),this.defaultNode=n)),n&&(this.node=n,t.appendChild(n)),n}getSlotChildren(){let{slotName:t}=this;return Array.from(this.host.childNodes).filter(e=>e.nodeType===Node.ELEMENT_NODE&&e.hasAttribute("data-slot-ignore")?!1:e.nodeType===Node.ELEMENT_NODE&&e.slot===t||e.nodeType===Node.TEXT_NODE&&e.textContent.trim()&&t==="")}getSlotChild(){return this.getSlotChildren()[0]}initNode(t){let{slotInitializer:e}=this;e&&e(t,this.host)}initCustomNode(t){}teardownNode(t){}initAddedNode(t){t!==this.defaultNode&&(this.initCustomNode(t),this.initNode(t))}observeSlot(){let{slotName:t}=this,e=t===""?"slot:not([name])":`slot[name=${t}]`,i=this.host.shadowRoot.querySelector(e);this.__slotObserver=new V(i,({addedNodes:n,removedNodes:r})=>{let a=this.multiple?this.nodes:[this.node],o=n.filter(d=>!Ve(d)&&!a.includes(d)&&!(d.nodeType===Node.ELEMENT_NODE&&d.hasAttribute("data-slot-ignore")));r.length&&(this.nodes=a.filter(d=>!r.includes(d)),r.forEach(d=>{this.teardownNode(d)})),o?.length>0&&(this.multiple?(this.defaultNode&&this.defaultNode.remove(),this.nodes=[...a,...o].filter(d=>d!==this.defaultNode),o.forEach(d=>{this.initAddedNode(d)})):(this.node&&this.node.remove(),this.node=o[0],this.initAddedNode(this.node)))})}};var T=class extends S{constructor(t){super(t,"tooltip"),this.setTarget(t),this.__onContentChange=this.__onContentChange.bind(this)}initCustomNode(t){t.target=this.target,this.ariaTarget!==void 0&&(t.ariaTarget=this.ariaTarget),this.context!==void 0&&(t.context=this.context),this.manual!==void 0&&(t.manual=this.manual),this.position!==void 0&&(t._position=this.position),this.shouldShow!==void 0&&(t.shouldShow=this.shouldShow),this.manual||this.host.setAttribute("has-tooltip",""),this.__notifyChange(t),t.addEventListener("content-changed",this.__onContentChange)}teardownNode(t){this.manual||this.host.removeAttribute("has-tooltip"),t.removeEventListener("content-changed",this.__onContentChange),this.__notifyChange(null)}setAriaTarget(t){this.ariaTarget=t;let e=this.node;e&&(e.ariaTarget=t)}setContext(t){this.context=t;let e=this.node;e&&(e.context=t)}setManual(t){this.manual=t;let e=this.node;e&&(e.manual=t)}setPosition(t){this.position=t;let e=this.node;e&&(e._position=t)}setShouldShow(t){this.shouldShow=t;let e=this.node;e&&(e.shouldShow=t)}setTarget(t){this.target=t;let e=this.node;e&&(e.target=t)}open(t){let e=this.node;e?.isConnected&&e._stateController.open(t)}close(t){let e=this.node;e&&e._stateController.close(t)}__onContentChange(t){this.__notifyChange(t.target)}__notifyChange(t){this.dispatchEvent(new CustomEvent("tooltip-changed",{detail:{node:t}}))}};var Es=f`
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
`;var Mr=!1,Ir=s=>s,Xt=typeof document.head.style.touchAction=="string",Yt="__polymerGestures",Gt="__polymerGesturesHandled",Zt="__polymerGesturesTouchAction",Ms=25,Is=5,Tr=2,Or=["mousedown","mousemove","mouseup","click"],Dr=[0,1,4,2],Pr=(function(){try{return new MouseEvent("test",{buttons:1}).buttons===1}catch{return!1}})();function Qt(s){return Or.indexOf(s)>-1}var Ds=!1;(function(){try{let s=Object.defineProperty({},"passive",{get(){Ds=!0}});window.addEventListener("test",null,s),window.removeEventListener("test",null,s)}catch{}})();function Rr(s){if(!(Qt(s)||s==="touchend")&&Xt&&Ds&&Mr)return{passive:!0}}var Lr=navigator.userAgent.match(/iP(?:[oa]d|hone)|Android/u),Br={button:!0,command:!0,fieldset:!0,input:!0,keygen:!0,optgroup:!0,option:!0,select:!0,textarea:!0};function ee(s){let t=s.type;if(!Qt(t))return!1;if(t==="mousemove"){let i=s.buttons??1;return s instanceof window.MouseEvent&&!Pr&&(i=Dr[s.which]||0),!!(i&1)}return(s.button??0)===0}function Nr(s){if(s.type==="click"){if(s.detail===0)return!0;let t=q(s);if(!t.nodeType||t.nodeType!==Node.ELEMENT_NODE)return!0;let e=t.getBoundingClientRect(),i=s.pageX,n=s.pageY;return!(i>=e.left&&i<=e.right&&n>=e.top&&n<=e.bottom)}return!1}var z={mouse:{target:null,mouseIgnoreJob:null},touch:{x:0,y:0,id:-1,scrollDecided:!1}};function jr(s){let t="auto",e=Rs(s);for(let i=0,n;i<e.length;i++)if(n=e[i],n[Zt]){t=n[Zt];break}return t}function Ps(s,t,e){s.movefn=t,s.upfn=e,document.addEventListener("mousemove",t),document.addEventListener("mouseup",e)}function oe(s){document.removeEventListener("mousemove",s.movefn),document.removeEventListener("mouseup",s.upfn),s.movefn=null,s.upfn=null}var Rs=window.ShadyDOM&&window.ShadyDOM.noPatch?window.ShadyDOM.composedPath:s=>s.composedPath&&s.composedPath()||[],ei={},Q=[];function Fr(s,t){let e=document.elementFromPoint(s,t),i=e;for(;i?.shadowRoot&&!window.ShadyDOM;){let n=i;if(i=i.shadowRoot.elementFromPoint(s,t),n===i)break;i&&(e=i)}return e}function q(s){let t=Rs(s);return t.length>0?t[0]:s.target}function Vr(s){let t=s.type,i=s.currentTarget[Yt];if(!i)return;let n=i[t];if(!n)return;if(!s[Gt]&&(s[Gt]={},t.startsWith("touch"))){let a=s.changedTouches[0];if(t==="touchstart"&&s.touches.length===1&&(z.touch.id=a.identifier),z.touch.id!==a.identifier)return;Xt||(t==="touchstart"||t==="touchmove")&&zr(s)}let r=s[Gt];if(!r.skip){for(let a=0,o;a<Q.length;a++)o=Q[a],n[o.name]&&!r[o.name]&&o.flow&&o.flow.start.indexOf(s.type)>-1&&o.reset&&o.reset();for(let a=0,o;a<Q.length;a++)o=Q[a],n[o.name]&&!r[o.name]&&(r[o.name]=!0,o[t](s))}}function zr(s){let t=s.changedTouches[0],e=s.type;if(e==="touchstart")z.touch.x=t.clientX,z.touch.y=t.clientY,z.touch.scrollDecided=!1;else if(e==="touchmove"){if(z.touch.scrollDecided)return;z.touch.scrollDecided=!0;let i=jr(s),n=!1,r=Math.abs(z.touch.x-t.clientX),a=Math.abs(z.touch.y-t.clientY);s.cancelable&&(i==="none"?n=!0:i==="pan-x"?n=a>r:i==="pan-y"&&(n=r>a)),n?s.preventDefault():Ye("track")}}function ti(s,t,e){return ei[t]?(Ur(s,t,e),!0):!1}function Ur(s,t,e){let i=ei[t],n=i.deps,r=i.name,a=s[Yt];a||(s[Yt]=a={});for(let o=0,d,u;o<n.length;o++)d=n[o],!(Lr&&Qt(d)&&d!=="click")&&(u=a[d],u||(a[d]=u={_count:0}),u._count===0&&s.addEventListener(d,Vr,Rr(d)),u[r]=(u[r]||0)+1,u._count=(u._count||0)+1);s.addEventListener(t,e),i.touchAction&&Hr(s,i.touchAction)}function ii(s){Q.push(s),s.emits.forEach(t=>{ei[t]=s})}function qr(s){for(let t=0,e;t<Q.length;t++){e=Q[t];for(let i=0,n;i<e.emits.length;i++)if(n=e.emits[i],n===s)return e}return null}function Hr(s,t){Xt&&s instanceof HTMLElement&&cs.run(()=>{s.style.touchAction=t}),s[Zt]=t}function si(s,t,e){let i=new Event(t,{bubbles:!0,cancelable:!0,composed:!0});if(i.detail=e,Ir(s).dispatchEvent(i),i.defaultPrevented){let n=e.preventer||e.sourceEvent;n?.preventDefault&&n.preventDefault()}}function Ye(s){let t=qr(s);t.info&&(t.info.prevent=!0)}ii({name:"downup",deps:["mousedown","touchstart","touchend"],flow:{start:["mousedown","touchstart"],end:["mouseup","touchend"]},emits:["down","up"],info:{movefn:null,upfn:null},reset(){oe(this.info)},mousedown(s){if(!ee(s))return;let t=q(s),e=this,i=r=>{ee(r)||($e("up",t,r),oe(e.info))},n=r=>{ee(r)&&$e("up",t,r),oe(e.info)};Ps(this.info,i,n),$e("down",t,s)},touchstart(s){$e("down",q(s),s.changedTouches[0],s)},touchend(s){$e("up",q(s),s.changedTouches[0],s)}});function $e(s,t,e,i){t&&si(t,s,{x:e.clientX,y:e.clientY,sourceEvent:e,preventer:i,prevent(n){return Ye(n)}})}ii({name:"track",touchAction:"none",deps:["mousedown","touchstart","touchmove","touchend"],flow:{start:["mousedown","touchstart"],end:["mouseup","touchend"]},emits:["track"],info:{x:0,y:0,state:"start",started:!1,moves:[],addMove(s){this.moves.length>Tr&&this.moves.shift(),this.moves.push(s)},movefn:null,upfn:null,prevent:!1},reset(){this.info.state="start",this.info.started=!1,this.info.moves=[],this.info.x=0,this.info.y=0,this.info.prevent=!1,oe(this.info)},mousedown(s){if(!ee(s))return;let t=q(s),e=this,i=r=>{let a=r.clientX,o=r.clientY;Ts(e.info,a,o)&&(e.info.state=e.info.started?r.type==="mouseup"?"end":"track":"start",e.info.state==="start"&&Ye("tap"),e.info.addMove({x:a,y:o}),ee(r)||(e.info.state="end",oe(e.info)),t&&Jt(e.info,t,r),e.info.started=!0)},n=r=>{e.info.started&&i(r),oe(e.info)};Ps(this.info,i,n),this.info.x=s.clientX,this.info.y=s.clientY},touchstart(s){let t=s.changedTouches[0];this.info.x=t.clientX,this.info.y=t.clientY},touchmove(s){let t=q(s),e=s.changedTouches[0],i=e.clientX,n=e.clientY;Ts(this.info,i,n)&&(this.info.state==="start"&&Ye("tap"),this.info.addMove({x:i,y:n}),Jt(this.info,t,e),this.info.state="track",this.info.started=!0)},touchend(s){let t=q(s),e=s.changedTouches[0];this.info.started&&(this.info.state="end",this.info.addMove({x:e.clientX,y:e.clientY}),Jt(this.info,t,e))}});function Ts(s,t,e){if(s.prevent)return!1;if(s.started)return!0;let i=Math.abs(s.x-t),n=Math.abs(s.y-e);return i>=Is||n>=Is}function Jt(s,t,e){if(!t)return;let i=s.moves[s.moves.length-2],n=s.moves[s.moves.length-1],r=n.x-s.x,a=n.y-s.y,o,d=0;i&&(o=n.x-i.x,d=n.y-i.y),si(t,"track",{state:s.state,x:e.clientX,y:e.clientY,dx:r,dy:a,ddx:o,ddy:d,sourceEvent:e,hover(){return Fr(e.clientX,e.clientY)}})}ii({name:"tap",deps:["mousedown","click","touchstart","touchend"],flow:{start:["mousedown","touchstart"],end:["click","touchend"]},emits:["tap"],info:{x:NaN,y:NaN,prevent:!1},reset(){this.info.x=NaN,this.info.y=NaN,this.info.prevent=!1},mousedown(s){ee(s)&&(this.info.x=s.clientX,this.info.y=s.clientY)},click(s){ee(s)&&Os(this.info,s)},touchstart(s){let t=s.changedTouches[0];this.info.x=t.clientX,this.info.y=t.clientY},touchend(s){Os(this.info,s.changedTouches[0],s)}});function Os(s,t,e){let i=Math.abs(t.clientX-s.x),n=Math.abs(t.clientY-s.y),r=q(e||t);!r||Br[r.localName]&&r.hasAttribute("disabled")||(isNaN(i)||isNaN(n)||i<=Ms&&n<=Ms||Nr(t))&&(s.prevent||si(r,"tap",{x:t.clientX,y:t.clientY,sourceEvent:t,preventer:e}))}var Kr=s=>class extends s{static get properties(){return{disabled:{type:Boolean,value:!1,observer:"_disabledChanged",reflectToAttribute:!0,sync:!0}}}_disabledChanged(e){this._setAriaDisabled(e)}_setAriaDisabled(e){e?this.setAttribute("aria-disabled","true"):this.removeAttribute("aria-disabled")}click(){this.disabled||super.click()}},le=$(Kr);var Wr=s=>class extends s{ready(){super.ready(),this.addEventListener("keydown",e=>{this._onKeyDown(e)}),this.addEventListener("keyup",e=>{this._onKeyUp(e)})}_onKeyDown(e){switch(e.key){case"Enter":this._onEnter(e);break;case"Escape":this._onEscape(e);break;default:break}}_onKeyUp(e){}_onEnter(e){}_onEscape(e){}},R=$(Wr);var de=s=>class extends le(R(s)){get _activeKeys(){return[" "]}ready(){super.ready(),ti(this,"down",e=>{this._shouldSetActive(e)&&this._setActive(!0)}),ti(this,"up",()=>{this._setActive(!1)})}disconnectedCallback(){super.disconnectedCallback(),this._setActive(!1)}_shouldSetActive(e){return!this.disabled}_onKeyDown(e){super._onKeyDown(e),this._shouldSetActive(e)&&this._activeKeys.includes(e.key)&&(this._setActive(!0),document.addEventListener("keyup",i=>{this._activeKeys.includes(i.key)&&this._setActive(!1)},{once:!0}))}_setActive(e){this.toggleAttribute("active",e)}};var ri=!1;window.addEventListener("keydown",()=>{ri=!0},{capture:!0});window.addEventListener("mousedown",()=>{ri=!1},{capture:!0});function Ae(){let s=document.activeElement||document.body;for(;s.shadowRoot&&s.shadowRoot.activeElement;)s=s.shadowRoot.activeElement;return s}function H(){return ri}function Ls(s){let t=s.style;if(t.visibility==="hidden"||t.display==="none")return!0;let e=window.getComputedStyle(s);return e.visibility==="hidden"||e.display==="none"}function Gr(s,t){let e=Math.max(s.tabIndex,0),i=Math.max(t.tabIndex,0);return e===0||i===0?i>e:e>i}function Jr(s,t){let e=[];for(;s.length>0&&t.length>0;)Gr(s[0],t[0])?e.push(t.shift()):e.push(s.shift());return e.concat(s,t)}function ni(s){let t=s.length;if(t<2)return s;let e=Math.ceil(t/2),i=ni(s.slice(0,e)),n=ni(s.slice(e));return Jr(i,n)}function te(s){return s.checkVisibility?!s.checkVisibility({visibilityProperty:!0}):s.offsetParent===null&&s.clientWidth===0&&s.clientHeight===0?!0:Ls(s)}function Yr(s){return s.matches('[tabindex="-1"]')?!1:s.matches("input, select, textarea, button, object")?s.matches(":not([disabled])"):s.matches("a[href], area[href], iframe, [tabindex], [contentEditable]")}function ce(s){return s.getRootNode().activeElement===s}function Zr(s){if(!Yr(s))return-1;let t=s.getAttribute("tabindex")||0;return Number(t)}function Bs(s,t){if(s.nodeType!==Node.ELEMENT_NODE||Ls(s))return!1;let e=s,i=Zr(e),n=i>0;i>=0&&t.push(e);let r=[];return e.localName==="slot"?r=e.assignedNodes({flatten:!0}):r=(e.shadowRoot||e).children,[...r].forEach(a=>{n=Bs(a,t)||n}),n}function Ns(s){let t=[];return Bs(s,t)?ni(t):t}var Xr=s=>class extends s{get _keyboardActive(){return H()}ready(){this.addEventListener("focusin",e=>{this._shouldSetFocus(e)&&this._setFocused(!0)}),this.addEventListener("focusout",e=>{this._shouldRemoveFocus(e)&&this._setFocused(!1)}),super.ready()}disconnectedCallback(){super.disconnectedCallback(),this.hasAttribute("focused")&&this._setFocused(!1)}focus(e){super.focus(e),e?.focusVisible!==!1&&this.setAttribute("focus-ring","")}_setFocused(e){this.toggleAttribute("focused",e),this.toggleAttribute("focus-ring",e&&this._keyboardActive)}_shouldSetFocus(e){return!0}_shouldRemoveFocus(e){return!0}},he=$(Xr);var Ze=s=>class extends le(s){static get properties(){return{tabindex:{type:Number,reflectToAttribute:!0,observer:"_tabindexChanged",sync:!0},_lastTabIndex:{type:Number}}}_disabledChanged(e,i){super._disabledChanged(e,i),!this.__shouldAllowFocusWhenDisabled()&&(e?(this.tabindex!==void 0&&(this._lastTabIndex=this.tabindex),this.setAttribute("tabindex","-1")):i&&(this._lastTabIndex!==void 0?this.setAttribute("tabindex",this._lastTabIndex):this.tabindex=void 0))}_tabindexChanged(e){this.__shouldAllowFocusWhenDisabled()||this.disabled&&e!==-1&&(this._lastTabIndex=e,this.setAttribute("tabindex","-1"))}focus(e){(!this.disabled||this.__shouldAllowFocusWhenDisabled())&&super.focus(e)}__shouldAllowFocusWhenDisabled(){return!1}};var Qr=["mousedown","mouseup","click","dblclick","keypress","keydown","keyup"],ue=s=>class extends de(Ze(he(s))){constructor(){super(),this.__onInteractionEvent=this.__onInteractionEvent.bind(this),Qr.forEach(e=>{this.addEventListener(e,this.__onInteractionEvent,!0)}),this.tabindex=0}get _activeKeys(){return["Enter"," "]}ready(){super.ready(),this.hasAttribute("role")||this.setAttribute("role","button"),this.__shouldAllowFocusWhenDisabled()&&this.style.setProperty("--_vaadin-button-disabled-pointer-events","auto")}_onKeyDown(e){super._onKeyDown(e),!(e.altKey||e.shiftKey||e.ctrlKey||e.metaKey)&&this._activeKeys.includes(e.key)&&(e.preventDefault(),this.click())}__onInteractionEvent(e){this.__shouldSuppressInteractionEvent(e)&&e.stopImmediatePropagation()}__shouldSuppressInteractionEvent(e){return this.disabled}};var ai=class extends ue(A(x(y(w(g))))){static get is(){return"vaadin-button"}static get styles(){return Es}static get properties(){return{disabled:{type:Boolean,value:!1,observer:"_disabledChanged",reflectToAttribute:!0,sync:!0}}}render(){return l`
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
    `}ready(){super.ready(),this._tooltipController=new T(this),this.addController(this._tooltipController)}__shouldAllowFocusWhenDisabled(){return window.Vaadin.featureFlags.accessibleDisabledButtons}};b(ai);var js=(s,t=s)=>f`
  :host {
    align-items: baseline;
    column-gap: var(--vaadin-${m(t)}-gap, var(--vaadin-gap-s));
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

  [part='${m(s)}'],
  ::slotted(input),
  [part='label'],
  ::slotted(label) {
    grid-row: 1;
  }

  [part='label'],
  ::slotted(label) {
    font-size: var(--vaadin-${m(t)}-label-font-size, var(--vaadin-input-field-label-font-size, inherit));
    line-height: var(--vaadin-${m(t)}-label-line-height, var(--vaadin-input-field-label-line-height, inherit));
    font-weight: var(--vaadin-${m(t)}-label-font-weight, var(--vaadin-input-field-label-font-weight, 500));
    color: var(--vaadin-${m(t)}-label-color, var(--vaadin-input-field-label-color, var(--vaadin-text-color)));
    word-break: break-word;
    cursor: var(--_cursor);
  }

  [part='${m(s)}'],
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
    margin-inline-end: calc(min(0px, (24px - 100%) / -2) - var(--vaadin-${m(t)}-gap, var(--vaadin-gap-s))) !important;
  }

  /* Control container (checkbox, radio button) */
  [part='${m(s)}'] {
    background: var(--vaadin-${m(t)}-background, var(--vaadin-background-color));
    border-color: var(--vaadin-${m(t)}-border-color, var(--vaadin-input-field-border-color, var(--vaadin-border-color)));
    border-radius: var(--vaadin-${m(t)}-border-radius, var(--vaadin-radius-s));
    border-style: var(--_border-style, solid);
    --_border-width: var(--vaadin-${m(t)}-border-width, var(--vaadin-input-field-border-width, 1px));
    border-width: var(--_border-width);
    box-sizing: border-box;
    --_color: var(--vaadin-${m(t)}-marker-color, var(--vaadin-${m(t)}-background, var(--vaadin-background-color)));
    color: var(--_color);
    height: var(--vaadin-${m(t)}-size, 1lh);
    width: var(--vaadin-${m(t)}-size, 1lh);
    position: relative;
    cursor: var(--_cursor);
    display: flex;
    align-items: center;
    justify-content: center;
  }

  :host(:is([checked], [indeterminate])) {
    --vaadin-${m(t)}-background: var(--vaadin-text-color);
    --vaadin-${m(t)}-border-color: transparent;
  }

  :host([disabled]) {
    --vaadin-${m(t)}-background: var(--vaadin-input-field-disabled-background, var(--vaadin-background-container-strong));
    --vaadin-${m(t)}-border-color: transparent;
    --vaadin-${m(t)}-marker-color: var(--vaadin-text-color-disabled);
  }

  /* Focus ring */
  :host([focus-ring]) [part='${m(s)}'] {
    outline: var(--vaadin-focus-ring-width) solid var(--vaadin-focus-ring-color);
    outline-offset: calc(var(--_border-width) * -1);
  }

  :host([focus-ring]:is([checked], [indeterminate])) [part='${m(s)}'] {
    outline-offset: 1px;
  }

  :host([readonly][focus-ring]) [part='${m(s)}'] {
    --vaadin-${m(t)}-border-color: transparent;
    outline-offset: calc(var(--_border-width) * -1);
    outline-style: dashed;
  }

  /* Checked indicator (checkmark, dot) */
  [part='${m(s)}']::after {
    content: '\\2003' / '';
    background: currentColor;
    border-radius: inherit;
    display: flex;
    align-items: center;
    --_filter: var(--vaadin-${m(t)}-marker-color, saturate(0) invert(1) hue-rotate(180deg) contrast(100) brightness(100));
    filter: var(--_filter);
  }

  :host(:not([checked], [indeterminate])) [part='${m(s)}']::after {
    opacity: 0;
  }

  @media (forced-colors: active) {
    :host(:is([checked], [indeterminate])) {
      --vaadin-${m(t)}-border-color: CanvasText !important;
    }

    :host(:is([checked], [indeterminate])) [part='${m(s)}'] {
      background: SelectedItem !important;
    }

    :host(:is([checked], [indeterminate])) [part='${m(s)}']::after {
      background: SelectedItemText !important;
    }

    :host([readonly]) [part='${m(s)}']::after {
      background: CanvasText !important;
    }

    :host([disabled]) {
      --vaadin-${m(t)}-border-color: GrayText !important;
    }

    :host([disabled]) [part='${m(s)}']::after {
      background: GrayText !important;
    }
  }
`;var Xe=f`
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
`;var ea=f`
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
`,Fs=[Xe,js("checkbox"),ea];var ta=s=>class extends he(Ze(s)){static get properties(){return{autofocus:{type:Boolean},focusElement:{type:Object,readOnly:!0,observer:"_focusElementChanged",sync:!0},_lastTabIndex:{value:0}}}constructor(){super(),this._boundOnBlur=this._onBlur.bind(this),this._boundOnFocus=this._onFocus.bind(this)}ready(){super.ready(),this.autofocus&&!this.disabled&&requestAnimationFrame(()=>{this.focus()})}focus(e){this.focusElement&&!this.disabled&&(this.focusElement.focus(),e?.focusVisible!==!1&&this.setAttribute("focus-ring",""))}blur(){this.focusElement&&this.focusElement.blur()}click(){this.focusElement&&!this.disabled&&this.focusElement.click()}_focusElementChanged(e,i){e?(e.disabled=this.disabled,this._addFocusListeners(e),this.__forwardTabIndex(this.tabindex)):i&&this._removeFocusListeners(i)}_addFocusListeners(e){e.addEventListener("blur",this._boundOnBlur),e.addEventListener("focus",this._boundOnFocus)}_removeFocusListeners(e){e.removeEventListener("blur",this._boundOnBlur),e.removeEventListener("focus",this._boundOnFocus)}_onFocus(e){e.stopPropagation(),this.dispatchEvent(new Event("focus"))}_onBlur(e){e.stopPropagation(),this.dispatchEvent(new Event("blur"))}_shouldSetFocus(e){return e.target===this.focusElement}_shouldRemoveFocus(e){return e.target===this.focusElement}_disabledChanged(e,i){super._disabledChanged(e,i),this.focusElement&&(this.focusElement.disabled=e),e&&this.blur()}_tabindexChanged(e){this.__forwardTabIndex(e)}__forwardTabIndex(e){e!==void 0&&this.focusElement&&(this.focusElement.tabIndex=e,e!==-1&&(this.tabindex=void 0)),this.disabled&&e&&(e!==-1&&(this._lastTabIndex=e),this.tabindex=void 0),e===void 0&&this.hasAttribute("tabindex")&&this.removeAttribute("tabindex")}},K=$(ta);var oi=new WeakMap;function ia(s){return oi.has(s)||oi.set(s,new Set),oi.get(s)}function sa(s,t){let e=document.createElement("style");e.textContent=s,t===document?document.head.appendChild(e):t.insertBefore(e,t.firstChild)}var na=s=>class extends s{get slotStyles(){return[]}connectedCallback(){super.connectedCallback(),this.__applySlotStyles()}__applySlotStyles(){let e=this.getRootNode(),i=ia(e);this.slotStyles.forEach(n=>{i.has(n)||(sa(n,e),i.add(n))})}},Qe=$(na);var ra=s=>class extends s{static get properties(){return{stateTarget:{type:Object,observer:"_stateTargetChanged"}}}static get delegateAttrs(){return[]}static get delegateProps(){return[]}ready(){super.ready(),this._createDelegateAttrsObserver(),this._createDelegatePropsObserver()}_stateTargetChanged(e){e&&(this._ensureAttrsDelegated(),this._ensurePropsDelegated())}_createDelegateAttrsObserver(){this._createMethodObserver(`_delegateAttrsChanged(${this.constructor.delegateAttrs.join(", ")})`)}_createDelegatePropsObserver(){this._createMethodObserver(`_delegatePropsChanged(${this.constructor.delegateProps.join(", ")})`)}_ensureAttrsDelegated(){this.constructor.delegateAttrs.forEach(e=>{this._delegateAttribute(e,this[e])})}_ensurePropsDelegated(){this.constructor.delegateProps.forEach(e=>{this._delegateProperty(e,this[e])})}_delegateAttrsChanged(...e){this.constructor.delegateAttrs.forEach((i,n)=>{this._delegateAttribute(i,e[n])})}_delegatePropsChanged(...e){this.constructor.delegateProps.forEach((i,n)=>{this._delegateProperty(i,e[n])})}_delegateAttribute(e,i){this.stateTarget&&(e==="invalid"&&this._delegateAttribute("aria-invalid",i?"true":!1),typeof i=="boolean"?this.stateTarget.toggleAttribute(e,i):i?this.stateTarget.setAttribute(e,i):this.stateTarget.removeAttribute(e))}_delegateProperty(e,i){this.stateTarget&&(this.stateTarget[e]=i)}},W=$(ra);var aa=s=>class extends s{static get properties(){return{inputElement:{type:Object,readOnly:!0,observer:"_inputElementChanged",sync:!0},type:{type:String,readOnly:!0},value:{type:String,value:"",observer:"_valueChanged",notify:!0,sync:!0}}}constructor(){super(),this._boundOnInput=this._onInput.bind(this),this._boundOnChange=this._onChange.bind(this)}get _hasValue(){return this.value!=null&&this.value!==""}get _inputElementValueProperty(){return"value"}get _inputElementValue(){return this.inputElement?this.inputElement[this._inputElementValueProperty]:void 0}set _inputElementValue(e){this.inputElement&&(this.inputElement[this._inputElementValueProperty]=e)}clear(){this.value="",this._inputElementValue=""}_addInputListeners(e){e.addEventListener("input",this._boundOnInput),e.addEventListener("change",this._boundOnChange)}_removeInputListeners(e){e.removeEventListener("input",this._boundOnInput),e.removeEventListener("change",this._boundOnChange)}_forwardInputValue(e){this.inputElement&&(this._inputElementValue=e??"")}_inputElementChanged(e,i){e?this._addInputListeners(e):i&&this._removeInputListeners(i)}_onInput(e){let i=e.composedPath()[0];this.__userInput=e.isTrusted,this.value=i.value,this.__userInput=!1}_onChange(e){}_toggleHasValue(e){this.toggleAttribute("has-value",e)}_valueChanged(e,i){this._toggleHasValue(this._hasValue),!(e===""&&i===void 0)&&(this.__userInput||this._forwardInputValue(e))}},pe=$(aa);var Vs=s=>class extends W(le(pe(s))){static get properties(){return{checked:{type:Boolean,value:!1,notify:!0,reflectToAttribute:!0,sync:!0}}}static get delegateProps(){return[...super.delegateProps,"checked"]}_onChange(e){let i=e.target;this._toggleChecked(i.checked)}_toggleChecked(e){this.checked=e}};var li=new Map;function di(s){return li.has(s)||li.set(s,new WeakMap),li.get(s)}function zs(s,t){s&&s.removeAttribute(t)}function Us(s,t){if(!s||!t)return;let e=di(t);if(e.has(s))return;let i=Fe(s.getAttribute(t));e.set(s,new Set(i))}function qs(s,t){if(!s||!t)return;let e=di(t),i=e.get(s);!i||i.size===0?s.removeAttribute(t):Ot(s,t,Ce(i)),e.delete(s)}function G(s,t,e={newId:null,oldId:null,fromUser:!1}){if(!s||!t)return;let{newId:i,oldId:n,fromUser:r}=e,a=di(t),o=a.get(s);if(!r&&o){n&&o.delete(n),i&&o.add(i);return}r&&(o?i||a.delete(s):Us(s,t),zs(s,t)),ss(s,t,n);let d=i||Ce(o);d&&Ot(s,t,d)}function Hs(s,t){Us(s,t),zs(s,t)}var et=class{constructor(t){this.host=t,this.__required=!1}setTarget(t){this.__target=t,this.__setAriaRequiredAttribute(this.__required),this.__setLabelIdToAriaAttribute(this.__labelId,this.__labelId),this.__labelIdFromUser!=null&&this.__setLabelIdToAriaAttribute(this.__labelIdFromUser,this.__labelIdFromUser,!0),this.__setErrorIdToAriaAttribute(this.__errorId),this.__setHelperIdToAriaAttribute(this.__helperId),this.setAriaLabel(this.__label)}setRequired(t){this.__setAriaRequiredAttribute(t),this.__required=t}setAriaLabel(t){this.__setAriaLabelToAttribute(t),this.__label=t}setLabelId(t,e=!1){let i=e?this.__labelIdFromUser:this.__labelId;this.__setLabelIdToAriaAttribute(t,i,e),e?this.__labelIdFromUser=t:this.__labelId=t}setErrorId(t){this.__setErrorIdToAriaAttribute(t,this.__errorId),this.__errorId=t}setHelperId(t){this.__setHelperIdToAriaAttribute(t,this.__helperId),this.__helperId=t}__setAriaLabelToAttribute(t){this.__target&&(t?(Hs(this.__target,"aria-labelledby"),this.__target.setAttribute("aria-label",t)):this.__label&&(qs(this.__target,"aria-labelledby"),this.__target.removeAttribute("aria-label")))}__setLabelIdToAriaAttribute(t,e,i){G(this.__target,"aria-labelledby",{newId:t,oldId:e,fromUser:i})}__setErrorIdToAriaAttribute(t,e){G(this.__target,"aria-describedby",{newId:t,oldId:e,fromUser:!1})}__setHelperIdToAriaAttribute(t,e){G(this.__target,"aria-describedby",{newId:t,oldId:e,fromUser:!1})}__setAriaRequiredAttribute(t){this.__target&&(["input","textarea"].includes(this.__target.localName)||(t?this.__target.setAttribute("aria-required","true"):this.__target.removeAttribute("aria-required")))}};var D=document.createElement("div");D.style.position="fixed";D.style.clip="rect(0px, 0px, 0px, 0px)";D.setAttribute("aria-live","polite");document.body.appendChild(D);var tt;function Ks(s,t={}){let e=t.mode||"polite",i=t.timeout??150;e==="alert"?(D.removeAttribute("aria-live"),D.removeAttribute("role"),tt=P.debounce(tt,ls,()=>{D.setAttribute("role","alert")})):(tt&&tt.cancel(),D.removeAttribute("role"),D.setAttribute("aria-live",e)),D.textContent="",setTimeout(()=>{D.textContent=s},i)}var O=class extends S{constructor(t,e,i,n={}){super(t,e,i,{...n,useUniqueId:!0})}initCustomNode(t){this.__updateNodeId(t),this.__notifyChange(t)}teardownNode(t){let e=this.getSlotChild();e&&e!==this.defaultNode?this.__notifyChange(e):(this.restoreDefaultNode(),this.updateDefaultNode(this.node))}attachDefaultNode(){let t=super.attachDefaultNode();return t&&this.__updateNodeId(t),t}restoreDefaultNode(){}updateDefaultNode(t){this.__notifyChange(t)}observeNode(t){this.__nodeObserver&&this.__nodeObserver.disconnect(),this.__nodeObserver=new MutationObserver(e=>{e.forEach(i=>{let n=i.target,r=n===this.node;i.type==="attributes"?r&&this.__updateNodeId(n):(r||n.parentElement===this.node)&&this.__notifyChange(this.node)})}),this.__nodeObserver.observe(t,{attributes:!0,attributeFilter:["id"],childList:!0,subtree:!0,characterData:!0})}__hasContent(t){return t?t.nodeType===Node.ELEMENT_NODE&&(customElements.get(t.localName)||t.children.length>0)||t.textContent&&t.textContent.trim()!=="":!1}__notifyChange(t){this.dispatchEvent(new CustomEvent("slot-content-changed",{detail:{hasContent:this.__hasContent(t),node:t}}))}__updateNodeId(t){let e=!this.nodes||t===this.nodes[0];t.nodeType===Node.ELEMENT_NODE&&(!this.multiple||e)&&!t.id&&(t.id=this.defaultId)}};var it=class extends O{constructor(t){super(t,"error-message","div")}setErrorMessage(t){this.errorMessage=t,this.updateDefaultNode(this.node)}setInvalid(t){this.invalid=t,this.updateDefaultNode(this.node)}initAddedNode(t){t!==this.defaultNode&&this.initCustomNode(t)}initNode(t){this.updateDefaultNode(t)}initCustomNode(t){t.textContent&&!this.errorMessage&&(this.errorMessage=t.textContent.trim()),super.initCustomNode(t)}restoreDefaultNode(){this.attachDefaultNode()}updateDefaultNode(t){let{errorMessage:e,invalid:i}=this,n=!!(i&&e&&e.trim()!=="");t&&(t.textContent=n?e:"",t.hidden=!n,n&&Ks(e,{mode:"assertive"})),super.updateDefaultNode(t)}};var st=class extends O{constructor(t){super(t,"helper",null)}setHelperText(t){this.helperText=t,this.getSlotChild()||this.restoreDefaultNode(),this.node===this.defaultNode&&this.updateDefaultNode(this.node)}restoreDefaultNode(){let{helperText:t}=this;if(t&&t.trim()!==""){this.tagName="div";let e=this.attachDefaultNode();this.observeNode(e)}}updateDefaultNode(t){t&&(t.textContent=this.helperText),super.updateDefaultNode(t)}initCustomNode(t){super.initCustomNode(t),this.observeNode(t)}};var fe=class extends O{constructor(t){super(t,"label","label")}setLabel(t){this.label=t,this.getSlotChild()||this.restoreDefaultNode(),this.node===this.defaultNode&&this.updateDefaultNode(this.node)}restoreDefaultNode(){let{label:t}=this;if(t&&t.trim()!==""){let e=this.attachDefaultNode();this.observeNode(e)}}updateDefaultNode(t){t&&(t.textContent=this.label),super.updateDefaultNode(t)}initCustomNode(t){super.initCustomNode(t),this.observeNode(t)}};var Ws=s=>class extends s{static get properties(){return{label:{type:String,observer:"_labelChanged"}}}constructor(){super(),this._labelController=new fe(this),this._labelController.addEventListener("slot-content-changed",e=>{this.toggleAttribute("has-label",e.detail.hasContent)})}get _labelId(){return this._labelNode?.id}get _labelNode(){return this._labelController.node}ready(){super.ready(),this.addController(this._labelController)}_labelChanged(e){this._labelController.setLabel(e)}};var oa=s=>class extends s{static get properties(){return{invalid:{type:Boolean,reflectToAttribute:!0,notify:!0,value:!1,sync:!0},manualValidation:{type:Boolean,value:!1},required:{type:Boolean,reflectToAttribute:!0,sync:!0}}}validate(){let t=this.checkValidity();return this._setInvalid(!t),this.dispatchEvent(new CustomEvent("validated",{detail:{valid:t}})),t}checkValidity(){return!this.required||!!this.value}_setInvalid(t){this._shouldSetInvalid(t)&&(this.invalid=t)}_shouldSetInvalid(t){return!0}_requestValidation(){this.manualValidation||this.validate()}},nt=$(oa);var me=s=>class extends nt(Ws(s)){static get properties(){return{ariaTarget:{type:Object,observer:"_ariaTargetChanged"},errorMessage:{type:String,observer:"_errorMessageChanged"},helperText:{type:String,observer:"_helperTextChanged"},accessibleName:{type:String,observer:"_accessibleNameChanged"},accessibleNameRef:{type:String,observer:"_accessibleNameRefChanged"}}}static get observers(){return["_invalidChanged(invalid)","_requiredChanged(required)"]}constructor(){super(),this._fieldAriaController=new et(this),this._helperController=new st(this),this._errorController=new it(this),this._errorController.addEventListener("slot-content-changed",e=>{this.toggleAttribute("has-error-message",e.detail.hasContent)}),this._labelController.addEventListener("slot-content-changed",e=>{let{hasContent:i,node:n}=e.detail;this.__labelChanged(i,n)}),this._helperController.addEventListener("slot-content-changed",e=>{let{hasContent:i,node:n}=e.detail;this.toggleAttribute("has-helper",i),this.__helperChanged(i,n)})}get _errorNode(){return this._errorController.node}get _helperNode(){return this._helperController.node}ready(){super.ready(),this.addController(this._fieldAriaController),this.addController(this._helperController),this.addController(this._errorController)}__helperChanged(e,i){e?this._fieldAriaController.setHelperId(i.id):this._fieldAriaController.setHelperId(null)}_accessibleNameChanged(e){this._fieldAriaController.setAriaLabel(e)}_accessibleNameRefChanged(e){this._fieldAriaController.setLabelId(e,!0)}__labelChanged(e,i){e?this._fieldAriaController.setLabelId(i.id):this._fieldAriaController.setLabelId(null)}_errorMessageChanged(e){this._errorController.setErrorMessage(e)}_helperTextChanged(e){this._helperController.setHelperText(e)}_ariaTargetChanged(e){e&&this._fieldAriaController.setTarget(e)}_requiredChanged(e){this._fieldAriaController.setRequired(e)}_invalidChanged(e){this._errorController.setInvalid(e),setTimeout(()=>{if(e){let i=this._errorNode;this._fieldAriaController.setErrorId(i?.id)}else this._fieldAriaController.setErrorId(null)})}};var ve=class extends S{constructor(t,e,i={}){let{uniqueIdPrefix:n}=i;super(t,"input","input",{initializer:(r,a)=>{a.value&&(r.value=a.value),a.type&&r.setAttribute("type",a.type),r.id=this.defaultId,typeof e=="function"&&e(r)},useUniqueId:!0,uniqueIdPrefix:n})}};var ge=class{constructor(t,e){this.input=t,this.__preventDuplicateLabelClick=this.__preventDuplicateLabelClick.bind(this),e.addEventListener("slot-content-changed",i=>{this.__initLabel(i.detail.node)}),this.__initLabel(e.node)}__initLabel(t){t&&(t.addEventListener("click",this.__preventDuplicateLabelClick),this.input&&t.setAttribute("for",this.input.id))}__preventDuplicateLabelClick(){let t=e=>{e.stopImmediatePropagation(),this.input.removeEventListener("click",t)};this.input.addEventListener("click",t)}};var Gs=s=>class extends Qe(me(Vs(K(de(s))))){static get properties(){return{indeterminate:{type:Boolean,notify:!0,value:!1,reflectToAttribute:!0},name:{type:String,value:""},readonly:{type:Boolean,value:!1,reflectToAttribute:!0}}}static get observers(){return["__readonlyChanged(readonly, inputElement)"]}static get delegateProps(){return[...super.delegateProps,"indeterminate"]}static get delegateAttrs(){return[...super.delegateAttrs,"name","invalid","required"]}constructor(){super(),this._setType("checkbox"),this._boundOnInputClick=this._onInputClick.bind(this),this.value="on",this.tabindex=0}get slotStyles(){return[`
          ${this.localName} > input[slot='input'] {
            opacity: 0;
          }
        `]}ready(){super.ready(),this.addController(new ve(this,e=>{this._setInputElement(e),this._setFocusElement(e),this.stateTarget=e,this.ariaTarget=e})),this.addController(new ge(this.inputElement,this._labelController)),this._createPropertyObserver("checked","_checkedChanged")}_shouldSetActive(e){let[i]=e.composedPath(),n=i===this.inputElement||i.part.contains("required-indicator")||this._labelNode.contains(i)&&!i.closest("a");return this.readonly||!n?!1:super._shouldSetActive(e)}_addInputListeners(e){super._addInputListeners(e),e.addEventListener("click",this._boundOnInputClick)}_removeInputListeners(e){super._removeInputListeners(e),e.removeEventListener("click",this._boundOnInputClick)}_onInputClick(e){this.readonly&&e.preventDefault()}__readonlyChanged(e,i){i&&(e?i.setAttribute("aria-readonly","true"):i.removeAttribute("aria-readonly"))}_toggleChecked(e){this.indeterminate&&(this.indeterminate=!1),super._toggleChecked(e)}checkValidity(){return!this.required||!!this.checked}_setFocused(e){super._setFocused(e),!e&&document.hasFocus()&&this._requestValidation()}_checkedChanged(e,i){(e||i)&&this._requestValidation()}_requiredChanged(e){super._requiredChanged(e),e===!1&&this._requestValidation()}_onRequiredIndicatorClick(){this._labelNode.click()}};var ci=class extends Gs(A(x(y(w(g))))){static get is(){return"vaadin-checkbox"}static get styles(){return Fs}render(){return l`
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
    `}ready(){super.ready(),this._tooltipController=new T(this),this._tooltipController.setAriaTarget(this.inputElement),this.addController(this._tooltipController)}};b(ci);var rt=s=>s.test(navigator.userAgent),hi=s=>s.test(navigator.platform),la=s=>s.test(navigator.vendor),Uc=rt(/Android/u),qc=rt(/Chrome/u)&&la(/Google Inc/u),Hc=rt(/Firefox/u),da=hi(/^iPad/u)||hi(/^Mac/u)&&navigator.maxTouchPoints>1,ca=hi(/^iPhone/u),Js=ca||da,Kc=rt(/^((?!chrome|android).)*safari/iu),Ys=(()=>{try{return document.createEvent("TouchEvent"),!0}catch{return!1}})();var at=class{saveFocus(t){this.focusNode=t||Ae()}restoreFocus(t){let e=this.focusNode;if(!e)return;let i={preventScroll:t?t.preventScroll:!1,focusVisible:t?t.focusVisible:!1};Ae()===document.body?setTimeout(()=>e.focus(i)):e.focus(i),this.focusNode=null}};var ui=[];var ot=class{constructor(t){this.host=t,this.__trapNode=null,this.__onKeyDown=this.__onKeyDown.bind(this)}get __focusableElements(){return Ns(this.__trapNode)}get __focusedElementIndex(){let t=this.__focusableElements;return t.indexOf(t.filter(ce).pop())}hostConnected(){document.addEventListener("keydown",this.__onKeyDown)}hostDisconnected(){document.removeEventListener("keydown",this.__onKeyDown)}trapFocus(t){if(this.__trapNode=t,this.__focusableElements.length===0)throw this.__trapNode=null,new Error("The trap node should have at least one focusable descendant or be focusable itself.");ui.push(this),this.__focusedElementIndex===-1&&this.__focusableElements[0].focus({focusVisible:H()})}releaseFocus(){this.__trapNode=null,ui.pop()}__onKeyDown(t){if(this.__trapNode&&this===Array.from(ui).pop()&&t.key==="Tab"){if(t.defaultPrevented)return;t.preventDefault();let e=t.shiftKey;this.__focusNextElement(e)}}__focusNextElement(t=!1){let e=this.__focusableElements,i=t?-1:1,n=this.__focusedElementIndex,r=(e.length+n+i)%e.length,a=e[r];a.focus({focusVisible:!0}),a.localName==="input"&&a.select()}};var Zs=s=>class extends s{static get properties(){return{focusTrap:{type:Boolean,value:!1},restoreFocusOnClose:{type:Boolean,value:!1},restoreFocusNode:{type:HTMLElement}}}constructor(){super(),this.__focusTrapController=new ot(this),this.__focusRestorationController=new at}get _contentRoot(){return this}ready(){super.ready(),this.addController(this.__focusTrapController),this.addController(this.__focusRestorationController)}get _focusTrapRoot(){return this.$.overlay}_resetFocus(){if(this.focusTrap&&this.__focusTrapController.releaseFocus(),this.restoreFocusOnClose&&this._shouldRestoreFocus()){let e=H(),i=!e;this.__focusRestorationController.restoreFocus({preventScroll:i,focusVisible:e})}}_saveFocus(){this.restoreFocusOnClose&&this.__focusRestorationController.saveFocus(this.restoreFocusNode)}_trapFocus(){this.focusTrap&&!te(this._focusTrapRoot)&&this.__focusTrapController.trapFocus(this._focusTrapRoot)}_shouldRestoreFocus(){let e=Ae();return e===document.body||this._deepContains(e)}_deepContains(e){if(this._contentRoot.contains(e))return!0;let i=e,n=e.ownerDocument;for(;i&&i!==n&&i!==this._contentRoot;)i=i.parentNode||i.host;return i===this._contentRoot}};var lt=new Set,dt=()=>[...lt].filter(s=>!s.hasAttribute("closing")),ha=s=>{let t=dt(),e=t.indexOf(s);return e===-1?[]:t.slice(e+1)},ua=(s,t)=>s._deepContains(t),Xs=(s,t=e=>!0)=>{let e=dt().filter(t);return s===e.pop()},Qs=s=>class extends s{get _last(){return Xs(this)}get _isAttached(){return lt.has(this)}bringToFront(){if(Xs(this))return;let e=ha(this),i=e.filter(n=>n._hasOverlayPositionMixin&&ua(this,n));i.length!==e.length&&[this,...i].forEach(n=>{n.matches(":popover-open")&&(n.hidePopover(),n.showPopover()),n._removeAttachedInstance(),n._appendAttachedInstance()})}_enterModalState(){document.body.style.pointerEvents!=="none"&&(this._previousDocumentPointerEvents=document.body.style.pointerEvents,document.body.style.pointerEvents="none"),dt().forEach(e=>{e!==this&&e.toggleAttribute("suppressed",!0)})}_exitModalState(){this._previousDocumentPointerEvents!==void 0&&(document.body.style.pointerEvents=this._previousDocumentPointerEvents,delete this._previousDocumentPointerEvents);let e=dt(),i;for(;(i=e.pop())&&!(i!==this&&(i.toggleAttribute("suppressed",!1),!i.modeless)););}_appendAttachedInstance(){lt.add(this)}_removeAttachedInstance(){this._isAttached&&lt.delete(this)}};function en(s,t){let e=null,i,n=document.documentElement;function r(){i&&clearTimeout(i),e?.disconnect(),e=null}function a(o=!1,d=1){r();let{left:u,top:v,width:_,height:C}=s.getBoundingClientRect();if(o||t(),!_||!C)return;let k=Math.floor(v),M=Math.floor(n.clientWidth-(u+_)),L=Math.floor(n.clientHeight-(v+C)),Fn=Math.floor(u),Vn={rootMargin:`${-k}px ${-M}px ${-L}px ${-Fn}px`,threshold:Math.max(0,Math.min(1,d))||1},Ni=!0;function zn(Un){let _t=Un[0].intersectionRatio;if(_t!==d){if(!Ni)return a();_t?a(!1,_t):i=setTimeout(()=>{a(!1,1e-7)},1e3)}Ni=!1}e=new IntersectionObserver(zn,Vn),e.observe(s)}return a(!0),r}function E(s,t,e){let i=[s];s.owner&&i.push(s.owner),typeof e=="string"?i.forEach(n=>{n.setAttribute(t,e)}):e?i.forEach(n=>{n.setAttribute(t,"")}):i.forEach(n=>{n.removeAttribute(t)})}var ct=s=>class extends Zs(Qs(s)){static get properties(){return{opened:{type:Boolean,notify:!0,observer:"_openedChanged",reflectToAttribute:!0,sync:!0},owner:{type:Object,sync:!0},model:{type:Object,sync:!0},renderer:{type:Object,sync:!0},modeless:{type:Boolean,value:!1,reflectToAttribute:!0,observer:"_modelessChanged",sync:!0},hidden:{type:Boolean,reflectToAttribute:!0,observer:"_hiddenChanged",sync:!0},withBackdrop:{type:Boolean,value:!1,reflectToAttribute:!0,observer:"_withBackdropChanged",sync:!0}}}static get observers(){return["_rendererOrDataChanged(renderer, owner, model, opened)"]}get _rendererRoot(){return this}constructor(){super(),this._boundMouseDownListener=this._mouseDownListener.bind(this),this._boundMouseUpListener=this._mouseUpListener.bind(this),this._boundOutsideClickListener=this._outsideClickListener.bind(this),this._boundKeydownListener=this._keydownListener.bind(this),Js&&(this._boundIosResizeListener=()=>this._detectIosNavbar())}firstUpdated(){super.firstUpdated(),this.popover="manual",this.addEventListener("click",()=>{}),this.$.backdrop&&this.$.backdrop.addEventListener("click",()=>{}),this.addEventListener("mouseup",()=>{document.activeElement===document.body&&this.$.overlay.getAttribute("tabindex")==="0"&&this.$.overlay.focus()}),this.addEventListener("animationcancel",()=>{this._flushAnimation("opening"),this._flushAnimation("closing")})}connectedCallback(){super.connectedCallback(),this._boundIosResizeListener&&(this._detectIosNavbar(),window.addEventListener("resize",this._boundIosResizeListener)),this.opened&&this._attachOverlay()}disconnectedCallback(){super.disconnectedCallback(),this.__scheduledOpen&&(cancelAnimationFrame(this.__scheduledOpen),this.__scheduledOpen=null),this._boundIosResizeListener&&window.removeEventListener("resize",this._boundIosResizeListener)}requestContentUpdate(){this.renderer&&this.renderer.call(this.owner,this._rendererRoot,this.owner,this.model)}close(e){let i=new CustomEvent("vaadin-overlay-close",{bubbles:!0,cancelable:!0,detail:{overlay:this,sourceEvent:e}});this.dispatchEvent(i),document.body.dispatchEvent(i),i.defaultPrevented||(this.opened=!1)}setBounds(e,i=!0){let n=this.$.overlay,r={...e};i&&n.style.position!=="absolute"&&(n.style.position="absolute"),Object.keys(r).forEach(a=>{r[a]!==null&&!isNaN(r[a])&&(r[a]=`${r[a]}px`)}),Object.assign(n.style,r)}_detectIosNavbar(){if(!this.opened)return;let e=window.innerHeight,n=window.innerWidth>e,r=document.documentElement.clientHeight;n&&r>e?this.style.setProperty("--vaadin-overlay-viewport-bottom",`${r-e}px`):this.style.setProperty("--vaadin-overlay-viewport-bottom","0px")}_shouldAddGlobalListeners(){return!this.modeless}_addGlobalListeners(){this.__hasGlobalListeners||(this.__hasGlobalListeners=!0,document.addEventListener("mousedown",this._boundMouseDownListener),document.addEventListener("mouseup",this._boundMouseUpListener),document.documentElement.addEventListener("click",this._boundOutsideClickListener,!0))}_removeGlobalListeners(){this.__hasGlobalListeners&&(this.__hasGlobalListeners=!1,document.removeEventListener("mousedown",this._boundMouseDownListener),document.removeEventListener("mouseup",this._boundMouseUpListener),document.documentElement.removeEventListener("click",this._boundOutsideClickListener,!0))}_rendererOrDataChanged(e,i,n,r){let a=this._oldOwner!==i||this._oldModel!==n;this._oldModel=n,this._oldOwner=i;let o=this._oldRenderer!==e,d=this._oldRenderer!==void 0;this._oldRenderer=e;let u=this._oldOpened!==r;this._oldOpened=r,o&&d&&(this._rendererRoot.innerHTML="",delete this._rendererRoot._$litPart$),r&&e&&(o||u||a)&&this.requestContentUpdate()}_modelessChanged(e){this.opened&&(this._shouldAddGlobalListeners()?this._addGlobalListeners():this._removeGlobalListeners()),e?this._exitModalState():this.opened&&this._enterModalState(),E(this,"modeless",e)}_withBackdropChanged(e){E(this,"with-backdrop",e)}_openedChanged(e,i){if(e){if(!this.isConnected){this.opened=!1;return}this._saveFocus(),this._animatedOpening(),this.__scheduledOpen=requestAnimationFrame(()=>{setTimeout(()=>{this._trapFocus();let n=new CustomEvent("vaadin-overlay-open",{detail:{overlay:this},bubbles:!0});this.dispatchEvent(n),document.body.dispatchEvent(n)})}),document.addEventListener("keydown",this._boundKeydownListener),this._shouldAddGlobalListeners()&&this._addGlobalListeners()}else i&&(this.__scheduledOpen&&(cancelAnimationFrame(this.__scheduledOpen),this.__scheduledOpen=null),this._resetFocus(),this._animatedClosing(),document.removeEventListener("keydown",this._boundKeydownListener),this._shouldAddGlobalListeners()&&this._removeGlobalListeners())}_hiddenChanged(e){e&&this.hasAttribute("closing")&&this._flushAnimation("closing")}_shouldAnimate(){let e=getComputedStyle(this),i=e.getPropertyValue("animation-name");return!(e.getPropertyValue("display")==="none")&&i&&i!=="none"}_enqueueAnimation(e,i){let n=`__${e}Handler`,r=a=>{a&&a.target!==this||(i(),this.removeEventListener("animationend",r),delete this[n])};this[n]=r,this.addEventListener("animationend",r)}_flushAnimation(e){let i=`__${e}Handler`;typeof this[i]=="function"&&this[i]()}_animatedOpening(){this._isAttached&&this.hasAttribute("closing")&&this._flushAnimation("closing"),this._attachOverlay(),this._appendAttachedInstance(),this.bringToFront(),this.modeless||this._enterModalState(),E(this,"opening",!0),this._shouldAnimate()?this._enqueueAnimation("opening",()=>{this._finishOpening()}):this._finishOpening()}_attachOverlay(){this.matches(":popover-open")||this.showPopover()}_finishOpening(){E(this,"opening",!1)}_finishClosing(){this._detachOverlay(),this._removeAttachedInstance(),this.toggleAttribute("suppressed",!1),E(this,"closing",!1),this.dispatchEvent(new CustomEvent("vaadin-overlay-closed"))}_animatedClosing(){this.hasAttribute("opening")&&this._flushAnimation("opening"),this._isAttached&&(this._exitModalState(),E(this,"closing",!0),this.dispatchEvent(new CustomEvent("vaadin-overlay-closing")),this._shouldAnimate()?this._enqueueAnimation("closing",()=>{this._finishClosing()}):this._finishClosing())}_detachOverlay(){this.hidePopover()}_mouseDownListener(e){this._mouseDownInside=e.composedPath().indexOf(this.$.overlay)>=0}_mouseUpListener(e){this._mouseUpInside=e.composedPath().indexOf(this.$.overlay)>=0}_shouldCloseOnOutsideClick(e){return this._last}_outsideClickListener(e){if(e.composedPath().includes(this.$.overlay)||this._mouseDownInside||this._mouseUpInside){this._mouseDownInside=!1,this._mouseUpInside=!1;return}if(!this._shouldCloseOnOutsideClick(e))return;let i=new CustomEvent("vaadin-overlay-outside-click",{cancelable:!0,detail:{sourceEvent:e}});this.dispatchEvent(i),this.opened&&!i.defaultPrevented&&(this.close(e),!this.opened&&!this.modeless&&e.preventDefault())}_keydownListener(e){if(!(!this._last||e.defaultPrevented)&&!(!this._shouldAddGlobalListeners()&&!e.composedPath().includes(this._focusTrapRoot))&&e.key==="Escape"){let i=new CustomEvent("vaadin-overlay-escape-press",{cancelable:!0,detail:{sourceEvent:e}});this.dispatchEvent(i),this.opened&&!i.defaultPrevented&&this.close(e)}}};var Se=f`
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
`;var tn=f`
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
`,_h=f`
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
`;var pa=f`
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
`,sn=[Se,tn,pa];var pi=class extends ct(I(x(y(w(g))))){static get is(){return"vaadin-confirm-dialog-overlay"}static get styles(){return sn}static get properties(){return{cancelButtonVisible:{type:Boolean,value:!1},rejectButtonVisible:{type:Boolean,value:!1}}}render(){return l`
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
    `}ready(){super.ready(),this.setAttribute("has-header",""),this.setAttribute("has-footer","")}get _contentRoot(){return this.owner}get _focusTrapRoot(){return this.owner}};b(pi);var ie=s=>s??p;var nn=s=>class extends s{static get properties(){return{width:{type:String},height:{type:String}}}static get observers(){return["__sizeChanged(width, height)"]}__sizeChanged(e,i){requestAnimationFrame(()=>this.$.overlay.setBounds({width:e,height:i},!1))}};var rn=s=>class extends nn(s){static get properties(){return{accessibleDescriptionRef:{type:String},opened:{type:Boolean,reflectToAttribute:!0,value:!1,notify:!0,sync:!0},header:{type:String,value:""},message:{type:String,value:""},confirmText:{type:String,value:"Confirm"},confirmTheme:{type:String,value:"primary"},noCloseOnEsc:{type:Boolean,value:!1},rejectButtonVisible:{type:Boolean,reflectToAttribute:!0,value:!1},rejectText:{type:String,value:"Reject"},rejectTheme:{type:String,value:"error tertiary"},cancelButtonVisible:{type:Boolean,reflectToAttribute:!0,value:!1},cancelText:{type:String,value:"Cancel"},cancelTheme:{type:String,value:"tertiary"},_cancelButton:{type:Object},_confirmButton:{type:Object},_headerNode:{type:Object},_messageNodes:{type:Array,value:()=>[]},_rejectButton:{type:Object}}}static get observers(){return["__updateConfirmButton(_confirmButton, confirmText, confirmTheme)","__updateCancelButton(_cancelButton, cancelText, cancelTheme, cancelButtonVisible)","__updateHeaderNode(_headerNode, header)","__updateMessageNodes(_messageNodes, message)","__updateRejectButton(_rejectButton, rejectText, rejectTheme, rejectButtonVisible)","__accessibleDescriptionRefChanged(_messageNodes, accessibleDescriptionRef)"]}constructor(){super(),this.__cancel=this.__cancel.bind(this),this.__confirm=this.__confirm.bind(this),this.__reject=this.__reject.bind(this)}connectedCallback(){super.connectedCallback(),this.__restoreOpened&&(this.opened=!0)}disconnectedCallback(){super.disconnectedCallback(),setTimeout(()=>{this.isConnected||(this.__restoreOpened=this.opened,this.opened=!1)})}ready(){super.ready(),this.role="alertdialog",this.setAttribute("aria-modal","true"),this.setAttribute("tabindex","0"),this._headerController=new S(this,"header","h3",{initializer:e=>{this._headerNode=e}}),this.addController(this._headerController),this._messageController=new S(this,"","div",{multiple:!0,observe:!1,initializer:e=>{this._messageNodes=[...this._messageNodes,e]}}),this.addController(this._messageController),this._cancelController=new S(this,"cancel-button","vaadin-button",{initializer:e=>{this.__setupSlottedButton("cancel",e)}}),this.addController(this._cancelController),this._rejectController=new S(this,"reject-button","vaadin-button",{initializer:e=>{this.__setupSlottedButton("reject",e)}}),this.addController(this._rejectController),this._confirmController=new S(this,"confirm-button","vaadin-button",{initializer:e=>{this.__setupSlottedButton("confirm",e)}}),this.addController(this._confirmController),this._overlayElement=this.$.overlay}updated(e){super.updated(e),e.has("header")&&(this.ariaLabel=this.header||"confirmation")}__onDialogOpened(){this._confirmButton&&this._confirmButton.focus()}__onDialogClosed(){this.dispatchEvent(new CustomEvent("closed"))}__accessibleDescriptionRefChanged(e,i){if(e){if(i)this.removeAttribute("aria-description"),G(this,"aria-describedby",{newId:i,oldId:this.__oldAccessibleDescriptionRef,fromUser:!0});else{this.removeAttribute("aria-describedby");let n=e.map(r=>r.textContent.trim()).join(" ");this.setAttribute("aria-description",n)}this.__oldAccessibleDescriptionRef=i}}__setupSlottedButton(e,i){let n=`_${e}Button`,r=`__${e}`;this[n]&&this[n]!==i&&this[n].remove(),i.addEventListener("click",this[r]),this[n]=i}__updateCancelButton(e,i,n,r){e&&(e===this._cancelController.defaultNode&&(e.textContent=i,e.setAttribute("theme",n)),e.toggleAttribute("hidden",!r))}__updateConfirmButton(e,i,n){e&&e===this._confirmController.defaultNode&&(e.textContent=i,e.setAttribute("theme",n))}__updateHeaderNode(e,i){e&&e===this._headerController.defaultNode&&(e.textContent=i)}__updateMessageNodes(e,i){if(e?.length>0){let n=e.find(r=>r===this._messageController.defaultNode);n&&(n.textContent=i)}}__updateRejectButton(e,i,n,r){e&&(e===this._rejectController.defaultNode&&(e.textContent=i,e.setAttribute("theme",n)),e.toggleAttribute("hidden",!r))}_onOverlayEscapePress(e){this.noCloseOnEsc?e.preventDefault():this.__cancel()}_onOverlayOutsideClick(e){e.preventDefault()}__confirm(){this.dispatchEvent(new CustomEvent("confirm")),this.opened=!1}__cancel(){this.dispatchEvent(new CustomEvent("cancel")),this.opened=!1}__reject(){this.dispatchEvent(new CustomEvent("reject")),this.opened=!1}};var fi=class extends rn(A(Ge(y(g)))){static get is(){return"vaadin-confirm-dialog"}static get styles(){return f`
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
    `}render(){return l`
      <vaadin-confirm-dialog-overlay
        id="overlay"
        .owner="${this}"
        .opened="${this.opened}"
        theme="${ie(this._theme)}"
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
    `}_onOpenedChanged(t){this.opened=t.detail.value}};b(fi);var an=(s="vaadin-details-summary")=>f`
  :host {
    align-items: center;
    background: var(--${m(s)}-background, transparent);
    background-origin: border-box;
    border: var(--${m(s)}-border-width, 0) solid
      var(--${m(s)}-border-color, var(--vaadin-border-color-secondary));
    border-radius: var(--${m(s)}-border-radius, var(--vaadin-radius-m));
    box-sizing: border-box;
    color: var(--${m(s)}-text-color, var(--vaadin-text-color));
    cursor: var(--vaadin-clickable-cursor);
    display: flex;
    font-size: var(--${m(s)}-font-size, inherit);
    font-weight: var(--${m(s)}-font-weight, 500);
    gap: var(--${m(s)}-gap, 0 var(--vaadin-gap-s));
    height: var(--${m(s)}-height, auto);
    outline: calc(var(--vaadin-focus-ring-width) * var(--_focus-ring, 0)) solid var(--vaadin-focus-ring-color);
    outline-offset: 1px;
    padding: var(
      --${m(s)}-padding,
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
`;var mi=class extends ue(I(x(y(w(g))))){static get is(){return"vaadin-details-summary"}static get styles(){return an()}static get lumoInjector(){return{...super.lumoInjector,includeBaseStyles:!0}}static get properties(){return{opened:{type:Boolean,reflectToAttribute:!0}}}render(){return l`
      <span part="toggle" aria-hidden="true"></span>
      <div part="content"><slot></slot></div>
    `}};b(mi);var ht=class extends O{static generateId(t){return super.generateId(t,"content")}constructor(t){super(t,"",null,{multiple:!0})}};var on=s=>class extends s{static get properties(){return{opened:{type:Boolean,value:!1,reflectToAttribute:!0,notify:!0},_contentElements:{type:Array}}}static get observers(){return["_openedOrContentChanged(opened, _contentElements)"]}constructor(){super(),this._contentController=new ht(this),this._contentController.addEventListener("slot-content-changed",e=>{let i=e.target.nodes||[];this._contentElements=i.filter(n=>n.parentNode===this)})}ready(){super.ready(),this.addController(this._contentController),this.addEventListener("click",({target:e})=>{if(this.disabled||e.localName==="a")return;let i=this.focusElement;i&&(e===i||i.contains(e))&&(this.opened=!this.opened)})}_openedOrContentChanged(e,i){i&&i.forEach(n=>{n.setAttribute("aria-hidden",e?"false":"true")})}};var ut=class extends O{constructor(t,e){super(t,"summary",e)}initSingle(){super.initSingle(),this.node&&this.node===this.defaultNode&&this.__notifyChange(this.node)}setSummary(t){this.summary=t,this.getSlotChild()||this.restoreDefaultNode(),this.node===this.defaultNode&&this.updateDefaultNode(this.node)}restoreDefaultNode(){let{summary:t}=this;t&&t.trim()!==""&&this.attachDefaultNode()}updateDefaultNode(t){t&&(t.textContent=this.summary),super.updateDefaultNode(t)}};var ln=s=>class extends on(K(W(s))){static get properties(){return{summary:{type:String,observer:"_summaryChanged"}}}static get observers(){return["__updateAriaControls(focusElement, _contentElements)","__updateAriaExpanded(focusElement, opened)"]}static get delegateProps(){return["disabled","opened","_theme"]}constructor(){super(),this._summaryController=new ut(this,"vaadin-details-summary"),this._summaryController.addEventListener("slot-content-changed",e=>{let{node:i}=e.target;this._setFocusElement(i),this.stateTarget=i,this._tooltipController.setTarget(i)}),this._tooltipController=new T(this),this._tooltipController.setPosition("bottom-start")}ready(){super.ready(),this.addController(this._summaryController),this.addController(this._tooltipController)}_delegateProperty(e,i){if(this.stateTarget){if(e==="_theme"){this._delegateAttribute("theme",i);return}super._delegateProperty(e,i)}}_setAriaDisabled(){}_summaryChanged(e){this._summaryController.setSummary(e)}__updateAriaControls(e,i){if(e&&i){let n=i[0];n?.id?e.setAttribute("aria-controls",n.id):e.removeAttribute("aria-controls")}}__updateAriaExpanded(e,i){e&&e.setAttribute("aria-expanded",i?"true":"false")}};var vi=class extends ln(A(x(y(w(g))))){static get is(){return"vaadin-details"}static get styles(){return f`
      :host {
        display: block;
      }

      :host([hidden]),
      :host(:not([opened])) [part='content'] {
        display: none !important;
      }
    `}static get lumoInjector(){return{...super.lumoInjector,includeBaseStyles:!0}}render(){return l`
      <slot name="summary"></slot>

      <div part="content">
        <slot></slot>
      </div>

      <slot name="tooltip"></slot>
    `}};b(vi);var dn=f`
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
`;var cn=s=>class extends s{static get properties(){return{value:{type:Number,observer:"_valueChanged"},min:{type:Number,value:0,observer:"_minChanged"},max:{type:Number,value:1,observer:"_maxChanged"},indeterminate:{type:Boolean,value:!1,reflectToAttribute:!0}}}static get observers(){return["_normalizedValueChanged(value, min, max)"]}ready(){super.ready(),this.setAttribute("role","progressbar")}_normalizedValueChanged(e,i,n){let r=this._normalizeValue(e,i,n);this.style.setProperty("--vaadin-progress-value",r)}_valueChanged(e){this.setAttribute("aria-valuenow",e)}_minChanged(e){this.setAttribute("aria-valuemin",e)}_maxChanged(e){this.setAttribute("aria-valuemax",e)}_normalizeValue(e,i,n){let r;return!e&&e!==0?r=0:i>=n?r=1:(r=(e-i)/(n-i),r=Math.min(Math.max(r,0),1)),r}};var gi=class extends cn(A(x(y(w(g))))){static get is(){return"vaadin-progress-bar"}static get styles(){return dn}render(){return l`
      <div part="bar">
        <div part="value"></div>
      </div>
    `}};b(gi);var hn=f`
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
`;var _i=class extends x(I(y(w(g)))){static get is(){return"vaadin-input-container"}static get styles(){return hn}static get properties(){return{disabled:{type:Boolean,reflectToAttribute:!0},readonly:{type:Boolean,reflectToAttribute:!0},invalid:{type:Boolean,reflectToAttribute:!0}}}render(){return l`
      <slot name="prefix"></slot>
      <slot></slot>
      <slot name="suffix"></slot>
    `}ready(){super.ready(),this.addEventListener("pointerdown",t=>{t.target===this&&t.preventDefault()}),this.addEventListener("click",t=>{t.target===this&&this.shadowRoot.querySelector("slot:not([name])").assignedNodes({flatten:!0}).forEach(e=>e.focus&&e.focus())})}};b(_i);var un=f`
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
`;var pn=s=>class extends de(he(s)){static get properties(){return{_hasVaadinItemMixin:{value:!0},selected:{type:Boolean,value:!1,reflectToAttribute:!0,observer:"_selectedChanged",sync:!0},_value:String}}get _activeKeys(){return["Enter"," "]}get value(){return this._value??this.textContent.trim()}set value(e){this._value=e}ready(){super.ready();let e=this.getAttribute("value");e!==null&&(this.value=e),this.__shouldAllowFocusWhenDisabled()&&this.style.setProperty("--_vaadin-item-disabled-pointer-events","auto")}focus(e){this.disabled&&!this.__shouldAllowFocusWhenDisabled()||super.focus(e)}_shouldSetActive(e){return!this.disabled&&!(e.type==="keydown"&&e.defaultPrevented)}_selectedChanged(e){this.setAttribute("aria-selected",e)}_disabledChanged(e){super._disabledChanged(e),e&&(this.selected=!1,this.__shouldAllowFocusWhenDisabled()||this.blur())}_onKeyDown(e){super._onKeyDown(e),this._activeKeys.includes(e.key)&&!e.defaultPrevented&&(e.preventDefault(),this.click())}__shouldAllowFocusWhenDisabled(){return!1}};var bi=class extends pn(x(I(y(w(g))))){static get is(){return"vaadin-select-item"}static get styles(){return un}static get properties(){return{role:{type:String,value:"option",reflectToAttribute:!0}}}render(){return l`
      <span part="checkmark" aria-hidden="true"></span>
      <div part="content">
        <slot></slot>
      </div>
    `}};b(bi);function fn(s,t){let{scrollLeft:e}=s;return t!=="rtl"?e:s.scrollWidth-s.clientWidth+e}function mn(s,t,e){t!=="rtl"?s.scrollLeft=e:s.scrollLeft=s.clientWidth-s.scrollWidth+e}var vn=s=>class extends R(s){get focused(){return(this._getItems()||[]).find(ce)}get _vertical(){return!0}get _tabNavigation(){return!1}focus(e){let i=this._getFocusableIndex();i>=0&&this._focus(i,e)}_getFocusableIndex(){let e=this._getItems();return Array.isArray(e)?this._getAvailableIndex(e,0,null,i=>!te(i)):-1}_getItems(){return Array.from(this.children)}_onKeyDown(e){if(super._onKeyDown(e),e.metaKey||e.ctrlKey)return;let{key:i,shiftKey:n}=e,r=this._getItems()||[],a=r.indexOf(this.focused),o,d,v=!this._vertical&&this.getAttribute("dir")==="rtl"?-1:1;this.__isPrevKeyPressed(i,n)?(d=-v,o=a-v):this.__isNextKeyPressed(i,n)?(d=v,o=a+v):i==="Home"?(d=1,o=0):i==="End"&&(d=-1,o=r.length-1),o=this._getAvailableIndex(r,o,d,_=>!te(_)),!(this._tabNavigation&&i==="Tab"&&(o>a&&e.shiftKey||o<a&&!e.shiftKey||o===a))&&o>=0&&(e.preventDefault(),this._focus(o,{focusVisible:!0,preventScroll:!0},!0))}__isPrevKeyPressed(e,i){return this._vertical?e==="ArrowUp":e==="ArrowLeft"||this._tabNavigation&&e==="Tab"&&i}__isNextKeyPressed(e,i){return this._vertical?e==="ArrowDown":e==="ArrowRight"||this._tabNavigation&&e==="Tab"&&!i}_focus(e,i,n=!1){let r=this._getItems();this._focusItem(r[e],i,n)}_focusItem(e,i){e&&e.focus(i)}_getAvailableIndex(e,i,n,r){let a=e.length,o=i;for(let d=0;typeof o=="number"&&d<a;d+=1,o+=n||1){o<0?o=a-1:o>=a&&(o=0);let u=e[o];if(this._isItemFocusable(u)&&this.__isMatchingItem(u,r))return o}return-1}__isMatchingItem(e,i){return typeof i=="function"?i(e):!0}_isItemFocusable(e){return!e.hasAttribute("disabled")}};var gn=s=>class extends vn(s){static get properties(){return{disabled:{type:Boolean,value:!1,reflectToAttribute:!0},selected:{type:Number,reflectToAttribute:!0,notify:!0,sync:!0},orientation:{type:String,reflectToAttribute:!0,value:""},items:{type:Array,readOnly:!0,notify:!0},_searchBuf:{type:String,value:""}}}static get observers(){return["_enhanceItems(items, orientation, selected, disabled)"]}get _isRTL(){return!this._vertical&&this.getAttribute("dir")==="rtl"}get _scrollerElement(){return console.warn(`Please implement the '_scrollerElement' property in <${this.localName}>`),this}get _vertical(){return this.orientation!=="horizontal"}focus(e){this._observer&&this._observer.flush();let i=Array.isArray(this.items)?this.items:[],n=this._getAvailableIndex(i,0,null,r=>r.tabIndex===0&&!te(r));n>=0?this._focus(n,e):super.focus(e)}ready(){super.ready(),this.addEventListener("click",i=>this._onClick(i));let e=this.shadowRoot.querySelector("slot:not([name])");this._observer=new V(e,()=>{this._setItems(this._filterItems([...this.children]))})}_getItems(){return this.items}_enhanceItems(e,i,n,r){if(!r&&e){this.setAttribute("aria-orientation",i||"vertical"),e.forEach(o=>{i?o.setAttribute("orientation",i):o.removeAttribute("orientation")}),this._setFocusable(n<0||!n?0:n);let a=e[n];e.forEach(o=>{o.selected=o===a}),a&&!a.disabled&&this._scrollToItem(n)}}_filterItems(e){return e.filter(i=>i._hasVaadinItemMixin)}_onClick(e){if(e.metaKey||e.shiftKey||e.ctrlKey||e.defaultPrevented)return;let i=this._filterItems(e.composedPath())[0],n;i&&!i.disabled&&(n=this.items.indexOf(i))>=0&&(this.selected=n)}_searchKey(e,i){this._searchReset=P.debounce(this._searchReset,Ue.after(500),()=>{this._searchBuf=""}),this._searchBuf+=i.toLowerCase(),this.items.some(r=>this.__isMatchingKey(r))||(this._searchBuf=i.toLowerCase());let n=this._searchBuf.length===1?e+1:e;return this._getAvailableIndex(this.items,n,1,r=>this.__isMatchingKey(r)&&getComputedStyle(r).display!=="none")}__isMatchingKey(e){return e.textContent.replace(/[^\p{L}\p{Nd}]/gu,"").toLowerCase().startsWith(this._searchBuf)}_onKeyDown(e){if(e.metaKey||e.ctrlKey)return;let i=e.key,n=this.items.indexOf(this.focused);if(/[\p{L}\p{Nd}]/u.test(i)&&i.length===1){let r=this._searchKey(n,i);r>=0&&this._focus(r);return}super._onKeyDown(e)}_setFocusable(e){e=this._getAvailableIndex(this.items,e,1);let i=this.items[e];this.items.forEach(n=>{n.tabIndex=n===i?0:-1})}_focus(e,i){this.items.forEach((n,r)=>{n.focused=r===e}),this._setFocusable(e),this._scrollToItem(e),super._focus(e,i??{preventScroll:!0})}_scrollToItem(e){let i=this._getItems()[e];i&&i.scrollIntoView({block:"nearest",inline:"nearest"})}_scroll(e){if(this._vertical)this._scrollerElement.scrollTop+=e;else{let i=this.getAttribute("dir")||"ltr",n=fn(this._scrollerElement,i)+e;mn(this._scrollerElement,i,n)}}_isItemFocusable(e){return e.disabled&&e.__shouldAllowFocusWhenDisabled?e.__shouldAllowFocusWhenDisabled():super._isItemFocusable(e)}};var _n=f`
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
`;var yi=class extends gn(x(I(y(w(g))))){static get is(){return"vaadin-select-list-box"}static get styles(){return _n}static get properties(){return{orientation:{readOnly:!0}}}get _scrollerElement(){return this.shadowRoot.querySelector('[part="items"]')}render(){return l`
      <div part="items">
        <slot></slot>
      </div>
    `}ready(){super.ready(),this.setAttribute("role","listbox")}};b(yi);var bn=f`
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
`;var wi={start:"top",end:"bottom"},xi={start:"left",end:"right"},yn=new ResizeObserver(s=>{setTimeout(()=>{s.forEach(t=>{t.target.__overlay&&t.target.__overlay._updatePosition()})})}),wn=s=>class extends s{static get properties(){return{positionTarget:{type:Object,value:null,sync:!0},horizontalAlign:{type:String,value:"start",sync:!0},verticalAlign:{type:String,value:"top",sync:!0},noHorizontalOverlap:{type:Boolean,value:!1,sync:!0},noVerticalOverlap:{type:Boolean,value:!1,sync:!0},requiredVerticalSpace:{type:Number,value:0,sync:!0}}}constructor(){super(),this._hasOverlayPositionMixin=!0,this.__onScroll=this.__onScroll.bind(this),this._updatePosition=this._updatePosition.bind(this)}connectedCallback(){super.connectedCallback(),this.opened&&this.__addUpdatePositionEventListeners()}disconnectedCallback(){super.disconnectedCallback(),this.__removeUpdatePositionEventListeners()}updated(e){if(super.updated(e),e.has("positionTarget")){let n=e.get("positionTarget");this.__oldContentWidth=void 0,this.__oldContentHeight=void 0,(!this.positionTarget&&n||this.positionTarget&&!n&&this.__margins)&&this.__resetPosition()}(e.has("opened")||e.has("positionTarget"))&&this.__updatePositionSettings(this.opened,this.positionTarget),["horizontalAlign","verticalAlign","noHorizontalOverlap","noVerticalOverlap","requiredVerticalSpace"].some(n=>e.has(n))&&this._updatePosition()}__addUpdatePositionEventListeners(){window.visualViewport.addEventListener("resize",this._updatePosition),window.visualViewport.addEventListener("scroll",this.__onScroll,!0),this.__positionTargetAncestorRootNodes=is(this.positionTarget),this.__positionTargetAncestorRootNodes.forEach(e=>{e.addEventListener("scroll",this.__onScroll,!0)}),this.positionTarget&&(this.__observePositionTargetMove=en(this.positionTarget,()=>{this._updatePosition()}))}__removeUpdatePositionEventListeners(){window.visualViewport.removeEventListener("resize",this._updatePosition),window.visualViewport.removeEventListener("scroll",this.__onScroll,!0),this.__positionTargetAncestorRootNodes&&(this.__positionTargetAncestorRootNodes.forEach(e=>{e.removeEventListener("scroll",this.__onScroll,!0)}),this.__positionTargetAncestorRootNodes=null),this.__observePositionTargetMove&&(this.__observePositionTargetMove(),this.__observePositionTargetMove=null)}__updatePositionSettings(e,i){if(this.__removeUpdatePositionEventListeners(),i&&(i.__overlay=null,yn.unobserve(i),e&&(this.__addUpdatePositionEventListeners(),i.__overlay=this,yn.observe(i))),e){let n=getComputedStyle(this);this.__margins||(this.__margins={},["top","bottom","left","right"].forEach(r=>{this.__margins[r]=parseInt(n[r],10)})),this._updatePosition(),requestAnimationFrame(()=>this._updatePosition())}}__onScroll(e){e.target instanceof Node&&this._deepContains(e.target)||this._updatePosition()}__resetPosition(){this.__margins=null,Object.assign(this.style,{justifyContent:"",alignItems:"",top:"",bottom:"",left:"",right:""}),E(this,"bottom-aligned",!1),E(this,"top-aligned",!1),E(this,"end-aligned",!1),E(this,"start-aligned",!1)}_updatePosition(){if(!this.positionTarget||!this.opened||!this.__margins)return;let e=this.positionTarget.getBoundingClientRect();if(e.width===0&&e.height===0&&this.opened){this.opened=!1;return}let i=this.__shouldAlignStartVertically(e);this.style.justifyContent=i?"flex-start":"flex-end";let n=this.__isRTL,r=this.__shouldAlignStartHorizontally(e,n),a=!n&&r||n&&!r;this.style.alignItems=a?"flex-start":"flex-end";let o=this.getBoundingClientRect(),d=this.__calculatePositionInOneDimension(e,o,this.noVerticalOverlap,wi,this,i),u=this.__calculatePositionInOneDimension(e,o,this.noHorizontalOverlap,xi,this,r);Object.assign(this.style,d,u),E(this,"bottom-aligned",!i),E(this,"top-aligned",i),E(this,"end-aligned",!a),E(this,"start-aligned",a)}__shouldAlignStartHorizontally(e,i){let n=Math.max(this.__oldContentWidth||0,this.$.overlay.offsetWidth);this.__oldContentWidth=this.$.overlay.offsetWidth;let r=Math.min(window.innerWidth,document.documentElement.clientWidth),a=!i&&this.horizontalAlign==="start"||i&&this.horizontalAlign==="end";return this.__shouldAlignStart(e,n,r,this.__margins,a,this.noHorizontalOverlap,xi)}__shouldAlignStartVertically(e){let i=this.requiredVerticalSpace||Math.max(this.__oldContentHeight||0,this.$.overlay.offsetHeight);this.__oldContentHeight=this.$.overlay.offsetHeight;let n=Math.min(window.innerHeight,document.documentElement.clientHeight),r=this.verticalAlign==="top";return this.__shouldAlignStart(e,i,n,this.__margins,r,this.noVerticalOverlap,wi)}__shouldAlignStart(e,i,n,r,a,o,d){let u=n-e[o?d.end:d.start]-r[d.end],v=e[o?d.start:d.end]-r[d.start],_=a?u:v,k=_>(a?v:u)||_>i;return a===k}__adjustBottomProperty(e,i,n){let r;if(e===i.end){if(i.end===wi.end){let a=Math.min(window.innerHeight,document.documentElement.clientHeight);if(n>a&&this.__oldViewportHeight){let o=this.__oldViewportHeight-a;r=n-o}this.__oldViewportHeight=a}if(i.end===xi.end){let a=Math.min(window.innerWidth,document.documentElement.clientWidth);if(n>a&&this.__oldViewportWidth){let o=this.__oldViewportWidth-a;r=n-o}this.__oldViewportWidth=a}}return r}__calculatePositionInOneDimension(e,i,n,r,a,o){let d=o?r.start:r.end,u=o?r.end:r.start,v=parseFloat(a.style[d]||getComputedStyle(a)[d]),_=this.__adjustBottomProperty(d,r,v),C=i[o?r.start:r.end]-e[n===o?r.end:r.start],k=_?`${_}px`:`${v+C*(o?-1:1)}px`;return{[d]:k,[u]:""}}};var xn=s=>class extends wn(ct(I(s))){static get observers(){return["_updateOverlayWidth(opened, positionTarget)"]}ready(){super.ready(),this.restoreFocusOnClose=!0}get _contentRoot(){return this._rendererRoot}get _rendererRoot(){if(!this.__savedRoot){let e=document.createElement("div");e.setAttribute("slot","overlay"),this.owner.appendChild(e),this.__savedRoot=e}return this.__savedRoot}_shouldCloseOnOutsideClick(e){return!0}_mouseDownListener(e){super._mouseDownListener(e),e.preventDefault()}_getMenuElement(){return Array.from(this._rendererRoot.children).find(e=>e.localName!=="style")}_updateOverlayWidth(e,i){e&&i&&this.style.setProperty("--_vaadin-select-overlay-default-width",`${i.offsetWidth}px`)}requestContentUpdate(){if(super.requestContentUpdate(),this.owner){let e=this._getMenuElement();this.owner._assignMenuElement(e)}}};var ki=class extends xn(x(y(w(g)))){static get is(){return"vaadin-select-overlay"}static get styles(){return[Se,bn]}render(){return l`
      <div id="backdrop" part="backdrop" ?hidden="${!this.withBackdrop}"></div>
      <div part="overlay" id="overlay">
        <div part="content" id="content">
          <slot></slot>
        </div>
      </div>
    `}updated(t){super.updated(t),t.has("renderer")&&this.requestContentUpdate()}};b(ki);var kn=f`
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
`;var Ci=class extends ue(x(y(w(g)))){static get is(){return"vaadin-select-value-button"}static get styles(){return kn}render(){return l`
      <div class="vaadin-button-container">
        <span part="label">
          <slot></slot>
        </span>
      </div>
    `}};b(Ci);var Cn=f`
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
`;var pt=[Xe,Cn];var $n=f`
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
`;var ft=class{constructor(t,e){this.query=t,this.callback=e,this._boundQueryHandler=this._queryHandler.bind(this)}hostConnected(){this._removeListener(),this._mediaQuery=window.matchMedia(this.query),this._addListener(),this._queryHandler(this._mediaQuery)}hostDisconnected(){this._removeListener()}_addListener(){this._mediaQuery&&this._mediaQuery.addListener(this._boundQueryHandler)}_removeListener(){this._mediaQuery&&this._mediaQuery.removeListener(this._boundQueryHandler),this._mediaQuery=null}_queryHandler(t){typeof this.callback=="function"&&this.callback(t.matches)}};var mt=class extends S{constructor(t){super(t,"value","vaadin-select-value-button",{initializer:(e,i)=>{i._setFocusElement(e),i.ariaTarget=e,i.stateTarget=e,e.setAttribute("aria-haspopup","listbox")}})}};var An=s=>class extends K(W(R(me(s)))){static get properties(){return{items:{type:Array,observer:"__itemsChanged"},opened:{type:Boolean,value:!1,notify:!0,observer:"_openedChanged",reflectToAttribute:!0,sync:!0},renderer:{type:Object},value:{type:String,value:"",notify:!0,observer:"_valueChanged",sync:!0},name:{type:String},placeholder:{type:String},readonly:{type:Boolean,value:!1,reflectToAttribute:!0},noVerticalOverlap:{type:Boolean,value:!1},_phone:Boolean,_phoneMediaQuery:{value:"(max-width: 450px), (max-height: 450px)"},_inputContainer:Object,_items:Object}}static get delegateAttrs(){return[...super.delegateAttrs,"invalid"]}static get observers(){return["_updateAriaExpanded(opened, focusElement)","_updateSelectedItem(value, _items, placeholder, focusElement)"]}constructor(){super(),this._itemId=`value-${this.localName}-${Je()}`,this._srLabelController=new fe(this),this._srLabelController.slotName="sr-label"}disconnectedCallback(){super.disconnectedCallback(),this.opened=!1}ready(){super.ready(),this._inputContainer=this.shadowRoot.querySelector('[part~="input-field"]'),this._overlayElement=this.$.overlay,this._valueButtonController=new mt(this),this.addController(this._valueButtonController),this.addController(this._srLabelController),this.addController(new ft(this._phoneMediaQuery,e=>{this._phone=e})),this._tooltipController=new T(this),this._tooltipController.setPosition("top"),this._tooltipController.setAriaTarget(this.focusElement),this.addController(this._tooltipController)}updated(e){super.updated(e),e.has("_phone")&&this.toggleAttribute("phone",this._phone)}requestContentUpdate(){this._overlayElement&&this._overlayElement.requestContentUpdate()}_requiredChanged(e){super._requiredChanged(e),e===!1&&this._requestValidation()}__itemsChanged(e,i){(e||i)&&this.requestContentUpdate()}_assignMenuElement(e){e&&e!==this.__lastMenuElement&&(this._menuElement=e,this.__initMenuItems(e),e.addEventListener("items-changed",()=>{this.__initMenuItems(e)}),e.addEventListener("selected-changed",()=>this.__updateValueButton()),e.addEventListener("keydown",i=>this._onKeyDownInside(i),!0),e.addEventListener("click",i=>{let n=i.composedPath().find(r=>r._hasVaadinItemMixin);this.__dispatchChangePending=n?.value!==void 0&&n.value!==this.value,this.opened=!1},!0),this.__lastMenuElement=e),this._menuElement&&this._menuElement.items&&this._updateSelectedItem(this.value,this._menuElement.items)}__initMenuItems(e){e.items&&(this._items=e.items)}_valueChanged(e,i){this.toggleAttribute("has-value",!!e),i!==void 0&&!this.__dispatchChangePending&&this._requestValidation()}_onClick(e){this.disabled||(e.preventDefault(),this.opened=!this.readonly)}_onEscape(e){this.opened&&(e.stopPropagation(),this.opened=!1)}_onToggleMouseDown(e){e.preventDefault(),this.opened||this.focusElement.focus()}_onKeyDown(e){if(super._onKeyDown(e),!(e.altKey||e.shiftKey||e.ctrlKey||e.metaKey)&&e.target===this.focusElement&&!this.readonly&&!this.disabled&&!this.opened){if(/^(Enter|SpaceBar|\s|ArrowDown|Down|ArrowUp|Up)$/u.test(e.key))e.preventDefault(),this.opened=!0;else if(/[\p{L}\p{Nd}]/u.test(e.key)&&e.key.length===1){let n=this._menuElement.selected??-1,r=this._menuElement._searchKey(n,e.key);r>=0&&(this.__dispatchChangePending=!0,this._updateAriaLive(!0),this._menuElement.selected=r)}}}_onKeyDownInside(e){e.key==="Tab"&&(this.focusElement.setAttribute("tabindex","-1"),this._overlayElement.restoreFocusOnClose=!1,this.opened=!1,setTimeout(()=>{this.focusElement.setAttribute("tabindex","0"),this._overlayElement.restoreFocusOnClose=!0}))}_openedChanged(e,i){if(e){if(this.disabled||this.readonly){this.opened=!1;return}this._updateAriaLive(!1);let n=this.hasAttribute("focus-ring");this._openedWithFocusRing=n,n&&this.removeAttribute("focus-ring")}else i&&(this._openedWithFocusRing&&this.setAttribute("focus-ring",""),!this.__dispatchChangePending&&!this._keyboardActive&&this._requestValidation())}_updateAriaExpanded(e,i){i&&i.setAttribute("aria-expanded",e?"true":"false")}_updateAriaLive(e){this.focusElement&&(e?this.focusElement.setAttribute("aria-live","polite"):this.focusElement.removeAttribute("aria-live"))}__attachSelectedItem(e){let i,n=e.getAttribute("label");n?i=this.__createItemElement({label:n}):i=e.cloneNode(!0),i._sourceItem=e,this.__appendValueItemElement(i,this.focusElement),i.selected=!0}__createItemElement(e){let i=document.createElement(e.component||"vaadin-select-item");return e.label&&(i.textContent=e.label),e.value&&(i.value=e.value),e.disabled&&(i.disabled=e.disabled),e.className&&(i.className=e.className),i}__appendValueItemElement(e,i){i.appendChild(e),e.removeAttribute("tabindex"),e.removeAttribute("aria-selected"),e.removeAttribute("role"),e.removeAttribute("focused"),e.removeAttribute("focus-ring"),e.removeAttribute("active"),e.setAttribute("id",this._itemId)}_accessibleNameChanged(e){this._srLabelController.setLabel(e),this._setCustomAriaLabelledBy(e?this._srLabelController.defaultId:null)}_accessibleNameRefChanged(e){this._setCustomAriaLabelledBy(e)}_setCustomAriaLabelledBy(e){let i=this._getLabelIdWithItemId(e);this._fieldAriaController.setLabelId(i,!0)}_getLabelIdWithItemId(e){let n=(this._items?this._items[this._menuElement.selected]:!1)||this.placeholder?this._itemId:"";return e?`${e} ${n}`.trim():null}__updateValueButton(){let e=this.focusElement;if(!e)return;e.innerHTML="";let i=this._items?this._items[this._menuElement.selected]:void 0;if(e.removeAttribute("placeholder"),this._hasContent(i))this.__attachSelectedItem(i);else if(this.placeholder){let r=this.__createItemElement({label:this.placeholder});this.__appendValueItemElement(r,e),e.setAttribute("placeholder","")}!this._valueChanging&&i&&(this._selectedChanging=!0,this.value=i.value||"",this.__dispatchChangePending&&this.__dispatchChange(),delete this._selectedChanging);let n=i||this.placeholder?{newId:this._itemId}:{oldId:this._itemId};G(e,"aria-labelledby",n),(this.accessibleName||this.accessibleNameRef)&&this._setCustomAriaLabelledBy(this.accessibleNameRef||this._srLabelController.defaultId)}_hasContent(e){if(!e)return!1;let i=!!(e.hasAttribute("label")?e.getAttribute("label"):e.textContent.trim()),n=e.childElementCount>0;return i||n}_updateSelectedItem(e,i,n){if(i){let r=e==null?e:e.toString();this._menuElement.selected=i.reduce((a,o,d)=>a===void 0&&o.value===r?d:a,void 0),this._selectedChanging||(this._valueChanging=!0,this.__updateValueButton(),delete this._valueChanging)}else n&&this.__updateValueButton()}_shouldRemoveFocus(e){return!this.contains(e.relatedTarget)}_setFocused(e){super._setFocused(e),!e&&document.hasFocus()&&this._requestValidation()}checkValidity(){return!this.required||this.readonly||!!this.value}__defaultRenderer(e,i){if(!this.items||this.items.length===0){e.textContent="";return}let n=e.firstElementChild;n||(n=document.createElement("vaadin-select-list-box"),e.appendChild(n)),n.textContent="",this.items.forEach(r=>{n.appendChild(this.__createItemElement(r))})}__dispatchChange(){this._requestValidation(),this.dispatchEvent(new CustomEvent("change",{bubbles:!0})),this.__dispatchChangePending=!1}};var $i=class extends An(A(x(y(w(g))))){static get is(){return"vaadin-select"}static get styles(){return[pt,je,$n]}render(){return l`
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
          theme="${ie(this._theme)}"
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
        theme="${ie(this._theme)}"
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
    `}_onOpenedChanged(t){this.opened=t.detail.value}_onOverlayOpen(){this._menuElement&&this._menuElement.focus({focusVisible:H()})}};b($i);var Sn=s=>class extends pe(R(s)){static get properties(){return{clearButtonVisible:{type:Boolean,reflectToAttribute:!0,value:!1}}}get clearElement(){return console.warn(`Please implement the 'clearElement' property in <${this.localName}>`),null}ready(){super.ready(),this.clearElement&&(this.clearElement.addEventListener("mousedown",e=>this._onClearButtonMouseDown(e)),this.clearElement.addEventListener("click",e=>this._onClearButtonClick(e)))}_onClearButtonClick(e){e.preventDefault(),this._onClearAction()}_onClearButtonMouseDown(e){this._shouldKeepFocusOnClearMousedown()&&e.preventDefault(),Ys||this.inputElement.focus()}_onEscape(e){super._onEscape(e),this.clearButtonVisible&&this.value&&!this.readonly&&(e.stopPropagation(),this._onClearAction())}_onClearAction(){this._inputElementValue="",this.inputElement.dispatchEvent(new Event("input",{bubbles:!0,composed:!0})),this.inputElement.dispatchEvent(new Event("change",{bubbles:!0}))}_shouldKeepFocusOnClearMousedown(){return ce(this.inputElement)}};var fa=s=>class extends W(nt(pe(s))){static get constraints(){return["required"]}static get delegateAttrs(){return[...super.delegateAttrs,"required"]}ready(){super.ready(),this._createConstraintsObserver()}checkValidity(){return this.inputElement&&this._hasValidConstraints(this.constructor.constraints.map(e=>this[e]))?this.inputElement.checkValidity():!this.invalid}_hasValidConstraints(e){return e.some(i=>this.__isValidConstraint(i))}_createConstraintsObserver(){this._createMethodObserver(`_constraintsChanged(stateTarget, ${this.constructor.constraints.join(", ")})`)}_constraintsChanged(e,...i){if(!e)return;let n=this._hasValidConstraints(i),r=this.__previousHasConstraints&&!n;(this._hasValue||this.invalid)&&n?this._requestValidation():r&&!this.manualValidation&&this._setInvalid(!1),this.__previousHasConstraints=n}_onChange(e){e.stopPropagation(),this._requestValidation(),this.dispatchEvent(new CustomEvent("change",{detail:{sourceEvent:e},bubbles:e.bubbles,cancelable:e.cancelable}))}__isValidConstraint(e){return!!e||e===0}},En=$(fa);var Mn=s=>class extends Qe(K(En(me(Sn(R(s)))))){static get properties(){return{allowedCharPattern:{type:String,observer:"_allowedCharPatternChanged"},autoselect:{type:Boolean,value:!1},name:{type:String,reflectToAttribute:!0},placeholder:{type:String,reflectToAttribute:!0},readonly:{type:Boolean,value:!1,reflectToAttribute:!0},title:{type:String,reflectToAttribute:!0}}}static get delegateAttrs(){return[...super.delegateAttrs,"name","type","placeholder","readonly","invalid","title"]}constructor(){super(),this._boundOnPaste=this._onPaste.bind(this),this._boundOnDrop=this._onDrop.bind(this),this._boundOnBeforeInput=this._onBeforeInput.bind(this)}get slotStyles(){let e=this.localName;return[`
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
        `]}_onFocus(e){super._onFocus(e),this.autoselect&&this.inputElement&&this.inputElement.select()}_addInputListeners(e){super._addInputListeners(e),e.addEventListener("paste",this._boundOnPaste),e.addEventListener("drop",this._boundOnDrop),e.addEventListener("beforeinput",this._boundOnBeforeInput)}_removeInputListeners(e){super._removeInputListeners(e),e.removeEventListener("paste",this._boundOnPaste),e.removeEventListener("drop",this._boundOnDrop),e.removeEventListener("beforeinput",this._boundOnBeforeInput)}_onKeyDown(e){super._onKeyDown(e),this.allowedCharPattern&&!this.__shouldAcceptKey(e)&&e.target===this.inputElement&&(e.preventDefault(),this._markInputPrevented())}_markInputPrevented(){this.setAttribute("input-prevented",""),this._preventInputDebouncer=P.debounce(this._preventInputDebouncer,Ue.after(200),()=>{this.removeAttribute("input-prevented")})}__shouldAcceptKey(e){return e.metaKey||e.ctrlKey||!e.key||e.key.length!==1||this.__allowedCharRegExp.test(e.key)}_onPaste(e){if(this.allowedCharPattern){let i=e.clipboardData.getData("text");this.__allowedTextRegExp.test(i)||(e.preventDefault(),this._markInputPrevented())}}_onDrop(e){if(this.allowedCharPattern){let i=e.dataTransfer.getData("text");this.__allowedTextRegExp.test(i)||(e.preventDefault(),this._markInputPrevented())}}_onBeforeInput(e){this.allowedCharPattern&&e.data&&!this.__allowedTextRegExp.test(e.data)&&(e.preventDefault(),this._markInputPrevented())}_allowedCharPatternChanged(e){if(e)try{this.__allowedCharRegExp=new RegExp(`^${e}$`,"u"),this.__allowedTextRegExp=new RegExp(`^${e}*$`,"u")}catch(i){console.error(i)}}};var In=s=>class extends Mn(s){static get properties(){return{autocomplete:{type:String},autocorrect:{type:String,reflectToAttribute:!0},autocapitalize:{type:String,reflectToAttribute:!0}}}static get delegateAttrs(){return[...super.delegateAttrs,"autocapitalize","autocomplete","autocorrect"]}_inputElementChanged(e){super._inputElementChanged(e),e&&(e.value&&e.value!==this.value&&(console.warn(`Please define value on the <${this.localName}> component!`),e.value=""),this.value&&(e.value=this.value))}_setFocused(e){super._setFocused(e),!e&&document.hasFocus()&&this._requestValidation()}_onInput(e){super._onInput(e),this.invalid&&this._requestValidation()}_valueChanged(e,i){super._valueChanged(e,i),i!==void 0&&this.invalid&&this._requestValidation()}};var Tn=s=>class extends In(s){static get properties(){return{maxlength:{type:Number},minlength:{type:Number},pattern:{type:String}}}static get delegateAttrs(){return[...super.delegateAttrs,"maxlength","minlength","pattern"]}static get constraints(){return[...super.constraints,"maxlength","minlength","pattern"]}constructor(){super(),this._setType("text")}get clearElement(){return this.$.clearButton}ready(){super.ready(),this.addController(new ve(this,e=>{this._setInputElement(e),this._setFocusElement(e),this.stateTarget=e,this.ariaTarget=e})),this.addController(new ge(this.inputElement,this._labelController))}};var Ai=class extends Tn(x(A(y(w(g))))){static get is(){return"vaadin-text-field"}static get styles(){return[pt]}render(){return l`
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
          theme="${ie(this._theme)}"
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
    `}ready(){super.ready(),this._tooltipController=new T(this),this._tooltipController.setPosition("top"),this._tooltipController.setAriaTarget(this.inputElement),this.addController(this._tooltipController)}_renderSuffix(){return l`
      <slot name="suffix" slot="suffix"></slot>
      <div id="clearButton" part="field-button clear-button" slot="suffix" aria-hidden="true"></div>
    `}};b(Ai);var c={},On={expand:"button.expand_diff",collapse:"button.collapse_diff",expandAll:"button.expand_all",collapseAll:"button.collapse_all",selectAll:"button.select_all",selectNone:"button.select_none",wrapLines:"button.wrap_lines",unwrapLines:"button.unwrap_lines",wrapAllLines:"button.wrap_all_lines",unwrapAllLines:"button.unwrap_all_lines",changeList:"heading.change_list",deletedDevicesPreview:"heading.deleted_devices_preview",retainedDevicesPreview:"heading.retained_devices_preview",gitAccess:"heading.git_access",applyPreview:"heading.git_to_ha",savePreview:"heading.ha_to_git",apply:"action.apply",deleteRetainedDevices:"action.delete_retained_devices",removeDeletedEntries:"action.remove_deleted_entries",revertDeletedDevices:"action.revert_changes",save:"action.save",useGitVersion:"action.use_git_version",useHaVersion:"action.use_ha_version",retryApply:"action.retry_apply",acknowledgeBackup:"action.acknowledge_backup",backupRequired:"message.backup_required",confirmDeletedDevicesDelete:"confirm.deleted_devices_delete",confirmRetainedDevicesDelete:"confirm.retained_devices_delete",reloadHaOps:"action.reload_ha_ops",acknowledgeRisksContinue:"action.acknowledge_risks_continue",versionMismatchTitle:"heading.version_mismatch",versionMismatchWarning:"warning.version_mismatch",includeFile:"label.include_preview_file",area:"label.area",id:"label.id",entityId:"label.entity_id",generatedAt:"label.generated_at",identifiers:"label.identifiers",name:"label.name",manufacturerModel:"label.manufacturer_model",originalName:"label.original_name",originalDeviceClass:"label.original_device_class",retainedDiscoveryTopics:"label.retained_discovery_topics",source:"label.source",deleteLabel:"label.delete",commitSubject:"label.commit_subject",versionChoice:"label.preview_version_choice",loadingDiff:"message.loading_diff",loadingPreviewDiff:"message.loading_preview_diff",unavailableDiff:"text.diff_detail_unavailable",noDeletedDevices:"text.no_deleted_devices",noRetainedDevices:"text.no_retained_devices",retainedPreviewNotice:"notice.retained_devices_preview",retainedDeleteNotice:"notice.retained_devices_delete",deletedDevicesLabel:"label.deleted_devices",deletedEntitiesLabel:"label.deleted_entities",deletedDevicesAndEntitiesLabel:"label.deleted_devices_and_entities",activeEntitiesLabel:"label.active_entities",entitiesToRemoveLabel:"label.entities_to_remove",deletedDevicesPendingNotice:"notice.deleted_devices_pending",pendingDeletedDevicesMessage:"message.pending_deleted_devices",pendingDeletedDevicesRemoved:"text.cleanup_removed",pendingDeletedDevicesTitle:"heading.pending_deleted_devices_diff",pendingDiffUnavailable:"error.pending_diff_unavailable",advancedRawDiff:"heading.advanced_raw_diff",registryChanges:"heading.registry_changes",registryAdded:"text.registry_added",registryRemoved:"text.registry_removed",registryChanged:"text.registry_changed",registryFields:"text.registry_fields",registryReview:"text.registry_review",rawDiffLoadsOnExpand:"text.raw_diff_loads_on_expand",deletedDeviceGroupActiveCount:"text.deleted_device_group_active_count",deletedDeviceGroupRemoveCount:"text.deleted_device_group_remove_count",deletedDevicePreviousZigbee2mqttApp:"text.deleted_device_previous_zigbee2mqtt_app",conflictDiffTitle:"title.conflict_diff",statusDone:"status.done",statusPendingDecision:"status.pending_decision",confirm:"action.confirm",confirmChanges:"action.confirm_changes"},h=(s,t={})=>{let e=c.catalog?.[s]||s;for(let[i,n]of Object.entries(t))e=e.replaceAll(`{${i}}`,String(n));return e},Dn=new Set(["native_prepare","native_confirm_selection","native_preview","native_review_save","native_save","native_inspect_save","native_history","native_history_diff","native_review_restore","native_review_apply","native_apply","native_inspect_apply","native_rollback_apply","native_leave_apply","preview","save_preview","apply","save","reset_git_state","disk_usage","deleted_devices_preview","retained_devices_preview","retained_devices_delete","select_retained_device","internal_ids_preview","internal_ids_migrate","select_internal_ids","deleted_devices_delete","acknowledge_recovery","retry_interrupted_save","deleted_devices_confirm","deleted_devices_revert","rollback"]),ma=new Set(["deleted_devices_confirm","deleted_devices_revert"]);function J(s){let t=String(s||"").trim();return!!t&&t!=="unknown"}function vt(s){return[...s||[]].map(t=>String(t)).filter(Boolean).sort()}function va(s){return Object.fromEntries(Object.entries(s||{}).sort(([t],[e])=>t.localeCompare(e)))}function Ei(s){if(!s||typeof s!="object")return null;let t={};for(let e of["schema","kind","generation","artifact","sha256","bytes"])Object.hasOwn(s,e)&&(t[e]=s[e]);return t}function Pn(s){return JSON.stringify(Ei(s))}function Mi(s,t){return t==="save"?{direction:"save",preview_id:s.save_preview_id??null,decision_revision:Number(s.save_decision_revision||0),commit:s.last_save_preview_commit??null,fingerprint:s.last_save_preview_fingerprint??null,paths:vt(s.last_save_preview_paths),conflict_paths:vt(s.last_save_preview_conflict_paths),diff_cursor:Ei(s.last_save_diff_cursor)}:{direction:"apply",preview_id:s.apply_preview_id??null,decision_revision:Number(s.apply_decision_revision||0),commit:s.last_preview_commit??null,fingerprint:s.last_preview_fingerprint??null,live_fingerprints:va(s.last_preview_live_fingerprints),paths:vt(s.last_preview_paths),conflict_paths:vt(s.last_preview_conflict_paths),diff_cursor:Ei(s.last_diff_cursor)}}function ga(s,t){let{decision_revision:e,...i}=Mi(s,t);return JSON.stringify({...i,generation:Number(s.operation_generation||0)})}function gt(s,t){let e=s.currentTarget,i=e.checked;return e.checked=!!t,i}function _a(s){return s.startsWith("@@")?"hunk":s.startsWith("+++")||s.startsWith("---")?"meta":s.startsWith("+")?"add":s.startsWith("-")?"del":s.startsWith("diff --git")?"meta":"ctx"}function ba(s,t){let e=0,i=Math.min(s.length,t.length);for(;e<i&&s[e]===t[e];)e+=1;let n=0,r=Math.min(s.length,t.length)-e;for(;n<r&&s[s.length-n-1]===t[t.length-n-1];)n+=1;return[[e,s.length-n],[e,t.length-n]]}var Nn=/\\(?:U[0-9A-Fa-f]{8}|u[0-9A-Fa-f]{4})/g;function ya(s){let t=Number.parseInt(s.slice(2),16);if(t>=55296&&t<=57343)return null;try{return String.fromCodePoint(t)}catch{return null}}function wa(s,t){let[e,i]=t;for(let n of s.matchAll(Nn))n.index<i&&e<n.index+n[0].length&&(e=Math.min(e,n.index),i=Math.max(i,n.index+n[0].length));return[e,i]}function Me(s){let t=[],e=0;for(let i of s.matchAll(Nn)){i.index>e&&t.push(s.slice(e,i.index));let n=ya(i[0]);t.push(n?l`<span class="unicode-escape" title=${n} data-unicode-char=${n}>${i[0]}</span>`:i[0]),e=i.index+i[0].length}return e<s.length&&t.push(s.slice(e)),t}function xa(s,t){let[e,i]=wa(s,t);return e>=i?Me(s):[...Me(s.slice(0,e)),l`<span class="diff-changed">${Me(s.slice(e,i))}</span>`,...Me(s.slice(i))]}function Ee(s,t=null){let e=_a(s),i={add:"diff-add",del:"diff-del",hunk:"diff-hunk",meta:"diff-file",ctx:"diff-context"}[e],n=t&&(e==="add"||e==="del")?[s.slice(0,1),...xa(s.slice(1),t)]:Me(s||" ");return l`<span class=${`line ${e} diff-line ${i}`}>${n}</span>`}function Ii(s){let t=String(s||"").split(`
`),e=[],i=0;for(;i<t.length;){let n=[],r=[],a=i;for(;a<t.length&&t[a].startsWith("-")&&!t[a].startsWith("---");)n.push(t[a]),a+=1;for(;a<t.length&&t[a].startsWith("+")&&!t[a].startsWith("+++");)r.push(t[a]),a+=1;if(n.length||r.length){let o=Math.min(n.length,r.length);for(let d=0;d<o;d+=1){let[u,v]=ba(n[d].slice(1),r[d].slice(1));e.push(Ee(n[d],u)),e.push(Ee(r[d],v))}for(let d of n.slice(o))e.push(Ee(d));for(let d of r.slice(o))e.push(Ee(d));i=a}else e.push(Ee(t[i])),i+=1}return e}function ka(){if(globalThis.crypto?.randomUUID)return globalThis.crypto.randomUUID();let s=new Uint8Array(16);if(globalThis.crypto?.getRandomValues)globalThis.crypto.getRandomValues(s);else for(let e=0;e<s.length;e+=1)s[e]=Math.floor(Math.random()*256);s[6]=s[6]&15|64,s[8]=s[8]&63|128;let t=Array.from(s,e=>e.toString(16).padStart(2,"0")).join("");return`${t.slice(0,8)}-${t.slice(8,12)}-${t.slice(12,16)}-${t.slice(16,20)}-${t.slice(20)}`}function Ie(){let s=new URL(window.location.href);if(!s.pathname.endsWith("/")){let t=s.pathname.lastIndexOf("/"),e=s.pathname.slice(t+1);s.pathname=e&&!e.includes(".")?`${s.pathname}/`:s.pathname.slice(0,t+1)}return s}function Ca(){let s=new URL("ws",Ie());return s.protocol=window.location.protocol==="https:"?"wss:":"ws:",s.href}var Ti=class extends g{static properties={severity:{type:String,reflect:!0},label:{type:String},accessibleLabel:{type:String,attribute:"accessible-label"}};static styles=f`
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
  `;constructor(){super(),this.severity="idle",this.label="",this.accessibleLabel=""}get badgeTheme(){return this.severity==="error"?"error":["warning","pending","pending decision","interrupted","transport"].includes(this.severity)?"warning":["running","conflicts","version","neutral"].includes(this.severity)?"":"success"}render(){return l`<vaadin-badge theme=${this.badgeTheme} aria-label=${this.accessibleLabel||p}>${this.label}</vaadin-badge>`}};customElements.define("ha-ops-status-badge",Ti);var Oi=class extends g{static properties={lines:{type:Array},status:{type:String}};static styles=f`
    :host { display: contents; }
    pre { box-sizing: border-box; height: 100%; margin: 0; overflow: auto; white-space: pre-wrap; }
  `;constructor(){super(),this.lines=[],this.status="idle"}render(){return l`<pre data-testid="operation-log" aria-label="Operation log">${this.lines.join(`
`)}</pre>`}firstUpdated(){let t=this.renderRoot.querySelector("pre"),e=null;try{e=JSON.parse(sessionStorage.getItem("haOpsLogScrollState")||"null")}catch{}requestAnimationFrame(()=>{t.scrollTop=e?.sticky===!1?Math.min(e.scrollTop||0,t.scrollHeight-t.clientHeight):t.scrollHeight}),t.addEventListener("scroll",()=>{let i=t.scrollHeight-t.scrollTop-t.clientHeight<=4;sessionStorage.setItem("haOpsLogScrollState",JSON.stringify({sticky:i,scrollTop:t.scrollTop}))},{passive:!0})}updated(){let t=this.renderRoot.querySelector("pre"),e=null;try{e=JSON.parse(sessionStorage.getItem("haOpsLogScrollState")||"null")}catch{}(!e||e.sticky!==!1)&&requestAnimationFrame(()=>{t.scrollTop=t.scrollHeight})}};customElements.define("ha-ops-log",Oi);var jn=f`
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
`,Di=class extends g{static properties={path:{type:String},cursor:{type:Object},generation:{type:Number},contentKey:{type:String},expanded:{type:Boolean},diff:{type:String},semantic:{type:Object},diffState:{type:String},selected:{type:Boolean},choice:{type:String},conflict:{type:Boolean},direction:{type:String},running:{type:Boolean},wrapLines:{type:Boolean}};static styles=f`
    ${jn}
    :host { display: block; min-width: 0; max-width: 100%; }
    vaadin-details { border: 1px solid var(--ha-ops-border, #d0d7de); border-radius: 8px; overflow: hidden; min-width: 0; max-width: 100%; }
    vaadin-details::part(content) { min-width: 0; max-width: 100%; overflow: hidden; }
    vaadin-details-summary { width: 100%; }
    vaadin-details-summary::part(content) { min-width: 0; width: 100%; max-width: 100%; }
    .summary-row { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: .65rem; width: 100%; max-width: 100%; min-width: 0; }
    code { min-width: 0; overflow-wrap: anywhere; }
    .path { min-width: 0; display: flex; align-items: center; gap: .5rem; }
    vaadin-checkbox::part(label) { white-space: normal; overflow-wrap: anywhere; }
    .choice { display: flex; justify-content: flex-end; gap: .35rem; min-width: 0; flex-wrap: wrap; }
    .choice vaadin-button[aria-pressed="true"] { font-weight: 700; }
    pre { box-sizing: border-box; width: 100%; max-width: 100%; min-width: 0; margin: 0; padding: .75rem; overflow-x: auto; overflow-y: auto; white-space: pre; border-top: 1px solid var(--ha-ops-border, #d0d7de); background: var(--ha-ops-code-bg, #f6f8fa); }
    pre.wrap-lines { white-space: pre-wrap; overflow-wrap: anywhere; }
    .line { display: block; width: max-content; min-width: 100%; min-height: 1.25em; color: var(--ha-ops-code-text, #24292f); }
    pre.wrap-lines .line { width: auto; min-width: 0; white-space: pre-wrap; overflow-wrap: anywhere; }
    .add { color: var(--ha-ops-diff-add-text, #116329); background: var(--ha-ops-diff-add-bg, #dafbe1); }
    .del { color: var(--ha-ops-diff-del-text, #82071e); background: var(--ha-ops-diff-del-bg, #ffebe9); }
    .diff-changed { border-radius: 3px; padding: 0 1px; font-weight: 700; }
    .add .diff-changed { background: color-mix(in srgb, var(--ha-ops-diff-add-text, #116329) 24%, transparent); }
    .del .diff-changed { background: color-mix(in srgb, var(--ha-ops-diff-del-text, #82071e) 20%, transparent); }
    .unicode-escape { border-bottom: 1px dotted currentColor; cursor: help; }
    .hunk { color: var(--ha-ops-diff-hunk-text, #0550ae); background: var(--ha-ops-diff-hunk-bg, #ddf4ff); }
    .meta { color: var(--ha-ops-muted-text, #57606a); font-weight: 600; }
    .registry-summary { padding: .75rem; border-top: 1px solid var(--ha-ops-border, #d0d7de); }
    .registry-summary h4 { margin: 0 0 .4rem; }
    .registry-summary p { margin: 0 0 .5rem; }
    .registry-summary ul { margin: 0; padding-left: 1.4rem; }
    .registry-summary li { margin: .25rem 0; overflow-wrap: anywhere; }
    .registry-summary .review { color: #82071e; font-weight: 600; margin-left: .35rem; }
    .registry-summary small { display: block; color: var(--ha-ops-muted-text, #57606a); }
    .raw-registry-diff { margin-top: .75rem; }
    [role="status"] { padding: .75rem; color: var(--ha-ops-muted-text, #57606a); }
    @media (max-width: 700px) {
      .summary-row { grid-template-columns: minmax(0, 1fr); align-items: stretch; }
      .path, .choice { justify-content: flex-start; }
      .path { flex-wrap: wrap; }
      vaadin-button { width: fit-content; }
    }
  `;constructor(){super(),this.path="",this.cursor=null,this.contentKey="",this.generation=0,this.expanded=!1,this.diff="",this.semantic=null,this.diffState="idle",this.selected=!1,this.choice="",this.conflict=!1,this.direction="apply",this.running=!1,this.wrapLines=!0,this.diffRequestId=0}willUpdate(t){let e=t.has("cursor")&&Pn(t.get("cursor"))!==Pn(this.cursor),i=t.has("path")&&t.get("path")!==this.path;(e||t.has("generation")||i||t.has("contentKey"))&&(this.diffRequestId+=1,this.expanded=!1,this.diff="",this.semantic=null,this.diffState="idle")}render(){return l`
      <vaadin-details
        .opened=${this.expanded}
        ?disabled=${this.running}
        @opened-changed=${this.onOpenedChanged}>
        <vaadin-details-summary slot="summary" aria-label=${`${this.path} ${this.expanded?c.collapse:c.expand}`}>
          <div class="summary-row">
            <div class="path">
              <vaadin-checkbox
                label=${c.includeFile||"Include file"}
                aria-label=${`${c.includeFile||"Include file"} ${this.path}`}
                .checked=${this.selected}
                ?disabled=${this.running}
                @click=${this.stopTogglePropagation}
                @keydown=${this.stopKeyboardTogglePropagation}
                @change=${this.onSelectChange}></vaadin-checkbox>
              <code>${this.path}</code>
            </div>
            <div
              class="choice"
              role="group"
              aria-label=${`${c.versionChoice||"Version choice"} ${this.path}`}
              @click=${this.stopTogglePropagation}
              @keydown=${this.stopKeyboardTogglePropagation}>
              <vaadin-button
                theme="secondary small"
                aria-pressed=${String(this.wrapLines)}
                @click=${this.onWrapToggle}>
                ${this.wrapLines?c.unwrapLines||"Unwrap Lines":c.wrapLines||"Wrap Lines"}
              </vaadin-button>
              ${this.choiceButton("ha",c.useHaVersion)}
              ${this.choiceButton("git",c.useGitVersion)}
            </div>
          </div>
        </vaadin-details-summary>
        ${this.expanded?this.diffState==="loaded"?this.semantic?l`
              <section class="registry-summary" aria-label=${c.registryChanges||"Registry changes"}>
                <h4>${c.registryChanges||"Registry changes"}</h4>
                <p>${c.registryAdded||"Added"}: ${this.semantic.counts.added||0} · ${c.registryRemoved||"Removed"}: ${this.semantic.counts.removed||0} · ${c.registryChanged||"Changed"}: ${this.semantic.counts.changed||0}</p>
                <ul>${this.semantic.rows.map(t=>l`<li>
                  ${t.kind==="added"?c.registryAdded:t.kind==="removed"?c.registryRemoved:c.registryChanged}: <code>${t.old_label?`${t.old_label} \u2192 ${t.label}`:t.label}</code>
                  ${t.review?l`<span class="review">${c.registryReview||"Review"}</span>`:p}
                  ${t.fields.length?l`<small>${(c.registryFields||"Fields: {fields}").replace("{fields}",t.fields.join(", "))}</small>`:p}
                </li>`)}</ul>
                <vaadin-details class="raw-registry-diff">
                  <vaadin-details-summary slot="summary">${c.advancedRawDiff||"Advanced raw diff"}</vaadin-details-summary>
                  <pre class=${this.wrapLines?"wrap-lines":""} aria-label="Diff detail">${Ii(this.diff)}</pre>
                </vaadin-details>
              </section>`:l`<pre class=${this.wrapLines?"wrap-lines":""} aria-label="Diff detail">${Ii(this.diff)}</pre>`:l`<div role="status">${this.diffState==="stale"?c.unavailableDiff:c.loadingDiff}</div>`:p}
      </vaadin-details>
    `}choiceButton(t,e){let i=this.choice===t;return l`
      <vaadin-button
        theme=${i?"primary small":"secondary small"}
        aria-pressed=${String(i)}
        ?disabled=${this.running||!this.selected}
        @click=${()=>this.dispatchChoice(t)}>
        ${e}
      </vaadin-button>
    `}async setExpanded(t){let e=++this.diffRequestId;if(this.expanded=t,!t||this.diffState==="loaded")return;let i=JSON.stringify(this.cursor),n=this.path,r=this.generation,a=this.contentKey;this.diffState="loading";try{let d=await(await fetch(`diff-get?cursor=${encodeURIComponent(i)}&path=${encodeURIComponent(n)}`)).json();if(!this.isConnected||e!==this.diffRequestId||!this.expanded||i!==JSON.stringify(this.cursor)||n!==this.path||r!==this.generation||a!==this.contentKey)return;if(!d.ok||Number(this.cursor?.generation)!==Number(this.generation))throw new Error("stale");this.diff=d.diff,this.semantic=d.semantic||null,this.diffState="loaded"}catch{if(!this.isConnected||e!==this.diffRequestId||!this.expanded||i!==JSON.stringify(this.cursor)||n!==this.path||r!==this.generation||a!==this.contentKey)return;this.diff="",this.semantic=null,this.diffState="stale"}}onOpenedChanged=t=>{this.setExpanded(!!t.detail?.value)};stopTogglePropagation=t=>{t.stopPropagation()};stopKeyboardTogglePropagation=t=>{(t.key==="Enter"||t.key===" ")&&t.stopPropagation()};onSelectChange=t=>{let e=!!t.currentTarget.checked;this.dispatchEvent(new CustomEvent("preview-select",{bubbles:!0,composed:!0,detail:{path:this.path,selected:e}}))};onWrapToggle=t=>{t.stopPropagation(),this.dispatchEvent(new CustomEvent("preview-wrap-toggle",{bubbles:!0,composed:!0,detail:{path:this.path,wrapLines:!this.wrapLines}}))};dispatchChoice(t){!t||this.running||!this.selected||this.dispatchEvent(new CustomEvent("preview-resolve",{bubbles:!0,composed:!0,detail:{path:this.path,choice:t}}))}};customElements.define("ha-ops-preview-file",Di);var Pi=class extends g{static properties={state:{type:Object},direction:{type:String},running:{type:Boolean},generatedAt:{type:String},finalBlocked:{type:Boolean},backendVersion:{type:String},selectedPaths:{state:!0},resolutions:{state:!0},submitted:{state:!0},dismissedRefusalId:{state:!0},wrapByPath:{state:!0},previewIdentityKey:{state:!0},commitSubject:{state:!0},defaultCommitSubject:{state:!0},commitSubjectPreviewIdentityKey:{state:!0}};static styles=f`
    :host { display: grid; gap: .65rem; margin-top: 1rem; min-width: 0; max-width: 100%; }
    header { display: flex; align-items: center; justify-content: space-between; gap: .75rem; flex-wrap: wrap; }
    .actions { display: flex; gap: .5rem; flex-wrap: wrap; }
    .files { display: grid; gap: .5rem; min-width: 0; max-width: 100%; }
    footer { display: block; min-width: 0; max-width: 100%; }
    .footer-actions { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: end; gap: .5rem; min-width: 0; max-width: 100%; width: 100%; }
    .footer-actions.apply-only { display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-end; }
    .backup-warning { display: inline-flex; align-items: center; gap: .5rem; color: #92400e; margin-right: auto; min-width: 0; max-width: 100%; }
    .backup-warning-message { min-width: 0; overflow-wrap: anywhere; }
    ${jn}
    vaadin-text-field.commit-subject { box-sizing: border-box; width: 100%; min-width: 0; max-width: 100%; }
    @media (max-width: 700px) {
      header { align-items: stretch; }
      .actions { justify-content: flex-start; }
      .footer-actions { gap: .4rem; }
    }
  `;constructor(){super(),this.state={},this.direction="apply",this.running=!1,this.finalBlocked=!1,this.backendVersion="",this.selectedPaths=[],this.resolutions={},this.submitted=!1,this.dismissedRefusalId=null,this.wrapByPath={},this.previewIdentityKey="",this.commitSubject="",this.defaultCommitSubject="",this.commitSubjectPreviewIdentityKey=""}get paths(){return this.direction==="save"?this.state.last_save_preview_paths||[]:this.state.last_preview_paths||[]}get cursor(){return this.direction==="save"?this.state.last_save_diff_cursor:this.state.last_diff_cursor}get conflictPaths(){return this.direction==="save"?this.state.last_save_preview_conflict_paths||[]:this.state.last_preview_conflict_paths||[]}get finalCommand(){return this.direction==="save"?"save":"apply"}get finalLabel(){return this.direction==="save"?c.save:c.apply}willUpdate(){let t=JSON.stringify([ga(this.state,this.direction),this.backendVersion]);t!==this.previewIdentityKey&&(this.previewIdentityKey=t,this.wrapByPath={},this.selectedPaths=[],this.resolutions={},this.submitted=!1,this.dismissedRefusalId=null),this.direction==="save"&&t!==this.commitSubjectPreviewIdentityKey&&(this.commitSubjectPreviewIdentityKey=t,this.defaultCommitSubject=this.state.last_save_commit_subject||"",this.commitSubject=this.defaultCommitSubject)}isSelected(t){return new Set(this.selectedPaths).has(t)}isConflict(t){return new Set(this.conflictPaths).has(t)}isWrapped(t){return this.wrapByPath[t]!==!1}allCurrentPathsWrapped(){return this.paths.length>0&&this.paths.every(t=>this.isWrapped(t))}choiceFor(t){return this.resolutions[t]||""}effectiveChoice(t){let e=this.choiceFor(t);return e||(this.direction==="save"&&this.isConflict(t)&&this.isSelected(t)?"":this.direction==="save"?"ha":"git")}selectedConflictChoicesMissing(){if(this.direction!=="save")return!1;let t=new Set(this.selectedPaths);return this.conflictPaths.some(e=>t.has(e)&&!this.resolutions[e])}isFinalActionDisabled(){return this.running||this.finalBlocked||!this.selectedPaths.length||this.selectedConflictChoicesMissing()}render(){return this.paths.length?l`
      <header>
        <div><h3>${this.direction==="save"?c.savePreview:c.applyPreview}</h3>
          ${this.generatedAt?l`<small>${c.generatedAt} ${this.generatedAt}</small>`:p}</div>
        <div class="actions">
          <vaadin-button theme="secondary" @click=${()=>this.wrapAll(!this.allCurrentPathsWrapped())}>
            ${this.allCurrentPathsWrapped()?c.unwrapAllLines||"Unwrap All Lines":c.wrapAllLines||"Wrap All Lines"}
          </vaadin-button>
          <vaadin-button theme="secondary" ?disabled=${this.running} @click=${()=>this.selectAll(!0)}>${c.selectAll}</vaadin-button>
          <vaadin-button theme="secondary" ?disabled=${this.running} @click=${()=>this.selectAll(!1)}>${c.selectNone}</vaadin-button>
          <vaadin-button theme="secondary" ?disabled=${this.running} @click=${()=>this.setAll(!0)}>${c.expandAll}</vaadin-button>
          <vaadin-button theme="secondary" ?disabled=${this.running} @click=${()=>this.setAll(!1)}>${c.collapseAll}</vaadin-button>
        </div>
      </header>
      <div class="files">
        ${this.paths.map(t=>l`<ha-ops-preview-file
          data-testid="preview-file" .path=${t} .cursor=${this.cursor}
          .contentKey=${this.previewIdentityKey}
          .generation=${Number(this.state.operation_generation||0)}
          .direction=${this.direction}
          .running=${this.running}
          .wrapLines=${this.isWrapped(t)}
          .selected=${this.isSelected(t)}
          .conflict=${this.isConflict(t)}
          .choice=${this.effectiveChoice(t)}
          @preview-select=${this.onPreviewSelect}
          @preview-resolve=${this.onPreviewResolve}
          @preview-wrap-toggle=${this.onPreviewWrapToggle}></ha-ops-preview-file>`)}
      </div>
      <footer>
        <div class=${`footer-actions ${this.direction==="save"?"":"apply-only"}`}>
          ${this.direction==="save"?l`
            <vaadin-text-field
              id="save-commit-subject"
              class="commit-subject"
              .label=${c.commitSubject||"Commit Subject:"}
              .value=${this.commitSubject}
              ?disabled=${this.running}
              @input=${this.onCommitSubjectInput}></vaadin-text-field>
          `:p}
          ${this.backupWarning?l`
            <span class="backup-warning" role="alert">
              <ha-ops-status-badge class="backup-warning-badge" severity="warning" label="WARNING"></ha-ops-status-badge>
              <span class="backup-warning-message">${c.backupRequired.replace("{hours}",String(this.backupWarning.max_age_hours))}</span>
            </span>
          `:p}
          ${this.direction==="apply"&&this.backupRefusal?l`
            <vaadin-button theme="secondary" ?disabled=${this.isFinalActionDisabled()} @click=${()=>this.runFinalAction("acknowledge")}>
              ${c.acknowledgeBackup}
            </vaadin-button>
            <vaadin-button theme="primary" ?disabled=${this.isFinalActionDisabled()} @click=${()=>this.runFinalAction("retry")}>
              ${c.retryApply}
            </vaadin-button>
          `:l`
            <vaadin-button theme="primary" ?disabled=${this.isFinalActionDisabled()} @click=${()=>this.runFinalAction()}>
              ${this.finalLabel}
            </vaadin-button>
          `}
        </div>
      </footer>
    `:p}wrapAll(t){let e={};for(let i of this.paths)e[i]=!!t;this.wrapByPath=e}setAll(t){if(!this.running)for(let e of this.renderRoot.querySelectorAll("ha-ops-preview-file"))e.setExpanded(t)}get backupWarning(){let t=this.state.apply_backup_refusal;if(this.direction!=="apply"||!this.paths.length||!t?.operation_id||t.generation!==Number(this.state.operation_generation||0)||!t.preview_identity)return null;let e=i=>Array.isArray(i)?i.map(e):i&&typeof i=="object"?Object.fromEntries(Object.entries(i).sort(([n],[r])=>n.localeCompare(r)).map(([n,r])=>[n,e(r)])):i;return JSON.stringify(e(t.preview_identity))===JSON.stringify(e(Mi(this.state,"apply")))?t:null}get backupRefusal(){let t=this.backupWarning;return this.submitted&&t?.operation_id!==this.dismissedRefusalId?t:null}dismissContinuation(){this.state.apply_backup_refusal&&(this.dismissedRefusalId=this.state.apply_backup_refusal.operation_id),this.submitted=!1}selectAll(t){this.running||(this.dismissContinuation(),this.selectedPaths=t?[...this.paths]:[])}onPreviewSelect=t=>{if(t.stopPropagation(),this.running||!this.paths.includes(t.detail.path))return;this.dismissContinuation();let e=new Set(this.selectedPaths);t.detail.selected?e.add(t.detail.path):e.delete(t.detail.path),this.selectedPaths=this.paths.filter(i=>e.has(i))};onPreviewResolve=t=>{t.stopPropagation();let{path:e,choice:i}=t.detail;this.running||!this.paths.includes(e)||!["ha","git"].includes(i)||(this.dismissContinuation(),this.resolutions={...this.resolutions,[e]:i})};onPreviewWrapToggle=t=>{t.stopPropagation(),this.wrapByPath={...this.wrapByPath,[t.detail.path]:!!t.detail.wrapLines}};onCommitSubjectInput=t=>{this.commitSubject=t.target.value};runFinalAction(t="normal"){if(this.isFinalActionDisabled()||t!=="normal"&&!this.backupRefusal)return;let e=this.direction==="save"?{commit_subject:this.commitSubject,default_commit_subject:this.defaultCommitSubject}:{};e.preview_identity=Mi(this.state,this.direction),e.selected_paths=[...this.selectedPaths],e.resolutions={...this.resolutions},this.direction==="apply"&&t!=="normal"&&(e.backup_mode=t,e.backup_refusal_id=this.backupRefusal.operation_id),this.submitted=!0,this.running=!0,this.dispatchEvent(new CustomEvent("ha-ops-command",{bubbles:!0,composed:!0,detail:{command:this.finalCommand,payload:e}}))}};customElements.define("ha-ops-preview",Pi);function $a(s,t){let e=new Set(["accepted","running","failed_unknown"]);return Object.values(s.command_records||{}).some(i=>t.includes(i.command)&&e.has(i.status))}function Rn(s,t="last_deleted_devices"){let e=Number(s[`${t}_device_count`]||0),i=Number(s[`${t}_entity_count`]||0);return e&&i?c.deletedDevicesAndEntitiesLabel:i?c.deletedEntitiesLabel:c.deletedDevicesLabel}function Ln(s){return!!(s.deleted_devices_pending_confirmation&&s.deleted_devices_rollback_path)||(s.deleted_devices_pending_diff="",s.deleted_devices_pending_diff_error=""),s}function Aa(s){if(!s?.length)return l`<p>${c.noDeletedDevices}</p>`;let t={area:["area",c.area,a=>a.area||""],id:["id",c.id,a=>a.id||""],"entity-id":["entity-id",c.entityId,a=>a.entity_id||""],name:["name",c.name,a=>a.recovered_name||""],device:["device","Manufacturer and Model",a=>{let o=[a.recovered_model,a.recovered_model_id].filter(Boolean).join(" / ");return[a.recovered_manufacturer,o].filter(Boolean).join(`
`)}],identifiers:["identifiers",c.identifiers,a=>(a.recovered_identifiers||[]).slice(0,3).map(o=>Array.isArray(o)?o.join(":"):String(o)).join(", ")],"original-name":["original-name",c.originalName,a=>a.original_name||""],source:["source",c.source,a=>[String(a.source_commit||"").slice(0,12),a.source_path].filter(Boolean).join(" ")]},e=["id","original-name","area","device"],i=["identifiers","name","entity-id","source"],n=(a,o)=>a.map(d=>{let[u,v]=t[d];return l`<div class=${`deleted-device-header-cell deleted-device-cell-${o} deleted-device-col-${d}`}>${v}</div>`}),r=(a,o,d)=>a.map(u=>{let[v,_,C]=t[u],k=String(C(o));return l`<div class=${`deleted-device-cell deleted-device-cell-${d} deleted-device-cell-${u} deleted-device-col-${u}`}>
          ${["id","entity-id","identifiers","source"].includes(u)?l`<code>${k}</code>`:k}
        </div>`});return l`
    <div class="table-scroll">
      <div class="deleted-devices-table">
        <div class="deleted-device-header">
          ${n(e,"primary")}
          ${n(i,"secondary")}
        </div>
        ${s.map(a=>l`<div class="deleted-device-row">
          ${r(e,a,"primary")}
          ${r(i,a,"secondary")}
        </div>`)}
      </div>
    </div>
  `}function Sa(s){return s?.entity_id||s?.name||s?.id||""}function Si(s,t){return t?.length?l`<p class="deleted-entity-label">${s}</p><ul>${t.map(e=>l`<li>${Sa(e)}</li>`)}</ul>`:p}function Bn(s){if(!s||typeof s!="object")return l`<p>${c.noDeletedDevices}</p>`;let t=s.device_groups||[],e=s.orphan_entity_groups||[];return!t.length&&!e.length?l`<p>${c.noDeletedDevices}</p>`:l`
    <div class="deleted-devices-tree">
      ${(s.warnings||[]).map(i=>l`<p class="action-hint">${i}</p>`)}
      ${t.map(i=>{let n=i.device||{},r=i.counts||{},a=[n.manufacturer,n.model,n.model_id].filter(Boolean).join(" / "),o=[n.label||n.id||c.deletedDevicesLabel,a,n.area].filter(Boolean).join(" \xB7 "),d=Number(r.deleted_entities||0),u=Number(r.active_entities||0),v=[(c.deletedDeviceGroupRemoveCount||"{deleted} entities to remove").replace("{deleted}",String(d))];u>0&&v.push((c.deletedDeviceGroupActiveCount||"{active} active entities").replace("{active}",String(u)));let _=v.join(", "),C=[String(n.source_commit||"").slice(0,12),n.source_path].filter(Boolean).join(" "),k=(n.identifiers||[]).slice(0,3).map(L=>Array.isArray(L)?L.join(":"):String(L)).join(", "),M=i.presentation_reason||{};return l`
          <vaadin-details class="deleted-device-group" opened>
            <vaadin-details-summary slot="summary">
              <div class="deleted-device-summary-row">
                <span class="deleted-device-summary-left">
                  <span class="deleted-device-summary-main">${o}</span>
                  <span class="deleted-device-summary-meta">${_}</span>
                </span>
                ${k?l`<code class="deleted-device-summary-identifier">${k}</code>`:p}
              </div>
            </vaadin-details-summary>
            ${C?l`<p><small>${C}</small></p>`:p}
            ${M.kind==="previous_zigbee2mqtt_app"?l`<p class="action-hint">${(c.deletedDevicePreviousZigbee2mqttApp||"Historical presentation only: these entities are associated with previous Zigbee2MQTT App/Supervisor slug {old_slug}; current App slug is {current_slug}.").replace("{old_slug}",M.old_slug||"").replace("{current_slug}",M.current_slug||"")}</p>`:p}
            ${Si(c.entitiesToRemoveLabel||"Entities to remove",i.deleted_entities||[])}
            ${Si(c.activeEntitiesLabel||"Active entities",i.active_entities||[])}
          </vaadin-details>
        `})}
      ${e.map(i=>l`
        <vaadin-details class="deleted-device-group orphan-entities" opened>
          <vaadin-details-summary slot="summary">
            <span class="deleted-device-summary-main">${i.label||c.deletedEntitiesLabel}</span>
          </vaadin-details-summary>
          ${Si(c.entitiesToRemoveLabel||"Entities to remove",i.deleted_entities||[])}
        </vaadin-details>
      `)}
    </div>
  `}var Ri=class extends g{static properties={opened:{type:Boolean},diff:{type:String},diffState:{type:String}};static styles=f`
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
  `;constructor(){super(),this.opened=!1,this.diff="",this.diffState="idle"}render(){return l`
      <vaadin-details .opened=${this.opened} @opened-changed=${this.onOpenedChanged}>
        <vaadin-details-summary slot="summary">${c.advancedRawDiff||"Advanced raw diff"}</vaadin-details-summary>
        ${this.diffState==="loaded"?l`<pre aria-label=${c.conflictDiffTitle||"Conflict diff"}>${Ii(this.diff)}</pre>`:l`<div role="status">${this.diffState==="error"?this.diff:c.rawDiffLoadsOnExpand||"Raw registry diff loads only when this section is expanded."}</div>`}
      </vaadin-details>
    `}async onOpenedChanged(t){let e=!!t.detail.value;if(this.opened=e,!(!e||this.diffState==="loaded"||this.diffState==="loading")){this.diffState="loading";try{let i=await fetch("pending-deleted-devices-diff-get"),n=await i.json();if(!i.ok||!n.ok)throw new Error(n.message||"Raw diff unavailable");this.diff=n.diff||"",this.diffState="loaded"}catch(i){this.diff=i.message,this.diffState="error"}}}};customElements.define("ha-ops-pending-raw-diff",Ri);function Ea(s,t,e){return s?.length?l`
    <div class="table-scroll">
      <table class="retained-devices-table">
        <colgroup><col class="checkbox-col"><col><col><col><col></colgroup>
        <thead><tr>
          <th class="checkbox-col" aria-label=${c.deleteLabel}></th>
          <th>${c.identifiers}</th>
          <th>${c.name}</th>
          <th>${c.manufacturerModel}</th>
          <th>${c.retainedDiscoveryTopics}</th>
        </tr></thead>
        <tbody>
          ${s.map(i=>l`<tr>
            <td class="checkbox-col">
              <vaadin-checkbox aria-label=${`${c.deleteLabel} ${i.name||i.identity||""}`}
                .checked=${!!i.selected} ?disabled=${t}
                @change=${n=>{let r=gt(n,i.selected);e(i.identity,r)}}></vaadin-checkbox>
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
  `:l`<p>${c.noRetainedDevices}</p>`}var Li=class extends g{static properties={history:{state:!0},historyDiff:{state:!0},historySelected:{state:!0},applyReview:{state:!0},applyConfirmOpen:{state:!0},applyAck:{state:!0},applyParentsAck:{state:!0},applyBackupAck:{state:!0},applyMessage:{state:!0},saveReview:{state:!0},saveSubject:{state:!0},parentsAck:{state:!0},scopeAck:{state:!0},saveConfirmOpen:{state:!0},saveMessage:{state:!0},config:{type:Object},blocked:{type:Boolean},connection:{type:String},backendVersion:{type:String},selectedFiles:{state:!0},runCommand:{},folders:{state:!0},expanded:{state:!0},draft:{state:!0},dirty:{state:!0},result:{state:!0,noAccessor:!0},error:{state:!0},pending:{state:!0},confirmOpen:{state:!0}};static styles=f`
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
  `;constructor(){super(),this.history=null,this.historyDiff=null,this.historySelected=new Set,this.config={},this.folders={},this.expanded={},this.draft={include:[],exclude:[]},this.dirty=!1,this.result=null,this.error="",this.pending=!1,this.confirmOpen=!1,this.displayEpoch=0,this.applyReview=null,this.applyConfirmOpen=!1,this.applyAck=!1,this.applyParentsAck=!1,this.applyBackupAck=!1,this.applyMessage="",this.saveReview=null,this.saveSubject="Save selected Home Assistant changes",this.parentsAck=!1,this.scopeAck=!1,this.saveConfirmOpen=!1,this.saveMessage=""}get result(){return this._result}set result(t){let e=this._result;this._result=t,e!==t&&(this.applyReview=null,this.applyConfirmOpen=!1,this.saveReview=null,this.saveConfirmOpen=!1,this.selectedFiles=new Set,this.requestUpdate?.("result",e))}invalidateResult(){this.history=null,this.historyDiff=null,this.historySelected=new Set,this.applyAck=!1,this.applyParentsAck=!1,this.applyBackupAck=!1,this.applyReview=null,this.applyConfirmOpen=!1,this.result=null,this.saveReview=null,this.saveConfirmOpen=!1,this.selectedFiles=new Set,this.displayEpoch++}connectedCallback(){super.connectedCallback?.(),this.invalidateResult()}disconnectedCallback(){this.invalidateResult(),super.disconnectedCallback?.()}fileChoiceBlocked(){return this.blocked||this.pending||!["connected","http"].includes(this.connection)||!this.result}toggleFile(t,e,i){let n=this.result?.patches?.some(a=>a.path===t);if(this.fileChoiceBlocked()||!n){i&&(i.checked=this.selectedFiles.has(t));return}let r=new Set(this.selectedFiles);e?r.add(t):r.delete(t),this.selectedFiles=r,this.applyReview=null,this.applyConfirmOpen=!1,this.saveReview=null,this.saveConfirmOpen=!1,i&&(i.checked=r.has(t))}metadataText(t){let e=i=>i?`UID ${i.uid}, GID ${i.gid}, mode ${i.mode}`:"unavailable";return`before ${e(t?.before)} \u2192 ${t?.after?e(t.after):t?.deleted?"deleted":"unavailable"}`}fileRows(){return(this.result?.patches||[]).map(t=>l`<section class="file-row" data-file-path=${t.path}>
      <vaadin-checkbox .label=${`Select file: ${t.path}`} .checked=${this.selectedFiles.has(t.path)} ?disabled=${this.fileChoiceBlocked()}
        @change=${e=>this.toggleFile(t.path,e.target.checked,e.target)}></vaadin-checkbox>
      <p><code>${t.path}</code>: ${t.patch?"Raw Git patch available.":"No content changes; inspect metadata observations."}</p>
      <p>${this.metadataText(t.metadata)}</p>
      <vaadin-details><vaadin-details-summary slot="summary">Associated parent metadata (observation only)</vaadin-details-summary>
        ${(t.parents||[]).map(e=>l`<p><code>${e.path}</code>: ${this.metadataText(e)}</p>`)}
      </vaadin-details>
      <p class="muted">${t.intraline?.reason||"Intraline display unavailable; inspect raw Git patch."}</p>
      ${t.intraline?.status==="available"?l`<p class="fragment-key">Git fragments: <ins>added</ins>, <del>removed</del>. Background and decoration also mark whitespace changes.</p>
        <pre class="intraline" aria-label="Git intraline fragments">${t.intraline.hunks.map(e=>l`<span class="hunk-label">${e.label}</span>${e.runs.map(i=>i.kind==="added"?l`<ins class="added" aria-label="Added text">${i.text}</ins>`:i.kind==="removed"?l`<del class="removed" aria-label="Removed text">${i.text}</del>`:i.text)}`)}</pre>`:p}
      <vaadin-details class="raw-file-patch"><vaadin-details-summary slot="summary">Raw Git patch: ${t.path}</vaadin-details-summary><pre>${t.patch||"No content patch."}</pre></vaadin-details>
    </section>`)}updated(t){if(t.has("backendVersion")&&t.get("backendVersion")!==this.backendVersion&&this.invalidateResult(),t.has("blocked")&&this.blocked&&(this.confirmOpen=!1,this.saveConfirmOpen=!1,this.applyConfirmOpen=!1),t.has("config")&&this.config){t.get("config")?.save_operation&&!this.config.save_operation&&this.config.save_status&&(this.error=this.config.save_status.ok?"":this.config.save_status.message||"",this.saveMessage=this.config.save_status.ok&&this.config.save_status.message||"");let e=JSON.stringify([this.config.confirmed,this.config.prepared,this.config.error]);e!==this.readinessKey&&(this.readinessKey=e,this.invalidateResult());let i=JSON.stringify(this.config.selection);i!==this.selectionKey&&(this.selectionKey=i,this.draft=structuredClone(this.config.selection||{include:[],exclude:[]}),this.dirty=!1,this.invalidateResult()),this.source!==this.config.source&&(this.source=this.config.source,this.invalidateResult()),!this.folders.root&&!this.blocked&&!this.loadingFolders&&this.loadFolders()}t.has("connection")&&!["connected","http"].includes(this.connection)&&(this.invalidateResult(),this.confirmOpen=!1)}async loadFolders(t){this.loadingFolders=!0;try{let e=new URL("native-folders",Ie());t&&e.searchParams.set("path",t);let i=await fetch(e),n=await i.json();if(!i.ok||!n.ok)throw new Error(n.message);this.folders={...this.folders,[t||"root"]:n.folders}}catch(e){this.error=e.message}finally{this.loadingFolders=!1}}folderSelected(t,e=this.draft){let i=!1,n=-1;for(let[r,a]of[[!0,e.include],[!1,e.exclude]])for(let o of a)(t===o||t.startsWith(o+"/"))&&o.length>n&&(i=r,n=o.length);return i}folderState(t){let e=this.folderSelected(t),i=[...this.draft.include,...this.draft.exclude].some(n=>n.startsWith(t+"/")&&this.folderSelected(n)!==e);return{checked:e,indeterminate:i}}toggleFolder(t,e){let i=r=>r!==t&&!r.startsWith(t+"/"),n={include:this.draft.include.filter(i),exclude:this.draft.exclude.filter(i)};this.folderSelected(t,n)!==e&&n[e?"include":"exclude"].push(t),n.include.sort(),n.exclude.sort(),this.draft=n,this.dirty=!0,this.invalidateResult()}async act(t){if(this.pending||this.blocked)return;this.pending=!0,this.invalidateResult(),this.error="",this.confirmOpen=!1;let e=this.displayEpoch;try{let i=await this.runCommand(t,t==="native_confirm_selection"?{include:this.draft.include,exclude:this.draft.exclude}:{});i?.native_result&&t==="native_preview"&&e===this.displayEpoch&&["connected","http"].includes(this.connection)&&(this.result=i.native_result),t==="native_confirm_selection"&&(this.dirty=!1)}catch(i){this.error=i.message}finally{this.pending=!1}}setSaveAcknowledgement(t,e,i){let n=t==="parents"?"parentsAck":"scopeAck";if(this.blocked||this.pending||!this.saveReview||!["connected","http"].includes(this.connection)){i&&(i.checked=this[n]);return}this[n]=!!e,i&&(i.checked=this[n])}nativeSaveMessage(t){if(t?.native_result?.message)return t.native_result.message;let e=t?.command_record,i=e?.result;return e?.status==="terminal"?`${i?.message||"Recorded Save command completed."}${i?.commit?` Commit ${i.commit}`:""} No publication was repeated.`:"Save command is already accepted or its outcome is uncertain. Inspect publication status; no publication was repeated."}async reviewSave(){if(this.fileChoiceBlocked()||this.dirty)return;let t=this.displayEpoch,e=this.result;this.pending=!0,this.saveReview=null,this.saveMessage="",this.error="",this.parentsAck=!1,this.scopeAck=!1;try{let i=await this.runCommand("native_review_save",{selected:[...this.selectedFiles],subject:this.saveSubject});t===this.displayEpoch&&e===this.result&&["connected","http"].includes(this.connection)&&(this.saveReview=i?.native_result?.review_id?i.native_result:null,this.saveReview||(this.saveMessage="Review is diagnostic only; request a fresh Review Save."))}catch(i){this.error=i.message}finally{this.pending=!1}}async confirmSave(){if(this.blocked||this.pending||!this.saveReview)return;let t=this.saveReview;if(t.parent_required&&!this.parentsAck||t.scope_changed&&!this.scopeAck)return;let e={review_id:t.review_id,parents_ack:this.parentsAck,scope_ack:this.scopeAck};this.pending=!0,this.invalidateResult(),this.error="";try{let i=await this.runCommand("native_save",e);this.saveMessage=this.nativeSaveMessage(i)}catch(i){this.error=i.message}finally{this.pending=!1}}async inspectSave(){let t=this.config?.save_operation;if(!(this.pending||!t||!t.inspect_available||!["connected","http"].includes(this.connection))){this.pending=!0,this.invalidateResult(),this.error="";try{let e=await this.runCommand("native_inspect_save",{operation_id:t.operation_id});this.saveMessage=this.nativeSaveMessage(e)}catch(e){this.error=e.message}finally{this.pending=!1}}}async loadHistory(t=0){if(this.blocked||this.pending||this.dirty||!this.config?.prepared||!["connected","http"].includes(this.connection))return;let e=this.history;this.invalidateResult();let i=this.displayEpoch;this.pending=!0,this.error="";try{let n=await this.runCommand("native_history",t?{offset:t,source:e?.source,scope:e?.scope}:{});i===this.displayEpoch&&["connected","http"].includes(this.connection)&&(this.history=n?.native_result||null)}catch(n){this.error=n.message}finally{this.pending=!1}}async chooseHistory(t){if(this.blocked||this.pending||!["connected","http"].includes(this.connection)||!this.history?.commits.some(i=>i.commit===t))return;this.applyReview=null,this.applyConfirmOpen=!1,this.historyDiff=null,this.historySelected=new Set;let e=++this.displayEpoch;this.pending=!0,this.error="";try{let i=await this.runCommand("native_history_diff",{commit:t});e===this.displayEpoch&&["connected","http"].includes(this.connection)&&(this.historyDiff=i?.native_result||null)}catch(i){this.error=i.message}finally{this.pending=!1}}toggleHistory(t,e,i){if(this.blocked||this.pending||!["connected","http"].includes(this.connection)||!this.historyDiff?.paths.includes(t)){i&&(i.checked=this.historySelected.has(t));return}let n=new Set(this.historySelected);e?n.add(t):n.delete(t),this.historySelected=n,this.applyReview=null,this.applyConfirmOpen=!1}async reviewRestore(){if(this.blocked||this.pending||this.dirty||!this.historyDiff||!this.historySelected.size||!["connected","http"].includes(this.connection))return;let t=this.displayEpoch,e=this.historyDiff;this.applyReview=null,this.applyConfirmOpen=!1,this.applyAck=!1,this.applyParentsAck=!1,this.applyBackupAck=!1,this.pending=!0,this.error="";try{let i=await this.runCommand("native_review_restore",{commit:e.commit,selected:[...this.historySelected]});t===this.displayEpoch&&e===this.historyDiff&&["connected","http"].includes(this.connection)&&(this.applyReview=i?.native_result?.review_id?i.native_result:null)}catch(i){this.error=i.message}finally{this.pending=!1}}historyTemplate(t){return l`<vaadin-button data-testid="native-history" ?disabled=${t||this.dirty||!this.config?.prepared} @click=${()=>this.loadHistory()}>Git History</vaadin-button>
      ${this.history?l`<h3>Reachable Git history</h3><p>Prepared source: <code>${this.history.source}</code></p>
        ${this.history.commits.map(e=>l`<p><vaadin-button ?disabled=${t} @click=${()=>this.chooseHistory(e.commit)}>${e.subject} — ${e.date}</vaadin-button> <code>${e.commit}</code></p>`)}
        ${this.history.next_offset!==null?l`<vaadin-button ?disabled=${t} @click=${()=>this.loadHistory(this.history.next_offset)}>Next history page</vaadin-button>`:l`<p>End of reachable history.</p>`}`:p}
      ${this.historyDiff?l`<h3>Historical raw Git diff</h3><p>${this.historyDiff.semantics}: <code>${this.historyDiff.commit}</code></p><pre>${this.historyDiff.patch||"No selected-scope content changes in this commit."}</pre>
        <h4>Choose exact Restore files</h4><p>Restore replaces newer selected edits with this historical state. Files absent in the selected commit are deleted. Other files remain unchanged.</p>
        ${this.historyDiff.paths.map(e=>l`<p><vaadin-checkbox .label=${`Restore file: ${e}`} .checked=${this.historySelected.has(e)} ?disabled=${t} @change=${i=>this.toggleHistory(e,i.target.checked,i.target)}></vaadin-checkbox></p>`)}
        <vaadin-button data-testid="native-review-restore" ?disabled=${t||!this.historySelected.size} @click=${()=>this.reviewRestore()}>Restore Preview</vaadin-button>`:p}`}applyAttributesText(t){let e=i=>typeof i=="number"?i.toString(8).padStart(4,"0"):i;return JSON.stringify((t||[]).map(i=>({...i,current:i.current?{...i.current,mode:e(i.current.mode)}:null,changes:Object.fromEntries(Object.entries(i.changes||{}).map(([n,r])=>[n,n==="mode"?{before:e(r.before),after:e(r.after)}:r]))})),null,2)}setApplyAcknowledgement(t,e,i){if(["applyAck","applyParentsAck","applyBackupAck"].includes(t)){if(this.blocked||this.pending||!this.applyReview||!["connected","http"].includes(this.connection)||t==="applyBackupAck"&&!this.applyReview.backup_warning){i&&(i.checked=this[t]);return}this[t]=!!e,i&&(i.checked=this[t])}}async reviewApply(){if(this.fileChoiceBlocked()||this.dirty||!this.selectedFiles.size)return;let t=this.displayEpoch,e=this.result;this.pending=!0,this.applyReview=null,this.applyAck=!1,this.applyParentsAck=!1,this.applyBackupAck=!1,this.error="";try{let i=await this.runCommand("native_review_apply",{selected:[...this.selectedFiles]});t===this.displayEpoch&&e===this.result&&["connected","http"].includes(this.connection)&&(this.applyReview=i?.native_result?.review_id?i.native_result:null)}catch(i){this.error=i.message}finally{this.pending=!1}}async confirmApply(){if(this.blocked||this.pending||!this.applyReview||this.applyReview.file_metadata_required&&!this.applyAck||this.applyReview.parent_required&&!this.applyParentsAck||this.applyReview.backup_unavailable||this.applyReview.backup_warning&&!this.applyBackupAck||!["connected","http"].includes(this.connection))return;let t={review_id:this.applyReview.review_id,metadata_ack:this.applyAck,backup_ack:this.applyBackupAck,parents_ack:this.applyParentsAck};this.pending=!0,this.invalidateResult(),this.error="";try{let e=await this.runCommand("native_apply",t);this.applyMessage=e?.native_result?.message||e?.message||"Apply command recorded; inspect recovery."}catch(e){this.error=e.message}finally{this.pending=!1}}async resolveApply(t){let e=this.config?.apply_operation;if(!(this.pending||!e?.available||!["connected","http"].includes(this.connection))){this.pending=!0,this.invalidateResult(),this.error="";try{let i=await this.runCommand(t,{operation_id:e.operation_id});this.applyMessage=i?.native_result?.message||i?.message||"Recovery command recorded"}catch(i){this.error=i.message}finally{this.pending=!1}}}applyTemplate(t){let e=this.applyReview,i=this.config?.apply_operation,n=e?.write_policy==="restore";return l`${this.result?l`<vaadin-button data-testid="native-review-apply" ?disabled=${t||this.dirty||!this.selectedFiles.size} @click=${()=>this.reviewApply()}>Review Apply</vaadin-button>`:p}
      ${e?l`<h3>${n?"Review exact historical Restore":"Review Apply to Home Assistant"}</h3>${n?l`<p>Historical target <code>${e.target_commit}</code></p>`:p}<p>${e.message}</p><p>Source <code>${e.source}</code></p><pre>${e.patch||"Metadata only"}</pre>
        <pre>${this.applyAttributesText(e.attributes)}</pre><h4>Separate parent attribute group</h4><pre>${this.applyAttributesText(e.parent_changes)}</pre>
        <vaadin-checkbox label="Approve displayed parent attribute deltas and required new parent attributes" .checked=${this.applyParentsAck} ?disabled=${t} @change=${r=>this.setApplyAcknowledgement("applyParentsAck",r.target.checked,r.target)}></vaadin-checkbox>
        <vaadin-checkbox .label=${n?"Approve all exact historical file UID, GID and full modes":"Approve displayed file attribute deltas and required creation attributes"} .checked=${this.applyAck} ?disabled=${t} @change=${r=>this.setApplyAcknowledgement("applyAck",r.target.checked,r.target)}></vaadin-checkbox>
        <p>Backup admission: ${e.backup_status}</p>
        ${e.backup_warning?l`<vaadin-checkbox .label=${n?"Continue without a fresh backup for this exact Restore":"Continue without a fresh backup for this reviewed Apply"} .checked=${this.applyBackupAck} ?disabled=${t} @change=${r=>this.setApplyAcknowledgement("applyBackupAck",r.target.checked,r.target)}></vaadin-checkbox>`:p}
        <vaadin-button data-testid="native-confirm-apply" ?disabled=${t||e.file_metadata_required&&!this.applyAck||e.parent_required&&!this.applyParentsAck||e.backup_unavailable||e.backup_warning&&!this.applyBackupAck} @click=${()=>{!t&&this.applyReview&&(this.applyConfirmOpen=!0)}}>${n?"Confirm exact Restore":"Confirm Apply"}</vaadin-button>
        <vaadin-confirm-dialog .opened=${this.applyConfirmOpen} .header=${n?"Replace selected files exactly?":"Apply reviewed patch?"} .confirmText=${n?"Restore exact historical state":"Apply to Home Assistant"} cancel-button-visible @cancel=${()=>{this.applyConfirmOpen=!1,n&&this.chooseHistory(this.historyDiff?.commit)}} @confirm=${()=>this.confirmApply()}><p>${n?"Replace selected bytes, existence and required historical attributes. Newer selected edits are overwritten.":"Apply only this immutable patch and explicitly approved attributes."} A recovery point is captured first.</p></vaadin-confirm-dialog>`:p}
      ${i?l`<p>Native ${i.write_policy==="restore"?"exact Restore":"Apply"} ${i.phase}. Recovery is explicit; nothing repeats on reload.</p>
        <vaadin-button data-testid="native-inspect-apply" ?disabled=${this.pending||!i.available||!["connected","http"].includes(this.connection)} @click=${()=>this.resolveApply("native_inspect_apply")}>${i.write_policy==="restore"?"Inspect Restore":"Inspect Apply"}</vaadin-button>
        <vaadin-button data-testid="native-rollback-apply" ?disabled=${this.pending||!i.available||!["connected","http"].includes(this.connection)} @click=${()=>this.resolveApply("native_rollback_apply")}>Roll Back</vaadin-button>
        <vaadin-button data-testid="native-leave-apply" ?disabled=${this.pending||!i.available||!["connected","http"].includes(this.connection)} @click=${()=>this.resolveApply("native_leave_apply")}>Leave as Is</vaadin-button>`:p}
      ${this.applyMessage?l`<p role="status">${this.applyMessage}</p>`:p}`}saveTemplate(t){let e=this.saveReview;return l`${this.config?.save_operation?l`<p role="status">${this.config.save_operation.phase==="recovery_required"?"Native Save publication is fenced. Inspect checks evidence and never retries publication.":"Save is running. Other actions remain disabled."}</p><vaadin-button data-testid="native-inspect-save" ?disabled=${this.pending||!this.config.save_operation.inspect_available||!["connected","http"].includes(this.connection)} @click=${()=>this.inspectSave()}>Inspect Save publication</vaadin-button>`:p}
      ${this.saveMessage?l`<p role="status" data-testid="native-save-message">${this.saveMessage}</p>`:p}
      ${this.result?l`<vaadin-text-field label="Commit subject" .value=${this.saveSubject} ?disabled=${t} @value-changed=${i=>{this.saveSubject!==i.detail.value&&(this.saveSubject=i.detail.value,this.saveReview=null)}}></vaadin-text-field>
        <vaadin-button data-testid="native-review-save" ?disabled=${t||this.dirty} @click=${()=>this.reviewSave()}>Review Save</vaadin-button>`:p}
      ${e?l`<section data-testid="native-save-review"><h3>Review Save to Git</h3><p>Source <code>${e.source}</code>, branch <code>${e.branch}</code></p><p>Commit subject: ${e.subject}</p>
        <p>Only these selected files and the exact reviewed controls enter Git. Save never writes live Home Assistant files.</p>
        ${e.files.map(i=>l`<vaadin-details opened><vaadin-details-summary slot="summary">${i.path}</vaadin-details-summary><p>${this.metadataText(i.metadata)}</p><pre>${i.patch||"No content patch; file attributes are reviewed above."}</pre></vaadin-details>`)}
        <h4>Shared parent metadata changes</h4><p>These directory attributes are shared history observations, separate from file choices.</p>
        ${e.parent_changes.map(i=>l`<p><code>${i.path}</code>: ${this.metadataText(i)}</p>`)}
        ${e.parent_changes.length||e.parent_required?l`<vaadin-checkbox label="Include these shared parent attributes" .checked=${this.parentsAck} ?disabled=${t} @change=${i=>this.setSaveAcknowledgement("parents",i.target.checked,i.target)}></vaadin-checkbox><p>${e.parent_required?"Required: selected files need new parent records.":"Optional: leaving unchecked preserves historical parent attributes."}</p>`:l`<p>No parent attribute changes.</p>`}
        ${e.scope_changed?l`<h4>Atomic folder configuration and index-only exclusions</h4><p>These removals leave live files untouched.</p>${e.exclusions.map(i=>l`<p>Remove from Git index: <code>${i}</code></p>`)}
          <vaadin-checkbox label="Approve this complete folder/control and exclusion group" .checked=${this.scopeAck} ?disabled=${t} @change=${i=>this.setSaveAcknowledgement("scope",i.target.checked,i.target)}></vaadin-checkbox>
          <vaadin-details><vaadin-details-summary slot="summary">Exact folder control before / after</vaadin-details-summary><pre>${e.previous_scope_document||"No previous control document."}</pre><pre>${e.scope_document}</pre></vaadin-details>`:p}
        ${e.ambiguous_preserved.length?l`<p>Unproven old ownership: these repository entries are preserved.</p>${e.ambiguous_preserved.map(i=>l`<p><code>${i}</code></p>`)}`:p}
        <vaadin-details><vaadin-details-summary slot="summary">Exact permissions control before / after</vaadin-details-summary><pre>${e.previous_permissions||"No historical numeric metadata."}</pre><pre>${this.parentsAck?e.permissions_with_parents:e.permissions_preserved||"Parent acknowledgement required before this manifest can be saved."}</pre></vaadin-details>
        <vaadin-button data-testid="native-confirm-save" ?disabled=${t||e.parent_required&&!this.parentsAck||e.scope_changed&&!this.scopeAck} @click=${()=>{this.saveConfirmOpen=!0}}>Confirm Save to Git</vaadin-button>
      </section>`:p}
      <vaadin-confirm-dialog .opened=${this.saveConfirmOpen&&!t} header="Publish reviewed Save?" confirm-text="Save to Git" cancel-button-visible @confirm=${()=>this.confirmSave()} @cancel=${()=>{this.saveConfirmOpen=!1}}><p>Publish only the selected files and exact reviewed control groups to ${e?.branch||""}?</p><p>${e?.subject||""}</p><p>Live Home Assistant files remain unchanged.</p></vaadin-confirm-dialog>`}folderRows(t="root"){let e=this.blocked||this.pending;return(this.folders[t]||[]).map(i=>l`<div class="folder" data-path=${i.path}>
      <vaadin-button theme="tertiary small" ?disabled=${e||!i.selectable} @click=${async()=>{let n=!this.expanded[i.path];this.expanded={...this.expanded,[i.path]:n},n&&!this.folders[i.path]&&await this.loadFolders(i.path)}} aria-label=${`Expand ${i.path}`}>${this.expanded[i.path]?"\u25BE":"\u25B8"} ${i.path}</vaadin-button>
      <vaadin-checkbox .label=${`Select recursively: ${i.path}`} .checked=${this.folderState(i.path).checked} .indeterminate=${this.folderState(i.path).indeterminate} ?disabled=${e||!i.selectable}
        @change=${n=>{let r=this.folderState(i.path).indeterminate?!0:n.target.checked;n.target.checked=r,n.target.indeterminate=!1,this.toggleFolder(i.path,r)}}></vaadin-checkbox>
      ${i.reason?l`<span>${i.reason}</span>`:p}
      ${this.expanded[i.path]?l`<div class="children">${this.folderRows(i.path)}</div>`:p}
    </div>`)}render(){let t=this.blocked||this.pending;return l`<h2>Native Git Preview</h2><p>Choose actual folders, confirm the configuration, then compare Git source → current live bytes. Review Save can publish your explicitly confirmed choices. Review Apply uses the selected live-to-Git patch. Stop-dependent paths remain unqualified.</p>
      <p class="muted">Refresh Git Source explicitly fetches and prepares the ordinary index. Preview reads prepared state only.</p>
      <div class="actions"><vaadin-button data-testid="native-prepare" ?disabled=${t} @click=${()=>this.act("native_prepare")}>Refresh Git Source</vaadin-button></div>
      <p>Source: <code>${this.config?.source||"Refresh Git Source required"}</code></p>
      <div data-testid="native-folders">${this.folderRows()}</div>
      <p>Include: <code>${this.draft.include.join(", ")||"(none)"}</code><br>Exclude: <code>${this.draft.exclude.join(", ")||"(none)"}</code></p>
      <div class="actions"><vaadin-button data-testid="native-confirm" ?disabled=${t} @click=${()=>{this.confirmOpen=!0}}>Confirm Selection</vaadin-button>
      <vaadin-button data-testid="native-preview" ?disabled=${t||this.dirty||!this.config?.confirmed||!this.config?.prepared} @click=${()=>this.act("native_preview")}>Git Preview</vaadin-button></div>
      <p role="status">${this.pending?"Native operation running\u2026":this.dirty?"Draft changed. Confirm Selection before Preview.":this.config?.confirmed?"Folder configuration confirmed.":"Select folders and confirm before Preview."}</p>
      ${this.error||this.config?.error?l`<p role="alert" class="error">${this.error||this.config.error}</p>`:p}
      ${this.result?l`<section data-testid="native-result"><h3>Git source → current live bytes</h3><p><code>${this.result.source}</code></p><p>${this.result.normalization}</p>
        <p>Git directory: <code>${this.result.mapping.git_dir}</code><br>Live root: <code>${this.result.mapping.worktree}</code></p>
        <h4>Ignore policy</h4>${this.result.policies.length?this.result.policies.map(e=>l`<p><code>${e.path}</code>: ${e.status} (${e.source})</p>`):l`<p>No source .gitignore entries.</p>`}
        ${[...this.result.blocked,...this.result.issues].map(e=>l`<p><code>${e.path}</code>: ${e.reason}${e.policy?` (${e.policy}:${e.line} ${e.pattern})`:""}</p>`)}
        <h4>Files</h4><p role="status" data-testid="native-selected-count">Selected files: ${this.selectedFiles.size} / ${this.result.patches.length}</p>
        <p class="muted">File choices stay on this page until Review Save; only a separate explicit confirmation authorizes publication. All file and parent evidence remains visible. Raw Git patch records exact line and end-of-file details; Git normalization applies.</p>
        ${this.fileRows()}
      </section>`:p}
      ${this.historyTemplate(t)}${this.saveTemplate(t)}${this.applyTemplate(t)}
      <vaadin-confirm-dialog .opened=${this.confirmOpen&&!t} header="Confirm folder configuration" confirm-text="Confirm Selection" cancel-button-visible @confirm=${()=>this.act("native_confirm_selection")} @cancel=${()=>{this.confirmOpen=!1}}><p>Include recursively: ${this.draft.include.join(", ")||"(none)"}</p><p>Exclude recursively: ${this.draft.exclude.join(", ")||"(none)"}</p><p>This stores folder configuration only.</p></vaadin-confirm-dialog>`}};customElements.define("ha-ops-native-preview",Li);var Bi=class extends g{static properties={connection:{type:String},revision:{type:Number},state:{type:Object},view:{type:Object},confirmOpen:{type:Boolean},confirmMessage:{type:String},clientVersion:{type:String},backendVersion:{type:String},versionMismatchOpen:{type:Boolean},acceptedCommandId:{type:String},uncertainCommandId:{type:String},clientError:{type:String},managedTargetsOpen:{type:Boolean}};static styles=f`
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
  `;constructor(){super(),this.connection="connecting",this.revision=0,this.state={},this.view={},this.confirmOpen=!1,this.confirmMessage="",this.clientVersion=J(window.__HA_OPS_BOOT_VERSION__)?String(window.__HA_OPS_BOOT_VERSION__):null,this.backendVersion=this.clientVersion,this.acknowledgedBackendVersion=null,this.versionMismatchOpen=!1,this.socket=null,this.pending=new Map,this.nextRequestId=1,this.reconnectTimer=null,this.httpPollTimer=null,this.reconnectStableTimer=null,this.reconnectDelayMs=1200,this.replayPending=!0,this.queuedFrames=[],this.internalDiffs=new Map,this.conflictDiffs=new Map,this.shouldReconnect=!1,this.acceptedCommandId=null,this.uncertainCommandId=null,this.commandIntent=null,this.clientError="",this.managedTargetsOpen=!1,this.previewSubmittedCommandId=null}connectedCallback(){super.connectedCallback(),this.shouldReconnect=!0,this.connect(),window.__HA_OPS_ENABLE_TEST_HOOKS__===!0&&(window.__haOpsTestCloseWs=()=>this.socket?.close())}disconnectedCallback(){this.reconnectTimer&&clearTimeout(this.reconnectTimer),this.httpPollTimer&&clearTimeout(this.httpPollTimer),this.reconnectStableTimer&&clearTimeout(this.reconnectStableTimer),this.shouldReconnect=!1,this.forgetCommandIntent(),this.socket&&this.socket.close(),super.disconnectedCallback()}createRenderRoot(){return this}updated(){this.resizeObserver||this.observeLayout()}actionButton(t,e,{disabled:i=!1,confirm:n="",payload:r={},theme:a="secondary"}={}){return l`<vaadin-button theme=${a} ?disabled=${i}
      @click=${()=>this.issue(t,r,n)}>${e}</vaadin-button>`}issue(t,e={},i=""){if(i){this.confirmCommand={command:t,payload:e},this.confirmMessage=i,this.confirmOpen=!0;return}let n=new URL(t.replaceAll("_","-"),Ie()).href;this.dispatchCommand(t,n,e).catch(r=>this.handleCommandError(r))}mutationBlocked(){return!!(this.commandIntent||this.acceptedCommandId||this.uncertainCommandId)||this.replayPending||!["connected","http"].includes(this.connection)||this.isRunning()||!!this.state.active_operation||!!(this.state.deleted_devices_recovery_phase&&this.state.deleted_devices_recovery_phase!=="none")||!!this.state.docker_build_cache_prune_fence}gitAccessBlocked(){return this.mutationBlocked()||!!this.state.deleted_devices_pending_confirmation||!!this.state.save_push_retry_pending||this.versionMismatchOpen}renderGitAccess(){let t=this.view.git_access||{},e=t.mode||"none",i=e==="manual"?"notice.git_auth_manual":e==="generated"?"notice.git_auth_generated":"notice.git_auth_no_key",n=t.uses_ssh?e==="none"?"notice.git_auth_ssh_hint":"":"notice.git_auth_non_ssh";return l`<section class="card wide" data-testid="git-access-section">
      <h2>${h("heading.git_access")}</h2>
      <p>${h(i)}</p>
      ${n?l`<p>${h(n)}</p>`:p}
      <div class="actions"><div class="action-row">${this.actionButton("generate_key",h(e==="generated"?"action.regenerate_deploy_key":"action.generate_deploy_key"),{disabled:this.gitAccessBlocked()})}</div></div>
      ${e==="generated"?l`<p>${h("notice.git_auth_generated_hint")}</p>
        <pre>${t.public_key||""}</pre>`:p}
    </section>`}renderInternalIdsPreview(t){if(this.acceptedCommandId||this.uncertainCommandId||this.state.active_operation||this.isRunning())return p;let e=this.state.last_internal_ids_rows||[];return!this.state.last_internal_ids_generated_at&&!e.length?p:l`<section class="card wide" data-testid="internal-ids-preview-section">
      <h2>${h("heading.actions_ids")}</h2>
      <p>${h("label.generated_at")} ${this.view.display_times?.last_internal_ids_generated_at||this.state.last_internal_ids_generated_at||""}</p>
      <p>${(this.state.last_internal_ids_unresolved||[]).length} ${h("label.unresolved")}</p>
      ${(this.state.last_internal_ids_unresolved||[]).map(i=>l`
        <vaadin-details>
          <vaadin-details-summary slot="summary">${i.alias||i.path||h("label.unresolved")}</vaadin-details-summary>
          <p>${i.path||""}: ${i.reason||""}</p>
        </vaadin-details>`)}
      ${e.map(i=>l`<vaadin-details @opened-changed=${n=>{n.detail.value&&this.loadInternalIdDiff(i).catch(r=>this.handleCommandError(r))}}>
        <vaadin-details-summary slot="summary">
          <vaadin-checkbox aria-label=${`${h("label.migrate")} ${i.path||""}`}
            .checked=${!!i.selected}
            ?disabled=${t||!i.changes||!this.internalDiffs?.has(i.path)}
            @change=${n=>{let r=gt(n,i.selected);this.issue("select_internal_ids",{preview_id:this.state.last_internal_ids_preview_id,path:i.path,diff_sha256:i.diff_sha256,selected:r})}}></vaadin-checkbox>
          <code>${i.path||""}</code>
        </vaadin-details-summary>
        <p>${i.changes||0} ${h("label.candidates")}</p>
        <p>${i.unresolved||0} ${h("label.unresolved")}</p>
        ${this.internalDiffs?.has(i.path)?l`<pre>${this.internalDiffs.get(i.path)}</pre>`:l`<p>${h("notice.load_exact_diff")}</p>`}
      </vaadin-details>`)}
      ${this.actionButton("internal_ids_migrate",h("action.migrate_and_save"),{disabled:t||!e.some(i=>i.selected)||e.some(i=>i.selected&&!this.internalDiffs?.has(i.path)),payload:{preview_id:this.state.last_internal_ids_preview_id,selected:e.filter(i=>i.selected).map(i=>({path:i.path,diff_sha256:i.diff_sha256}))},confirm:h("confirm.internal_ids_migrate"),theme:"primary"})}
    </section>`}async loadInternalIdDiff(t){if(this.internalDiffs?.has(t.path)||!this.state.last_internal_ids_preview_id||this.mutationBlocked())return;let e=this.state.last_internal_ids_preview_id,i=await fetch(`internal-ids-diff-get?preview_id=${encodeURIComponent(e)}&path=${encodeURIComponent(t.path)}`),n=await i.json();if(!i.ok||!n.ok||n.diff_sha256!==t.diff_sha256||e!==this.state.last_internal_ids_preview_id)throw new Error(n.message||"Internal IDs preview changed. Run Check actions IDs again.");this.internalDiffs.set(t.path,n.diff),this.requestUpdate()}toggleAddon(t,e){let i=new Set(this.view.selected_addons||[]);e?i.add(t):i.delete(t),this.issue("addons",{addon:[...i]})}reconcileSelections(){let t=this.state.last_internal_ids_preview_id||"";t!==this.internalSelectionKey&&(this.internalSelectionKey=t,this.internalDiffs=new Map);let e=`${this.state.operation_generation||0}:${JSON.stringify(this.state.conflicts||[])}`;e!==this.conflictSelectionKey&&(this.conflictSelectionKey=e,this.conflictDiffs=new Map)}async loadConflictDiff(t){if(this.conflictDiffs.has(t)||this.mutationBlocked())return;let e=Number(this.state.operation_generation||0),i=this.conflictSelectionKey,n=this.state,r=this.conflictDiffs,a=await fetch(`conflict-diff-get?generation=${e}&path=${encodeURIComponent(t)}`),o=await a.json();if(!(Number(this.state.operation_generation||0)!==e||this.conflictSelectionKey!==i||this.state!==n||this.conflictDiffs!==r||!this.state.conflicts?.includes(t)||this.mutationBlocked())){if(!a.ok||!o.ok||o.generation!==e)throw new Error(o.message||h("error.git_conflict_path_not_pending"));this.conflictDiffs.set(t,o.diff),this.requestUpdate()}}render(){if(!Object.keys(this.view||{}).length)return l`<main><section class="card wide" role="status"><h1>HA Ops</h1><p>Loading…</p></section></main>`;let t=this.mutationBlocked(),e=!!this.state.deleted_devices_pending_confirmation,i=!!this.state.save_push_retry_pending,n=t||e||i,r=e?"pending decision":this.state.last_status||"idle",a=this.connection==="unknown"?"unknown":r==="success"?c.statusDone||"done":r;return l`
      <main>
        <ha-ops-native-preview .backendVersion=${this.backendVersion} .config=${this.view.native} .blocked=${n} .connection=${this.connection} .runCommand=${async(o,d)=>{let u=await this.dispatchCommand(o,new URL(o.replaceAll("_","-"),Ie()).href,d);return u?.view&&this.applyBaseline(u),u}}></ha-ops-native-preview>
        <div class="top-grid">
          <section class="card control-card">
            <div class="title-row"><h1>${h("title.site")}</h1><div class="header-badges">
              <ha-ops-status-badge .severity=${r} .label=${a} data-status-code=${r} data-connection-state=${this.connection} data-testid="status-badge"></ha-ops-status-badge>
              <ha-ops-status-badge severity="version" .label=${this.backendVersion||""} data-testid="version-badge"></ha-ops-status-badge>
            </div></div>
            <p>${h("site.description")}</p>
            <dl>
              <dt>${h("field.branch")}</dt><dd><code>${this.view.branch||""}</code></dd>
              <dt>${h("field.manifest")}</dt><dd><code>${this.view.manifest||""}</code></dd>
              <dt>${h("field.auth_mode")}</dt><dd>${this.view.auth_mode||""}</dd>
              <dt>${h("field.last_run")}</dt><dd>${this.view.display_times?.last_run_at||this.state.last_run_at||""}</dd>
            </dl>
            <p id="client-status" class="client-status" role="status">${this.clientError}</p>
            ${this.state.post_apply_save_recommended?l`<div class="post-apply-alert" role="status">
              <strong>${h("notice.post_apply_save_title")}</strong>
              <span>${h("notice.post_apply_save")}</span>
            </div>`:p}
            <div class="actions">
              <section class="action-section"><h2>${h("heading.ha_to_git")}</h2><div class="action-row">
                ${this.actionButton("save_preview",this.state.post_apply_save_recommended?h("action.review_post_apply_save"):h("action.preview_save"),{disabled:n,theme:this.state.post_apply_save_recommended?"warning":"secondary"})}
              </div>
              ${this.state.post_apply_save_recommended?l`<p class="muted">${h("notice.post_apply_save_button")}</p>`:p}
              <vaadin-checkbox .label=${h("label.include_redundant_data")} .checked=${!!this.state.include_redundant_data} ?disabled=${n}
                @change=${o=>{let d=gt(o,this.state.include_redundant_data);this.issue("include_redundant_data",d?{include_redundant_data:"on"}:{})}}>
              </vaadin-checkbox></section>
              <section class="action-section"><h2>${h("heading.git_to_ha")}</h2><div class="action-row">
                ${this.state.preview_backup_refusal?l`
                  ${this.previewSubmittedCommandId===this.state.preview_backup_refusal.operation_id?this.actionButton("preview","Continue Preview Without a Fresh Backup",{disabled:n,theme:"secondary",payload:{preview_backup_mode:"continue",preview_backup_refusal_id:this.state.preview_backup_refusal.operation_id}}):p}
                  ${this.actionButton("preview","Retry Preview Git to HA",{disabled:n,theme:"primary",payload:{preview_backup_mode:"retry",preview_backup_refusal_id:this.state.preview_backup_refusal.operation_id}})}
                `:this.actionButton("preview",h("action.preview_apply"),{disabled:n})}
              </div>
              ${this.state.preview_backup_refusal?l`<div data-testid="preview-backup-warning" role="status">
                <ha-ops-status-badge class="backup-warning-badge" severity="warning" label="WARNING"></ha-ops-status-badge>
                <p>No fresh system backup found within ${this.state.preview_backup_refusal.max_age_hours} hour(s).</p>
                <p>Preview has not been built. You can continue to review changes; Apply will check the backup again.</p>
              </div>`:p}</section>
              <section class="action-section"><h2>${h("heading.reset_git_state")}</h2><div class="action-row">
                ${this.actionButton("reset_git_state",h("action.reset_git_state"),{disabled:n,confirm:h("confirm.reset_git_state")})}
              </div></section>
              <section class="action-section"><h2>${h("heading.disk_usage")}</h2><div class="action-row">
                ${this.actionButton("disk_usage",h("action.check_disk_usage"),{disabled:n})}
                ${this.actionButton("docker_build_cache_prune",h("action.clear_docker_build_cache"),{disabled:n||!this.view.docker_build_cache?.available,confirm:h("confirm.docker_build_cache_prune")})}
              </div></section>
              ${this.view.docker_build_cache?.available?i?l`<p class="muted" role="status">${h("docker_prune.disabled.save_retry")}</p>`:this.state.docker_build_cache_prune_fence?l`<p class="muted" role="status">${h("docker_prune.disabled.fence")}</p>`:p:l`<p class="muted" role="status">${this.view.docker_build_cache?.reason||""} ${this.view.docker_build_cache?.remedy||""}</p>`}
              <section class="action-section"><h2>${h("heading.deleted_devices")}</h2><div class="action-row">
                ${this.actionButton("deleted_devices_preview",h("action.check_deleted_devices"),{disabled:n})}
              </div></section>
              <section class="action-section"><h2>${h("heading.retained_devices")}</h2><div class="action-row">
                ${this.actionButton("retained_devices_preview",h("action.check_retained_devices"),{disabled:n})}
              </div></section>
              <section class="action-section"><h2>${h("heading.actions_ids")}</h2>
                <p class="muted">${h("notice.internal_ids_flow")}</p><div class="action-row">
                ${this.actionButton("internal_ids_preview",h("action.check_actions_ids"),{disabled:n})}
              </div></section>
            </div>
          </section>
          <section class="card details-card"><div class="details-header"><h2>${h("heading.log")}</h2></div>
            <ha-ops-log .lines=${[...this.state.last_details||[],...this.state.last_message&&this.state.last_details?.at(-1)!==this.state.last_message?[this.state.last_message]:[]]} .status=${this.state.last_status||"idle"}></ha-ops-log>
          </section>
        </div>
        ${this.state.active_operation?.phase==="recovery_required"?l`
          <section class="card wide" role="alert" data-testid="operation-recovery">
            <h2>${h("heading.manual_recovery")}</h2>
            <p>${h("notice.operation_uncertain").replace("{command}",this.state.active_operation.command||"Operation")}</p>
            <p>${this.state.active_operation.evidence?.guidance||this.state.active_operation.message||h("notice.inspect_affected_state")}</p>
            ${this.state.active_operation.evidence?.kind?l`<p>${h("recovery.observed_kind",{kind:this.state.active_operation.evidence.kind.replaceAll("_"," ")})}</p>`:p}
            ${Number.isInteger(this.state.active_operation.evidence?.observed_path_count)?l`
              <p>${h("recovery.observed_paths",{count:this.state.active_operation.evidence.observed_path_count})}</p>`:p}
            ${typeof this.state.active_operation.evidence?.refs_match_pre=="boolean"?l`
              <p>${h("recovery.pre_refs_match",{value:h(this.state.active_operation.evidence.refs_match_pre?"text.yes":"text.no")})}</p>`:p}
            ${this.state.active_operation.evidence?.optional_snapshot_recorded?l`
              <p>${h("recovery.snapshot_available",{value:h(this.state.active_operation.evidence.optional_snapshot_available?"text.yes":"text.no")})}</p>`:p}
            ${this.state.active_operation.evidence?.affected_targets?.length?l`
              <p>${h("label.affected_targets").replace("{targets}",this.state.active_operation.evidence.affected_targets.join(", "))}</p>`:p}
            ${this.state.active_operation.ack_available?this.actionButton("acknowledge_recovery",h("action.acknowledge_recovery"),{payload:{operation_id:this.state.active_operation.command_id,evidence_token:this.state.active_operation.evidence_token},confirm:h("confirm.acknowledge_recovery")}):p}
            ${this.state.active_operation.retry_available?this.actionButton("retry_interrupted_save",h("action.retry_interrupted_save"),{payload:{operation_id:this.state.active_operation.command_id,evidence_token:this.state.active_operation.evidence_token},confirm:h("confirm.retry_interrupted_save")}):p}
          </section>`:p}
        ${this.state.conflicts?.length&&!this.state.active_operation?l`
          <section class="card wide" data-testid="git-conflicts" role="group" aria-label=${h("heading.git_conflicts")}>
            <h2>${h("heading.git_conflicts")}</h2>
            <p>${this.state.conflict_type==="save_unknown_base"?h("notice.conflict_resolution",{ha_choice:h("action.use_ha_version"),git_choice:h("action.use_git_version")}):h("message.resolve_git_conflicts")}</p>
            ${(this.state.conflicts||[]).map(o=>l`
              <vaadin-details @opened-changed=${d=>{d.detail.value&&this.loadConflictDiff(o).catch(u=>this.handleCommandError(u))}}>
                <vaadin-details-summary slot="summary"><code>${o}</code></vaadin-details-summary>
                ${this.conflictDiffs.has(o)?l`<pre aria-label=${h("title.conflict_diff")}>${this.conflictDiffs.get(o)}</pre>`:l`<p>${h("message.loading_diff")}</p>`}
                <div class="action-row">
                  ${this.actionButton("resolve_conflict",h("action.use_git_version"),{disabled:n||!this.conflictDiffs.has(o),payload:{path:o,choice:"git"}})}
                  ${this.actionButton("resolve_conflict",h("action.use_ha_version"),{disabled:n||!this.conflictDiffs.has(o),payload:{path:o,choice:"ha"}})}
                </div>
              </vaadin-details>`)}
            ${this.state.conflict_type==="save_unknown_base"?this.actionButton("approve_save_conflicts",h("action.use_ha_for_all_conflicts"),{disabled:n||this.state.conflicts.some(o=>!this.conflictDiffs.has(o)),confirm:h("action.use_ha_for_all_conflicts")}):p}
          </section>`:p}
        ${this.view.docker_prune_recovery&&this.view.docker_prune_recovery.kind!=="idle"?l`
          <section class="card wide" role="alert" data-testid="docker-prune-recovery">
            <h2>${h("heading.disk_usage")}</h2>
            <p>${this.view.docker_prune_recovery?.kind==="corrupt"?h("message.docker_prune_ambiguity_corrupt"):this.view.docker_prune_recovery?.phase==="accepted"?h("message.docker_prune_phase_accepted"):this.view.docker_prune_recovery?.phase==="dispatching"?h("message.docker_prune_phase_dispatching"):h("message.docker_prune_ambiguity_valid")}</p>
            ${this.view.docker_prune_recovery?.phase==="resolution_required"?this.actionButton("docker_build_cache_prune_resolve",h("action.acknowledge_docker_prune"),{disabled:!!(this.acceptedCommandId||this.uncertainCommandId||this.replayPending)||!["connected","http"].includes(this.connection),payload:this.view.docker_prune_recovery.kind==="corrupt"?{mode:"corrupt",recovery_token:this.view.docker_prune_recovery.recovery_token}:{mode:"operation",operation_id:this.view.docker_prune_recovery.operation_id}}):p}
          </section>`:p}
        <div id="reactive-previews" data-testid="reactive-previews">${this.previewTemplate()}</div>
        ${this.renderInternalIdsPreview(n)}
        ${this.renderGitAccess()}
        <section class="card wide" data-testid="managed-targets-section"><h2>${h("heading.managed_targets")}</h2>
          <p>${h("notice.managed_targets")}</p>
          <vaadin-details .opened=${this.managedTargetsOpen}
            @opened-changed=${o=>{this.managedTargetsOpen=o.detail.value}}>
            <vaadin-details-summary slot="summary">${h("label.show_managed_targets")}</vaadin-details-summary>
            <div class="table-scroll"><table class="managed-targets-table"><thead><tr><th>${h("label.managed")}</th><th>${h("label.target")}</th><th>${h("label.type")}</th><th>${h("label.source")}</th></tr></thead><tbody>
            ${(this.view.targets||[]).map(o=>l`<tr><td></td><td><code>${o.id||""}</code></td><td>${o.type||""}</td><td>${o.source||""}</td></tr>`)}
            ${(this.view.addons||[]).map(o=>l`<tr><td><vaadin-checkbox aria-label=${`${h("label.managed")} ${o.name}`}
              .checked=${(this.view.selected_addons||[]).includes(o.slug)} ?disabled=${n}
              @change=${d=>{let u=gt(d,(this.view.selected_addons||[]).includes(o.slug));this.toggleAddon(o.slug,u)}}></vaadin-checkbox></td><td>${o.name}</td><td>${h("label.addon")}</td><td>${o.slug}</td></tr>`)}
            </tbody></table></div>
          </vaadin-details>
        </section>
        <section class="card wide"><h2>${h("heading.release_snapshots")}</h2>
          <p>${h("notice.release_snapshots")}</p>
          ${(this.view.releases||[]).map(o=>l`<div class="action-row">
            <code>${o.name}</code><span>${o.created_at||""}</span>
            ${this.actionButton("rollback",h("action.rollback"),{disabled:n,payload:{release:o.name},confirm:h("confirm.rollback")})}
          </div>`)}
        </section>
      </main>
      <vaadin-confirm-dialog
        .opened=${this.confirmOpen}
        .message=${this.confirmMessage}
        .confirmText=${c.confirm}
        cancel-button-visible
        @confirm=${this.confirmMutation}
        @cancel=${()=>{this.confirmOpen=!1,this.confirmCommand=null}}
      ></vaadin-confirm-dialog>
      <vaadin-confirm-dialog
        class="version-mismatch"
        .opened=${this.versionMismatchOpen}
        .header=${c.versionMismatchTitle||"New HA Ops Version Available"}
        .message=${this.versionMismatchMessage()}
        .confirmText=${c.reloadHaOps||"Reload HA Ops"}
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
          ${c.acknowledgeRisksContinue||"Acknowledge Risks & Continue"}
        </vaadin-button>
      </vaadin-confirm-dialog>
    `}observeLayout(){let t=this.querySelector(".control-card"),e=this.querySelector(".details-card");if(!t||!e)return;let i=()=>{Math.abs(t.getBoundingClientRect().top-e.getBoundingClientRect().top)<2?e.style.setProperty("--details-card-height",`${t.getBoundingClientRect().height}px`):e.style.removeProperty("--details-card-height")};this.resizeObserver=new ResizeObserver(i),this.resizeObserver.observe(t),window.addEventListener("resize",i),i()}onCommand=t=>{t.stopPropagation();let{command:e,payload:i}=t.detail||{};this.dispatchCommand(e,new URL(e.replaceAll("_","-"),Ie()).href,i||{}).catch(n=>this.handleCommandError(n))};confirmMutation=()=>{let t=this.confirmCommand;this.confirmOpen=!1,this.confirmCommand=null,t&&this.issue(t.command,t.payload)};async dispatchCommand(t,e,i={}){if(this.commandIntent||["apply","save"].includes(t)&&this.mutationBlocked()||t==="generate_key"&&this.gitAccessBlocked())return;let n={command_id:ka(),command:t,generation:Number(this.state.operation_generation||0),payload:structuredClone(i)};t==="preview"&&(this.previewSubmittedCommandId=n.command_id);let r={id:n.command_id,command:t,sent:!1,recordSeen:!1};this.commandIntent=r,this.requestUpdate();let a=!1;try{let o=this.socket;if(Dn.has(t)&&o&&o.readyState===window.WebSocket.OPEN&&!this.replayPending){let v=String(this.nextRequestId++),_=new Promise((M,L)=>this.pending.set(v,{resolve:M,reject:L,sent:!1,commandId:n.command_id})),C=this.pending.get(v);o.send(JSON.stringify({id:v,...n})),r.sent=!0,C.sent=!0;let k=await _;if(!k.ok)throw a=!0,new Error(k.message||"Command rejected");return this.commandIntent===r&&(this.acceptedCommandId=n.command_id),this.reconcileAcceptedCommand(),this.requestUpdate(),ma.has(t)&&await this.pollCommandState(n.command_id),["preview","save_preview"].includes(t)&&await this.pollCommandState(n.command_id,12e4,1e3),k}if(Dn.has(t)&&o&&o.readyState!==window.WebSocket?.CLOSED)throw new Error("Connection state is unknown; the command was not retried.");r.sent=!0;let d=await fetch(e,{method:"POST",headers:{Accept:"application/json","Content-Type":"application/json","X-Requested-With":"fetch"},body:JSON.stringify(n)}),u=await d.json();if(!d.ok||!u.ok)throw a=!0,new Error(u.message||"Command rejected");return this.commandIntent===r&&(this.acceptedCommandId=n.command_id),this.reconcileAcceptedCommand(),this.requestUpdate(),await this.pollHttpCommand(n.command_id),u}catch(o){let d=this.commandIntent===r;throw!r.sent||a?(d&&(this.commandIntent=null),this.acceptedCommandId===r.id&&(this.acceptedCommandId=null),this.uncertainCommandId===r.id&&(this.uncertainCommandId=null),this.reconcileAcceptedCommand(),this.requestUpdate()):d&&(this.uncertainCommandId=r.id,this.reconcileAcceptedCommand(),this.requestUpdate()),o}}async pollHttpCommand(t){await this.pollCommandState(t),(!this.socket||this.socket.readyState!==window.WebSocket.OPEN)&&this.setConnection("http")}async pollCommandState(t,e=1e4,i=100){let n=Date.now()+e;for(;Date.now()<n;){let r=await fetch("api/v1/state");if(!r.ok)throw new Error("Could not refresh HA Ops state.");this.applyBaseline(await r.json());let a=this.state.command_records?.[t]?.status;if(a==="terminal")return;if(a==="failed_unknown")throw new Error("Command outcome is unknown.");await new Promise(o=>setTimeout(o,i))}throw new Error("Command did not finish before the HTTP fallback timeout.")}connect(){if(this.reconnectTimer&&clearTimeout(this.reconnectTimer),this.reconnectTimer=null,this.setConnection("connecting"),this.replayPending=!0,typeof window.WebSocket!="function"){this.socket=null,this.loadHttpBaseline();return}let t=new WebSocket(Ca());this.socket=t,t.addEventListener("open",()=>{this.setConnection("replaying"),t.send(JSON.stringify({id:String(this.nextRequestId++),command:"replay"}))}),t.addEventListener("message",e=>this.receive(JSON.parse(e.data))),t.addEventListener("close",()=>{if(!this.shouldReconnect)return;this.setConnection("reconnecting"),this.reconnectStableTimer&&clearTimeout(this.reconnectStableTimer);for(let i of this.pending.values())i.sent&&(this.uncertainCommandId=i.commandId),i.reject(new Error(i.sent?"Command outcome is unknown after disconnect.":"WebSocket unavailable."));this.pending.clear();let e=this.reconnectDelayMs;this.reconnectDelayMs=Math.min(this.reconnectDelayMs*2,3e4),this.reconnectTimer=setTimeout(()=>this.connect(),e)})}async loadHttpBaseline(){try{let e=await(await fetch("api/v1/state")).json();if(!this.applyBaseline(e))return;this.replayPending=!1,this.setConnection("http"),this.scheduleHttpPoll()}catch(t){this.setConnection("unknown"),this.markUnknown(t)}}scheduleHttpPoll(){this.httpPollTimer&&clearTimeout(this.httpPollTimer),!(!this.shouldReconnect||this.connection!=="http")&&(this.httpPollTimer=setTimeout(async()=>{this.httpPollTimer=null;try{let t=await fetch("api/v1/state",{cache:"no-store"});if(!t.ok)throw new Error("Could not refresh HA Ops state.");this.applyBaseline(await t.json()),this.connection!=="unknown"&&this.scheduleHttpPoll()}catch(t){this.markUnknown(t)}},2e3))}receive(t){if(t.type==="ready"||t.type==="replay"){if(!this.applyBaseline(t))return;this.replayPending=!1,this.setConnection("connected"),this.reconnectStableTimer&&clearTimeout(this.reconnectStableTimer),this.reconnectStableTimer=setTimeout(()=>{this.reconnectDelayMs=1200,this.reconnectStableTimer=null},1e4);for(let e of this.queuedFrames.splice(0))this.receive(e);return}if(this.replayPending&&["state_patch","log_line","command_status"].includes(t.type)){this.queuedFrames.push(t);return}if(t.type==="state_patch"&&this.applyPatch(t),t.type==="state"&&this.applyBaseline(t),t.type==="result"&&t.id&&this.pending.has(t.id)){let e=this.pending.get(t.id);this.pending.delete(t.id),e.resolve(t)}}applyBaseline(t){if(!t.state)return!1;if(t.schema_version!==1)return this.markUnknown(new Error("Incompatible HA Ops response; reload the page.")),!1;let e=Number(t.revision??t.state_revision??t.state.state_revision??0);return!Number.isSafeInteger(e)||e<0?(this.markUnknown(new Error("Invalid HA Ops state revision; reload the page.")),!1):e<this.revision?!1:(c=Object.fromEntries(Object.entries(On).map(([i,n])=>[i,t.text?.[n]||n])),c.catalog=t.text||{},this.view=t.view||{},!this.clientVersion&&J(t.backend_version)&&(this.clientVersion=String(t.backend_version)),this.observeBackendVersion(t.backend_version),this.state=Ln(structuredClone(t.state)),this.clientError="",this.reconcileAcceptedCommand(),this.reconcileSelections(),this.revision=e,!0)}applyPatch(t){if(t.schema_version!==1){this.markUnknown(new Error("Incompatible HA Ops response; reload the page."));return}this.observeBackendVersion(t.backend_version);let e=Number(t.base_revision),i=Number(t.revision);if(!(i<=this.revision)){if(e!==this.revision){this.replayPending=!0,this.setConnection("replaying"),this.socket?.send(JSON.stringify({id:String(this.nextRequestId++),command:"replay"}));return}this.state=Ln({...this.state,...t.patch||{}}),this.reconcileAcceptedCommand(),this.reconcileSelections(),t.view&&(this.view=t.view),t.text&&(c=Object.fromEntries(Object.entries(On).map(([n,r])=>[n,t.text[r]||r])),c.catalog=t.text),this.revision=i}}observeBackendVersion(t){if(J(t)&&J(this.backendVersion)&&String(t)!==this.backendVersion&&this.forgetCommandIntent(),!J(t)||!J(this.clientVersion)){this.backendVersion=J(t)?String(t):this.backendVersion,this.versionMismatchOpen=!1;return}let e=String(t);this.backendVersion=e,this.versionMismatchOpen=e!==this.clientVersion&&this.acknowledgedBackendVersion!==e}versionMismatchMessage(){let t=this.backendVersion||"";return(c.versionMismatchWarning||"A new HA Ops version {version} is available. Correct client operation is not guaranteed until you reload HA Ops.").replaceAll("{version}",t)}reloadHaOps=()=>{window.location.reload()};acknowledgeVersionMismatch=()=>{J(this.backendVersion)&&(this.acknowledgedBackendVersion=String(this.backendVersion)),this.versionMismatchOpen=!1};isRunning(){return this.state.last_status==="running"||Object.values(this.state.command_records||{}).some(t=>["accepted","running","failed_unknown"].includes(t.status))}forgetCommandIntent(){this.commandIntent?.sent&&(this.acceptedCommandId=this.commandIntent.id),this.commandIntent=null}previewEditBlocked(){return!!(this.commandIntent||this.acceptedCommandId||this.uncertainCommandId)||this.isRunning()||!!this.state.active_operation||!!(this.state.deleted_devices_recovery_phase&&this.state.deleted_devices_recovery_phase!=="none")||!!this.state.docker_build_cache_prune_fence}reconcileAcceptedCommand(){let t=this.commandIntent;if(t){let i=this.state.command_records?.[t.id];i&&i.command!==t.command||!i&&t.recordSeen?this.forgetCommandIntent():i?.status==="terminal"?this.commandIntent=null:i&&(t.recordSeen=!0)}if(this.uncertainCommandId){let i=this.state.command_records?.[this.uncertainCommandId];i?.status==="terminal"?(this.uncertainCommandId=null,this.clientError=""):(i?.status==="accepted"||i?.status==="running")&&(this.acceptedCommandId=this.uncertainCommandId)}if(!this.acceptedCommandId)return;this.state.command_records?.[this.acceptedCommandId]?.status==="terminal"&&(this.acceptedCommandId=null)}isPreviewGenerationRunning(){let t=new Set(["accepted","running","failed_unknown"]);return["preview","save_preview"].includes(this.state.last_action)&&this.state.last_status==="running"?!0:Object.values(this.state.command_records||{}).some(e=>["preview","save_preview"].includes(e.command)&&t.has(e.status))}previewTemplate(){let t=!!this.state.last_preview_paths?.length,e=!!this.state.last_save_preview_paths?.length,i=this.isPreviewGenerationRunning(),n=$a(this.state,["deleted_devices_preview","retained_devices_preview","deleted_devices_delete","retained_devices_delete","internal_ids_preview","internal_ids_migrate"]),r=!!this.state.deleted_devices_pending_confirmation,a=!!this.state.last_deleted_devices_generated_at,o=!!this.state.last_retained_devices_generated_at;if(!(t||e||i||a||o||n||r))return p;let u=i&&!t&&!e;return l`
      ${this.renderDeletedPreview(n)}
      ${this.renderRetainedPreview(n)}
      <section class="card wide" data-testid="diff-section">
        <h2>${c.changeList}</h2>
        ${u?l`<div role="status">${c.loadingPreviewDiff||"Loading Diff..."}</div>`:l`
              ${t?l`<ha-ops-preview data-testid="preview" .state=${this.state} .running=${this.previewEditBlocked()} .finalBlocked=${this.mutationBlocked()} .backendVersion=${this.backendVersion} .generatedAt=${this.view.display_times?.last_diff_generated_at||""} direction="apply"
                @ha-ops-command=${this.onCommand}></ha-ops-preview>`:p}
              ${e?l`<ha-ops-preview data-testid="preview" .state=${this.state} .running=${this.previewEditBlocked()} .finalBlocked=${this.mutationBlocked()} .backendVersion=${this.backendVersion} .generatedAt=${this.view.display_times?.last_save_diff_generated_at||""} direction="save"
                @ha-ops-command=${this.onCommand}></ha-ops-preview>`:p}
            `}
      </section>
    `}renderDeletedPreview(t){if(this.state.deleted_devices_pending_confirmation){let u=Rn(this.state,"deleted_devices_pending"),v=Number(this.state.deleted_devices_pending_device_count||0)+Number(this.state.deleted_devices_pending_entity_count||0),_=(c.pendingDeletedDevicesTitle||"Pending {entries} cleanup").replace("{entries}",u),C=(c.pendingDeletedDevicesRemoved||"- {entries} removed by this cleanup: {count}").replace("{entries}",u).replace("{count}",String(v)).replace(/^\s*-\s*/,""),k=this.state.deleted_devices_pending_tree,M=this.state.deleted_devices_pending_tree_error||"",L=c.pendingDiffUnavailable||"Pending diff unavailable: {error}";return l`
        <section class="card wide" data-testid="deleted-devices-preview-section">
          <h2>${_}</h2>
          <p>${this.state.last_message||c.pendingDeletedDevicesMessage||"Deleted devices cleanup is waiting for your decision."}</p>
          <p>${C}</p>
          <p>${c.deletedDevicesPendingNotice||"Confirm Changes keeps this cleanup. Revert Changes restores only entries removed by this cleanup."}</p>
          ${k?Bn(k):l`<p>${L.replace("{error}",M)}</p>`}
          <ha-ops-pending-raw-diff></ha-ops-pending-raw-diff>
          <div class="actions deletion-actions"><div class="action-row">
            ${this.actionButton("deleted_devices_confirm",c.confirmChanges||"Confirm Changes",{disabled:this.mutationBlocked(),theme:"primary"})}
            ${this.actionButton("deleted_devices_revert",c.revertDeletedDevices||"Revert Changes",{disabled:this.isRunning()})}
          </div></div>
        </section>
      `}let e=this.state.last_deleted_devices_rows||[],i=this.state.last_deleted_devices_tree,n=Number(this.state.last_deleted_devices_count||0);if(!(!!this.state.last_deleted_devices_generated_at||t&&this.state.last_action==="deleted_devices_preview"))return p;let a=this.isRunning()||!!this.state.deleted_devices_pending_confirmation||!n||!this.state.last_deleted_devices_fingerprint,o=Rn(this.state),d=c.confirmDeletedDevicesDelete.replace("{entries}",o);return l`
      <section class="card wide" data-testid="deleted-devices-preview-section">
        <h2>${c.deletedDevicesPreview}</h2>
        <p>${c.generatedAt} <span data-transient="deleted-devices-generated">${this.view.display_times?.last_deleted_devices_generated_at||this.state.last_deleted_devices_generated_at||""}</span></p>
        <div data-transient="deleted-devices-preview">${i?Bn(i):Aa(e)}</div>
        ${n>0?l`
          <div class="actions deletion-actions"><div class="action-row">
            ${this.actionButton("deleted_devices_delete",c.removeDeletedEntries,{disabled:a,confirm:d,theme:"primary"})}
          </div></div>
        `:p}
      </section>
    `}renderRetainedPreview(t){let e=this.state.last_retained_devices_rows||[],i=e.filter(a=>a.selected).map(a=>a.identity);if(!(!!this.state.last_retained_devices_generated_at||t&&this.state.last_action==="retained_devices_preview"))return p;let r=this.isRunning()||!!this.state.deleted_devices_pending_confirmation||!e.length||!this.state.last_retained_devices_fingerprint;return l`
      <section class="card wide" data-testid="retained-devices-preview-section">
        <h2>${c.retainedDevicesPreview}</h2>
        <p class="muted">${c.retainedPreviewNotice}</p>
        <p class="muted">${c.retainedDeleteNotice}</p>
        <p>${c.generatedAt} <span data-transient="retained-devices-generated">${this.view.display_times?.last_retained_devices_generated_at||this.state.last_retained_devices_generated_at||""}</span></p>
          <div data-transient="retained-devices-preview">${Ea(e,r,(a,o)=>this.issue("select_retained_device",{retained_preview_fingerprint:this.state.last_retained_devices_fingerprint||"",retained_preview_generated_at:this.state.last_retained_devices_generated_at||"",identity:a,selected:o}))}</div>
          ${e.length?l`<div class="actions deletion-actions"><div class="action-row">
            ${this.actionButton("retained_devices_delete",c.deleteRetainedDevices,{disabled:r||!i.length,payload:{retained_preview_fingerprint:this.state.last_retained_devices_fingerprint||"",retained_preview_generated_at:this.state.last_retained_devices_generated_at||"",candidate:i},confirm:c.confirmRetainedDevicesDelete,theme:"primary"})}
          </div></div>`:p}
      </section>
    `}markUnknown(t){this.setConnection("unknown"),this.clientError=t.message,this.requestUpdate()}handleCommandError(t){let e=t?.message||String(t);if(e.includes("unknown")||e.includes("Connection state")||e.includes("WebSocket unavailable")||e.includes("disconnect")){this.markUnknown(new Error(e));return}this.clientError=e,this.updateStatusBadge()}setConnection(t){["connecting","reconnecting","unknown"].includes(t)&&this.forgetCommandIntent(),t!=="http"&&this.httpPollTimer&&(clearTimeout(this.httpPollTimer),this.httpPollTimer=null),this.connection=t,this.updateStatusBadge()}isDegradedConnection(){return["reconnecting","http","unknown"].includes(this.connection)}updateStatusBadge(){this.requestUpdate()}};customElements.define("ha-ops-app",Bi);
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
