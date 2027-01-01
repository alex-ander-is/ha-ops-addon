var R2=globalThis,P2=R2.ShadowRoot&&(R2.ShadyCSS===void 0||R2.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,G5=Symbol(),w0=new WeakMap,S1=class{constructor(t,e,C){if(this._$cssResult$=!0,C!==G5)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=e}get styleSheet(){let t=this.o,e=this.t;if(P2&&t===void 0){let C=e!==void 0&&e.length===1;C&&(t=w0.get(e)),t===void 0&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),C&&w0.set(e,t))}return t}toString(){return this.cssText}},v=H=>new S1(typeof H=="string"?H:H+"",void 0,G5),m=(H,...t)=>{let e=H.length===1?H[0]:t.reduce((C,r,i)=>C+(V=>{if(V._$cssResult$===!0)return V.cssText;if(typeof V=="number")return V;throw Error("Value passed to 'css' function must be a 'css' function result: "+V+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(r)+H[i+1],H[0]);return new S1(e,H,G5)},B2=(H,t)=>{if(P2)H.adoptedStyleSheets=t.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let e of t){let C=document.createElement("style"),r=R2.litNonce;r!==void 0&&C.setAttribute("nonce",r),C.textContent=e.cssText,H.appendChild(C)}},q5=P2?H=>H:H=>H instanceof CSSStyleSheet?(t=>{let e="";for(let C of t.cssRules)e+=C.cssText;return v(e)})(H):H;var{is:f9,defineProperty:g9,getOwnPropertyDescriptor:S9,getOwnPropertyNames:_9,getOwnPropertySymbols:Z9,getPrototypeOf:y9}=Object,F2=globalThis,O0=F2.trustedTypes,b9=O0?O0.emptyScript:"",w9=F2.reactiveElementPolyfillSupport,n2=(H,t)=>H,j5={toAttribute(H,t){switch(t){case Boolean:H=H?b9:null;break;case Object:case Array:H=H==null?H:JSON.stringify(H)}return H},fromAttribute(H,t){let e=H;switch(t){case Boolean:e=H!==null;break;case Number:e=H===null?null:Number(H);break;case Object:case Array:try{e=JSON.parse(H)}catch{e=null}}return e}},I2=(H,t)=>!f9(H,t),k0={attribute:!0,type:String,converter:j5,reflect:!1,useDefault:!1,hasChanged:I2};Symbol.metadata??=Symbol("metadata"),F2.litPropertyMetadata??=new WeakMap;var V1=class extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??=[]).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,e=k0){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(t,e),!e.noAccessor){let C=Symbol(),r=this.getPropertyDescriptor(t,C,e);r!==void 0&&g9(this.prototype,t,r)}}static getPropertyDescriptor(t,e,C){let{get:r,set:i}=S9(this.prototype,t)??{get(){return this[e]},set(V){this[e]=V}};return{get:r,set(V){let L=r?.call(this);i?.call(this,V),this.requestUpdate(t,L,C)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)??k0}static _$Ei(){if(this.hasOwnProperty(n2("elementProperties")))return;let t=y9(this);t.finalize(),t.l!==void 0&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(n2("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(n2("properties"))){let e=this.properties,C=[..._9(e),...Z9(e)];for(let r of C)this.createProperty(r,e[r])}let t=this[Symbol.metadata];if(t!==null){let e=litPropertyMetadata.get(t);if(e!==void 0)for(let[C,r]of e)this.elementProperties.set(C,r)}this._$Eh=new Map;for(let[e,C]of this.elementProperties){let r=this._$Eu(e,C);r!==void 0&&this._$Eh.set(r,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){let e=[];if(Array.isArray(t)){let C=new Set(t.flat(1/0).reverse());for(let r of C)e.unshift(q5(r))}else t!==void 0&&e.push(q5(t));return e}static _$Eu(t,e){let C=e.attribute;return C===!1?void 0:typeof C=="string"?C:typeof t=="string"?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(t=>t(this))}addController(t){(this._$EO??=new Set).add(t),this.renderRoot!==void 0&&this.isConnected&&t.hostConnected?.()}removeController(t){this._$EO?.delete(t)}_$E_(){let t=new Map,e=this.constructor.elementProperties;for(let C of e.keys())this.hasOwnProperty(C)&&(t.set(C,this[C]),delete this[C]);t.size>0&&(this._$Ep=t)}createRenderRoot(){let t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return B2(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(t=>t.hostConnected?.())}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach(t=>t.hostDisconnected?.())}attributeChangedCallback(t,e,C){this._$AK(t,C)}_$ET(t,e){let C=this.constructor.elementProperties.get(t),r=this.constructor._$Eu(t,C);if(r!==void 0&&C.reflect===!0){let i=(C.converter?.toAttribute!==void 0?C.converter:j5).toAttribute(e,C.type);this._$Em=t,i==null?this.removeAttribute(r):this.setAttribute(r,i),this._$Em=null}}_$AK(t,e){let C=this.constructor,r=C._$Eh.get(t);if(r!==void 0&&this._$Em!==r){let i=C.getPropertyOptions(r),V=typeof i.converter=="function"?{fromAttribute:i.converter}:i.converter?.fromAttribute!==void 0?i.converter:j5;this._$Em=r;let L=V.fromAttribute(e,i.type);this[r]=L??this._$Ej?.get(r)??L,this._$Em=null}}requestUpdate(t,e,C,r=!1,i){if(t!==void 0){let V=this.constructor;if(r===!1&&(i=this[t]),C??=V.getPropertyOptions(t),!((C.hasChanged??I2)(i,e)||C.useDefault&&C.reflect&&i===this._$Ej?.get(t)&&!this.hasAttribute(V._$Eu(t,C))))return;this.C(t,e,C)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(t,e,{useDefault:C,reflect:r,wrapped:i},V){C&&!(this._$Ej??=new Map).has(t)&&(this._$Ej.set(t,V??e??this[t]),i!==!0||V!==void 0)||(this._$AL.has(t)||(this.hasUpdated||C||(e=void 0),this._$AL.set(t,e)),r===!0&&this._$Em!==t&&(this._$Eq??=new Set).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let t=this.scheduleUpdate();return t!=null&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[r,i]of this._$Ep)this[r]=i;this._$Ep=void 0}let C=this.constructor.elementProperties;if(C.size>0)for(let[r,i]of C){let{wrapped:V}=i,L=this[r];V!==!0||this._$AL.has(r)||L===void 0||this.C(r,void 0,i,L)}}let t=!1,e=this._$AL;try{t=this.shouldUpdate(e),t?(this.willUpdate(e),this._$EO?.forEach(C=>C.hostUpdate?.()),this.update(e)):this._$EM()}catch(C){throw t=!1,this._$EM(),C}t&&this._$AE(e)}willUpdate(t){}_$AE(t){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(t){}firstUpdated(t){}};V1.elementStyles=[],V1.shadowRootOptions={mode:"open"},V1[n2("elementProperties")]=new Map,V1[n2("finalized")]=new Map,w9?.({ReactiveElement:V1}),(F2.reactiveElementVersions??=[]).push("2.1.2");var Q5=globalThis,E0=H=>H,$2=Q5.trustedTypes,T0=$2?$2.createPolicy("lit-html",{createHTML:H=>H}):void 0,J5="$lit$",L1=`lit$${Math.random().toFixed(9).slice(2)}$`,X5="?"+L1,O9=`<${X5}>`,y1=document,M2=()=>y1.createComment(""),l2=H=>H===null||typeof H!="object"&&typeof H!="function",Y5=Array.isArray,$0=H=>Y5(H)||typeof H?.[Symbol.iterator]=="function",K5=`[ 	
\f\r]`,s2=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,R0=/-->/g,P0=/>/g,_1=RegExp(`>|${K5}(?:([^\\s"'>=/]+)(${K5}*=${K5}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),B0=/'/g,F0=/"/g,D0=/^(?:script|style|textarea|title)$/i,e3=H=>(t,...e)=>({_$litType$:H,strings:t,values:e}),a=e3(1),h8=e3(2),m8=e3(3),$=Symbol.for("lit-noChange"),l=Symbol.for("lit-nothing"),I0=new WeakMap,Z1=y1.createTreeWalker(y1,129);function N0(H,t){if(!Y5(H)||!H.hasOwnProperty("raw"))throw Error("invalid template strings array");return T0!==void 0?T0.createHTML(t):t}var z0=(H,t)=>{let e=H.length-1,C=[],r,i=t===2?"<svg>":t===3?"<math>":"",V=s2;for(let L=0;L<e;L++){let o=H[L],M,s,n=-1,d=0;for(;d<o.length&&(V.lastIndex=d,s=V.exec(o),s!==null);)d=V.lastIndex,V===s2?s[1]==="!--"?V=R0:s[1]!==void 0?V=P0:s[2]!==void 0?(D0.test(s[2])&&(r=RegExp("</"+s[2],"g")),V=_1):s[3]!==void 0&&(V=_1):V===_1?s[0]===">"?(V=r??s2,n=-1):s[1]===void 0?n=-2:(n=V.lastIndex-s[2].length,M=s[1],V=s[3]===void 0?_1:s[3]==='"'?F0:B0):V===F0||V===B0?V=_1:V===R0||V===P0?V=s2:(V=_1,r=void 0);let p=V===_1&&H[L+1].startsWith("/>")?" ":"";i+=V===s2?o+O9:n>=0?(C.push(M),o.slice(0,n)+J5+o.slice(n)+L1+p):o+L1+(n===-2?L:p)}return[N0(H,i+(H[e]||"<?>")+(t===2?"</svg>":t===3?"</math>":"")),C]},d2=class H{constructor({strings:t,_$litType$:e},C){let r;this.parts=[];let i=0,V=0,L=t.length-1,o=this.parts,[M,s]=z0(t,e);if(this.el=H.createElement(M,C),Z1.currentNode=this.el.content,e===2||e===3){let n=this.el.content.firstChild;n.replaceWith(...n.childNodes)}for(;(r=Z1.nextNode())!==null&&o.length<L;){if(r.nodeType===1){if(r.hasAttributes())for(let n of r.getAttributeNames())if(n.endsWith(J5)){let d=s[V++],p=r.getAttribute(n).split(L1),A=/([.?@])?(.*)/.exec(d);o.push({type:1,index:i,name:A[2],strings:p,ctor:A[1]==="."?N2:A[1]==="?"?z2:A[1]==="@"?W2:w1}),r.removeAttribute(n)}else n.startsWith(L1)&&(o.push({type:6,index:i}),r.removeAttribute(n));if(D0.test(r.tagName)){let n=r.textContent.split(L1),d=n.length-1;if(d>0){r.textContent=$2?$2.emptyScript:"";for(let p=0;p<d;p++)r.append(n[p],M2()),Z1.nextNode(),o.push({type:2,index:++i});r.append(n[d],M2())}}}else if(r.nodeType===8)if(r.data===X5)o.push({type:2,index:i});else{let n=-1;for(;(n=r.data.indexOf(L1,n+1))!==-1;)o.push({type:7,index:i}),n+=L1.length-1}i++}}static createElement(t,e){let C=y1.createElement("template");return C.innerHTML=t,C}};function b1(H,t,e=H,C){if(t===$)return t;let r=C!==void 0?e._$Co?.[C]:e._$Cl,i=l2(t)?void 0:t._$litDirective$;return r?.constructor!==i&&(r?._$AO?.(!1),i===void 0?r=void 0:(r=new i(H),r._$AT(H,e,C)),C!==void 0?(e._$Co??=[])[C]=r:e._$Cl=r),r!==void 0&&(t=b1(H,r._$AS(H,t.values),r,C)),t}var D2=class{constructor(t,e){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){let{el:{content:e},parts:C}=this._$AD,r=(t?.creationScope??y1).importNode(e,!0);Z1.currentNode=r;let i=Z1.nextNode(),V=0,L=0,o=C[0];for(;o!==void 0;){if(V===o.index){let M;o.type===2?M=new I1(i,i.nextSibling,this,t):o.type===1?M=new o.ctor(i,o.name,o.strings,this,t):o.type===6&&(M=new U2(i,this,t)),this._$AV.push(M),o=C[++L]}V!==o?.index&&(i=Z1.nextNode(),V++)}return Z1.currentNode=y1,r}p(t){let e=0;for(let C of this._$AV)C!==void 0&&(C.strings!==void 0?(C._$AI(t,C,e),e+=C.strings.length-2):C._$AI(t[e])),e++}},I1=class H{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,e,C,r){this.type=2,this._$AH=l,this._$AN=void 0,this._$AA=t,this._$AB=e,this._$AM=C,this.options=r,this._$Cv=r?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode,e=this._$AM;return e!==void 0&&t?.nodeType===11&&(t=e.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,e=this){t=b1(this,t,e),l2(t)?t===l||t==null||t===""?(this._$AH!==l&&this._$AR(),this._$AH=l):t!==this._$AH&&t!==$&&this._(t):t._$litType$!==void 0?this.$(t):t.nodeType!==void 0?this.T(t):$0(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==l&&l2(this._$AH)?this._$AA.nextSibling.data=t:this.T(y1.createTextNode(t)),this._$AH=t}$(t){let{values:e,_$litType$:C}=t,r=typeof C=="number"?this._$AC(t):(C.el===void 0&&(C.el=d2.createElement(N0(C.h,C.h[0]),this.options)),C);if(this._$AH?._$AD===r)this._$AH.p(e);else{let i=new D2(r,this),V=i.u(this.options);i.p(e),this.T(V),this._$AH=i}}_$AC(t){let e=I0.get(t.strings);return e===void 0&&I0.set(t.strings,e=new d2(t)),e}k(t){Y5(this._$AH)||(this._$AH=[],this._$AR());let e=this._$AH,C,r=0;for(let i of t)r===e.length?e.push(C=new H(this.O(M2()),this.O(M2()),this,this.options)):C=e[r],C._$AI(i),r++;r<e.length&&(this._$AR(C&&C._$AB.nextSibling,r),e.length=r)}_$AR(t=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);t!==this._$AB;){let C=E0(t).nextSibling;E0(t).remove(),t=C}}setConnected(t){this._$AM===void 0&&(this._$Cv=t,this._$AP?.(t))}},w1=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,e,C,r,i){this.type=1,this._$AH=l,this._$AN=void 0,this.element=t,this.name=e,this._$AM=r,this.options=i,C.length>2||C[0]!==""||C[1]!==""?(this._$AH=Array(C.length-1).fill(new String),this.strings=C):this._$AH=l}_$AI(t,e=this,C,r){let i=this.strings,V=!1;if(i===void 0)t=b1(this,t,e,0),V=!l2(t)||t!==this._$AH&&t!==$,V&&(this._$AH=t);else{let L=t,o,M;for(t=i[0],o=0;o<i.length-1;o++)M=b1(this,L[C+o],e,o),M===$&&(M=this._$AH[o]),V||=!l2(M)||M!==this._$AH[o],M===l?t=l:t!==l&&(t+=(M??"")+i[o+1]),this._$AH[o]=M}V&&!r&&this.j(t)}j(t){t===l?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}},N2=class extends w1{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===l?void 0:t}},z2=class extends w1{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==l)}},W2=class extends w1{constructor(t,e,C,r,i){super(t,e,C,r,i),this.type=5}_$AI(t,e=this){if((t=b1(this,t,e,0)??l)===$)return;let C=this._$AH,r=t===l&&C!==l||t.capture!==C.capture||t.once!==C.once||t.passive!==C.passive,i=t!==l&&(C===l||r);r&&this.element.removeEventListener(this.name,this,C),i&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}},U2=class{constructor(t,e,C){this.element=t,this.type=6,this._$AN=void 0,this._$AM=e,this.options=C}get _$AU(){return this._$AM._$AU}_$AI(t){b1(this,t)}},W0={M:J5,P:L1,A:X5,C:1,L:z0,R:D2,D:$0,V:b1,I:I1,H:w1,N:z2,U:W2,B:N2,F:U2},k9=Q5.litHtmlPolyfillSupport;k9?.(d2,I1),(Q5.litHtmlVersions??=[]).push("3.3.3");var O1=(H,t,e)=>{let C=e?.renderBefore??t,r=C._$litPart$;if(r===void 0){let i=e?.renderBefore??null;C._$litPart$=r=new I1(t.insertBefore(M2(),i),i,void 0,e??{})}return r._$AI(H),r};var t3=globalThis,u=class extends V1{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){let e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=O1(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return $}};u._$litElement$=!0,u.finalized=!0,t3.litElementHydrateSupport?.({LitElement:u});var E9=t3.litElementPolyfillSupport;E9?.({LitElement:u});(t3.litElementVersions??=[]).push("4.2.2");function T9(H){let{baseStyles:t,themeStyles:e,elementStyles:C,lumoInjector:r}=H.constructor,i=H.__lumoStyleSheet;return i?[...r.includeBaseStyles?t??C:[],i,...e??[]]:C}function G2(H){B2(H.shadowRoot,T9(H))}function C3(H,t){H.__lumoStyleSheet=t,G2(H)}function q2(H){H.__lumoStyleSheet=void 0,G2(H)}var $1=H=>class extends H{static get properties(){return{_theme:{type:String,readOnly:!0}}}static get observedAttributes(){return[...super.observedAttributes,"theme"]}attributeChangedCallback(e,C,r){super.attributeChangedCallback(e,C,r),e==="theme"&&this._set_theme(r)}};var j2=[],r3=new Set,H3=new Set;function U0(H){return H&&Object.prototype.hasOwnProperty.call(H,"__themes")}function R9(H){return U0(customElements.get(H))}function P9(H=[]){return[H].flat(1/0).filter(t=>t instanceof S1?!0:(console.warn("An item in styles is not of type CSSResult. Use `unsafeCSS` or `css`."),!1))}function G0(H,t){return(H||"").split(" ").some(e=>new RegExp(`^${e.split("*").join(".*")}$`,"u").test(t))}function q0(H){return H.map(t=>t.cssText).join(`
`)}var K2="vaadin-themable-mixin-style";function B9(H,t){let e=document.createElement("style");e.id=K2,e.textContent=q0(H),t.content.appendChild(e)}function F9(H){if(!H.shadowRoot)return;let t=H.constructor;if(H instanceof u)G2(H);else{let e=H.shadowRoot.getElementById(K2),C=t.prototype._template;e.textContent=C.content.getElementById(K2).textContent}}function I9(H){r3.forEach(t=>{let e=t.deref();e instanceof H?F9(e):e||r3.delete(t)})}function j0(H){if(H.prototype instanceof u)H.elementStyles=H.finalizeStyles(H.styles);else{let t=H.prototype._template;t.content.getElementById(K2).textContent=q0(H.getStylesForThis())}H3.forEach(t=>{let e=customElements.get(t);e!==H&&e.prototype instanceof H&&j0(e)})}function $9(H,t){let e=H.__themes;return!e||!t?!1:e.some(C=>C.styles.some(r=>t.some(i=>i.cssText===r.cssText)))}function i3(H,t,e={}){t=P9(t),j2.push({themeFor:H,styles:t,include:e.include,moduleId:e.moduleId}),H&&H3.forEach(C=>{if(G0(H,C)&&R9(C)){let r=customElements.get(C);$9(r,t)?console.warn(`Registering styles that already exist for ${C}`):(!window.Vaadin||!window.Vaadin.suppressPostFinalizeStylesWarning)&&console.warn(`The custom element definition for "${C}" was finalized before a style module was registered. Ideally, import component specific style modules before importing the corresponding custom element. This warning can be suppressed by setting "window.Vaadin.suppressPostFinalizeStylesWarning = true".`),j0(r),I9(r)}})}function D9(H=""){let t=0;return H.startsWith("lumo-")||H.startsWith("material-")?t=1:H.startsWith("vaadin-")&&(t=2),t}function K0(H){let t=[];return H.include&&[].concat(H.include).forEach(e=>{let C=j2.find(r=>r.moduleId===e);C?t.push(...K0(C),...C.styles):console.warn(`Included moduleId ${e} not found in style registry`)},H.styles),t}function N9(H){let t=`${H}-default-theme`,e=j2.filter(C=>C.moduleId!==t&&G0(C.themeFor,H)).map(C=>({...C,styles:[...K0(C),...C.styles],includePriority:D9(C.moduleId)})).sort((C,r)=>r.includePriority-C.includePriority);return e.length>0?e:j2.filter(C=>C.moduleId===t)}var w=H=>class extends $1(H){constructor(){super(),r3.add(new WeakRef(this))}static finalize(){if(super.finalize(),this.is&&H3.add(this.is),this.elementStyles)return;let e=this.prototype._template;!e||U0(this)||B9(this.getStylesForThis(),e)}static finalizeStyles(e){return this.baseStyles=e?[e].flat(1/0):[],this.themeStyles=this.getStylesForThis(),[...this.baseStyles,...this.themeStyles]}static getStylesForThis(){let e=H.__themes||[],C=Object.getPrototypeOf(this.prototype),r=(C?C.constructor.__themes:[])||[];this.__themes=[...e,...r,...N9(this.is)];let i=this.__themes.flatMap(V=>V.styles);return i.filter((V,L)=>L===i.lastIndexOf(V))}};i3("vaadin-button",m`
  :host {
    --vaadin-button-background: var(--ha-card-bg, #ffffff);
    --vaadin-button-text-color: var(--ha-text, #111827);
    --vaadin-button-border-color: var(--ha-border, rgba(0, 0, 0, 0.12));
    --vaadin-button-border-width: 1px;
    --vaadin-button-border-radius: 6px;
    --vaadin-button-height: 34px;
    --vaadin-button-padding: 0 8px;
    --vaadin-button-font-family: var(--ha-font, system-ui, sans-serif);
    --vaadin-button-font-size: 16px;
    --vaadin-button-line-height: 24px;
    --vaadin-button-font-weight: 500;
    --ha-ops-button-hover-tint: 6%;
  }
  :host([theme~="small"]) {
    --vaadin-button-height: 32px;
    --vaadin-button-font-size: 13px;
    --vaadin-button-line-height: 20px;
    --vaadin-button-padding: 0 6px;
  }
  :host([theme~="primary"]) {
    --vaadin-button-background: var(--ha-primary, #03a9f4);
    --vaadin-button-text-color: var(--ha-primary-contrast, #ffffff);
    --vaadin-button-border-color: color-mix(in srgb, var(--ha-primary, #03a9f4) 35%, transparent);
  }
  :host([theme~="warning"]) {
    --vaadin-button-background: var(--ha-warning, #f9ab00);
    --vaadin-button-text-color: #111827;
    --vaadin-button-border-color: color-mix(in srgb, var(--ha-warning, #f9ab00) 65%, #111827);
  }
  :host(:not([disabled]):not([theme~="primary"]):not([theme~="warning"]):not([theme~="tertiary"]):hover) {
    --vaadin-button-background: color-mix(in srgb, var(--ha-text, #111827) var(--ha-ops-button-hover-tint), var(--ha-card-bg, #ffffff));
    --vaadin-button-border-color: color-mix(in srgb, var(--ha-text, #111827) 35%, var(--ha-border, rgba(0, 0, 0, 0.12)));
  }
  :host(:not([disabled]):is([focus-ring], :focus-visible)) {
    outline: 2px solid var(--ha-primary, #03a9f4);
    outline-offset: 2px;
  }
  :host([disabled]), :host([disabled][theme]) {
    --vaadin-button-background: #e5e7eb;
    --vaadin-button-text-color: #6b7280;
    --vaadin-button-border-color: #d1d5db;
    background: var(--vaadin-button-background);
    color: var(--vaadin-button-text-color);
    border: 1px solid var(--vaadin-button-border-color);
    opacity: 1;
    cursor: default;
  }
  :host([disabled]) [part="label"] { color: inherit; }
  @media (forced-colors: active) {
    :host, :host([theme~="primary"]), :host([theme~="warning"]),
    :host(:not([disabled]):not([theme~="primary"]):not([theme~="warning"]):not([theme~="tertiary"]):hover) {
      --vaadin-button-background: ButtonFace;
      --vaadin-button-text-color: ButtonText;
      --vaadin-button-border-color: ButtonText;
    }
    :host(:not([disabled]):is([focus-ring], :focus-visible)) { outline-color: Highlight; }
    :host([disabled]) {
      --vaadin-button-background: Canvas !important;
      --vaadin-button-text-color: GrayText !important;
      --vaadin-button-border-color: GrayText !important;
    }
  }
`,{moduleId:"ha-ops-button-theme"});var q={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},j=H=>(...t)=>({_$litDirective$:H,values:t}),H1=class{constructor(t){}get _$AU(){return this._$AM._$AU}_$AT(t,e,C){this._$Ct=t,this._$AM=e,this._$Ci=C}_$AS(t,e){return this.update(t,e)}update(t,e){return this.render(...e)}};var{I:z9}=W0,Q0=H=>H;var Q2=H=>H.strings===void 0,J0=()=>document.createComment(""),D1=(H,t,e)=>{let C=H._$AA.parentNode,r=t===void 0?H._$AB:t._$AA;if(e===void 0){let i=C.insertBefore(J0(),r),V=C.insertBefore(J0(),r);e=new z9(i,V,H,H.options)}else{let i=e._$AB.nextSibling,V=e._$AM,L=V!==H;if(L){let o;e._$AQ?.(H),e._$AM=H,e._$AP!==void 0&&(o=H._$AU)!==V._$AU&&e._$AP(o)}if(i!==r||L){let o=e._$AA;for(;o!==i;){let M=Q0(o).nextSibling;Q0(C).insertBefore(o,r),o=M}}}return e},d1=(H,t,e=H)=>(H._$AI(t,e),H),W9={},J2=(H,t=W9)=>H._$AH=t,X0=H=>H._$AH,X2=H=>{H._$AR(),H._$AA.remove()};var Y0=(H,t,e)=>{let C=new Map;for(let r=t;r<=e;r++)C.set(H[r],r);return C},V3=j(class extends H1{constructor(H){if(super(H),H.type!==q.CHILD)throw Error("repeat() can only be used in text expressions")}dt(H,t,e){let C;e===void 0?e=t:t!==void 0&&(C=t);let r=[],i=[],V=0;for(let L of H)r[V]=C?C(L,V):V,i[V]=e(L,V),V++;return{values:i,keys:r}}render(H,t,e){return this.dt(H,t,e).values}update(H,[t,e,C]){let r=X0(H),{values:i,keys:V}=this.dt(t,e,C);if(!Array.isArray(r))return this.ut=V,i;let L=this.ut??=[],o=[],M,s,n=0,d=r.length-1,p=0,A=i.length-1;for(;n<=d&&p<=A;)if(r[n]===null)n++;else if(r[d]===null)d--;else if(L[n]===V[p])o[p]=d1(r[n],i[p]),n++,p++;else if(L[d]===V[A])o[A]=d1(r[d],i[A]),d--,A--;else if(L[n]===V[A])o[A]=d1(r[n],i[A]),D1(H,o[A+1],r[n]),n++,A--;else if(L[d]===V[p])o[p]=d1(r[d],i[p]),D1(H,r[n],r[d]),d--,p++;else if(M===void 0&&(M=Y0(V,p,A),s=Y0(L,n,d)),M.has(L[n]))if(M.has(L[d])){let c=s.get(V[p]),x=c!==void 0?r[c]:null;if(x===null){let f=D1(H,r[n]);d1(f,i[p]),o[p]=f}else o[p]=d1(x,i[p]),D1(H,r[n],x),r[c]=null;p++}else X2(r[d]),d--;else X2(r[n]),n++;for(;p<=A;){let c=D1(H,o[A+1]);d1(c,i[p]),o[p++]=c}for(;n<=d;){let c=r[n++];c!==null&&X2(c)}return this.ut=V,J2(H,o),$}});var p2=j(class extends H1{constructor(H){if(super(H),H.type!==q.PROPERTY&&H.type!==q.ATTRIBUTE&&H.type!==q.BOOLEAN_ATTRIBUTE)throw Error("The `live` directive is not allowed on child or event bindings");if(!Q2(H))throw Error("`live` bindings can only contain a single expression")}render(H){return H}update(H,[t]){if(t===$||t===l)return t;let e=H.element,C=H.name;if(H.type===q.PROPERTY){if(t===e[C])return $}else if(H.type===q.BOOLEAN_ATTRIBUTE){if(!!t===e.hasAttribute(C))return $}else if(H.type===q.ATTRIBUTE&&e.getAttribute(C)===t+"")return $;return J2(H),t}});var c2=(H,t)=>{let e=H._$AN;if(e===void 0)return!1;for(let C of e)C._$AO?.(t,!1),c2(C,t);return!0},Y2=H=>{let t,e;do{if((t=H._$AM)===void 0)break;e=t._$AN,e.delete(H),H=t}while(e?.size===0)},e7=H=>{for(let t;t=H._$AM;H=t){let e=t._$AN;if(e===void 0)t._$AN=e=new Set;else if(e.has(H))break;e.add(H),q9(t)}};function U9(H){this._$AN!==void 0?(Y2(this),this._$AM=H,e7(this)):this._$AM=H}function G9(H,t=!1,e=0){let C=this._$AH,r=this._$AN;if(r!==void 0&&r.size!==0)if(t)if(Array.isArray(C))for(let i=e;i<C.length;i++)c2(C[i],!1),Y2(C[i]);else C!=null&&(c2(C,!1),Y2(C));else c2(this,H)}var q9=H=>{H.type==q.CHILD&&(H._$AP??=G9,H._$AQ??=U9)},N1=class extends H1{constructor(){super(...arguments),this._$AN=void 0}_$AT(t,e,C){super._$AT(t,e,C),e7(this),this.isConnected=t._$AU}_$AO(t,e=!0){t!==this.isConnected&&(this.isConnected=t,t?this.reconnected?.():this.disconnected?.()),e&&(c2(this,t),Y2(this))}setValue(t){if(Q2(this._$Ct))this._$Ct._$AI(t,this);else{let e=[...this._$Ct._$AH];e[this._$Ci]=t,this._$Ct._$AI(e,this,0)}}disconnected(){}reconnected(){}};var L3=new WeakMap,o3=j(class extends N1{render(H){return l}update(H,[t]){let e=t!==this.G;return e&&this.rt(void 0),(e||this.lt!==this.ct)&&(this.G=t,this.ht=H.options?.host,this.rt(this.ct=H.element)),l}rt(H){if(this.G!==void 0)if(this.isConnected||(H=void 0),typeof this.G=="function"){let t=this.ht??globalThis,e=L3.get(t);e===void 0&&(e=new WeakMap,L3.set(t,e)),e.get(this.G)!==void 0&&this.G.call(this.ht,void 0),e.set(this.G,H),H!==void 0&&this.G.call(this.ht,H)}else this.G.value=H}get lt(){return typeof this.G=="function"?L3.get(this.ht??globalThis)?.get(this.G):this.G?.value}disconnected(){this.lt===this.ct&&this.rt(void 0)}reconnected(){this.rt(this.ct)}});var a3="M7.41,8.58L12,13.17L16.59,8.58L18,10L12,16L6,10L7.41,8.58Z";var n3="M8.59,16.58L13.17,12L8.59,7.41L10,6L16,12L10,18L8.59,16.58Z";var t7="M3 6H21V4H3C1.9 4 1 4.9 1 6V18C1 19.1 1.9 20 3 20H7V18H3V6M13 12H9V13.78C8.39 14.33 8 15.11 8 16C8 16.89 8.39 17.67 9 18.22V20H13V18.22C13.61 17.67 14 16.88 14 16S13.61 14.33 13 13.78V12M11 17.5C10.17 17.5 9.5 16.83 9.5 16S10.17 14.5 11 14.5 12.5 15.17 12.5 16 11.83 17.5 11 17.5M22 8H16C15.5 8 15 8.5 15 9V19C15 19.5 15.5 20 16 20H22C22.5 20 23 19.5 23 19V9C23 8.5 22.5 8 22 8M21 18H17V10H21V18Z";var C7="M10 20H6V4H13V9H18V12.1L20 10.1V8L14 2H6C4.9 2 4 2.9 4 4V20C4 21.1 4.9 22 6 22H10V20M20.2 13C20.3 13 20.5 13.1 20.6 13.2L21.9 14.5C22.1 14.7 22.1 15.1 21.9 15.3L20.9 16.3L18.8 14.2L19.8 13.2C19.9 13.1 20 13 20.2 13M20.2 16.9L14.1 23H12V20.9L18.1 14.8L20.2 16.9Z";var r7="M22 18.3V21.8C22 22.4 21.4 23 20.7 23H15.2C14.6 23 14 22.4 14 21.7V18.2C14 17.6 14.6 17 15.2 17V14.5C15.2 13.1 16.6 12 18 12S20.8 13.1 20.8 14.5V15H19.5V14.5C19.5 13.7 18.8 13.2 18 13.2S16.5 13.7 16.5 14.5V17H20.8C21.4 17 22 17.6 22 18.3M6 2C4.9 2 4 2.9 4 4V20C4 21.1 4.9 22 6 22H12V20H6V4H13V9H18V10C18.7 10 19.4 10.2 20 10.4V8L14 2H6Z",H7="M18 13C16.6 13 15.2 14.1 15.2 15.5V17C14.6 17 14 17.6 14 18.2V21.7C14 22.4 14.6 23 15.2 23H20.7C21.4 23 22 22.4 22 21.8V18.3C22 17.6 21.4 17 20.8 17V15.5C20.8 14.1 19.4 13 18 13M18 14.2C18.8 14.2 19.5 14.7 19.5 15.5V17H16.5V15.5C16.5 14.7 17.2 14.2 18 14.2M6 2C4.9 2 4 2.9 4 4V20C4 21.1 4.9 22 6 22H12V20H6V4H13V9H18V11C18.7 11 19.4 11.2 20 11.4V8L14 2H6Z";var s3="M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M18,20H6V4H13V9H18V20Z";var i7="M12 11L10.74 13.75L8 15L10.74 16.26L12 19L13.25 16.26L16 15L13.25 13.75L12 11M6 2H14L20 8V20C20 21.1 19.1 22 18 22H6C4.9 22 4 21.1 4 20V4C4 2.9 4.9 2 6 2M6 4V20H18V9H13V4H6Z";var M3="M10,4H4C2.89,4 2,4.89 2,6V18A2,2 0 0,0 4,20H20A2,2 0 0,0 22,18V8C22,6.89 21.1,6 20,6H12L10,4Z";var l3="M20 2H4C2.9 2 2 2.9 2 4V22L6 18H20C21.1 18 22 17.1 22 16V4C22 2.9 21.1 2 20 2M13 14H11V12H13V14M14.8 9C14.5 9.4 14.1 9.6 13.7 9.8C13.4 10 13.3 10.1 13.2 10.3C13 10.5 13 10.7 13 11H11C11 10.5 11.1 10.2 11.3 9.9C11.5 9.7 11.9 9.4 12.4 9.1C12.7 9 12.9 8.8 13 8.6C13.1 8.4 13.2 8.1 13.2 7.9C13.2 7.6 13.1 7.4 12.9 7.2C12.7 7 12.4 6.9 12.1 6.9C11.8 6.9 11.6 7 11.4 7.1C11.2 7.2 11.1 7.4 11.1 7.7H9.1C9.2 7 9.5 6.4 10 6C10.5 5.6 11.2 5.5 12.1 5.5C13 5.5 13.8 5.7 14.3 6.1C14.8 6.5 15.1 7.1 15.1 7.8C15.2 8.2 15.1 8.6 14.8 9Z";var V7="M12,1L9,9L1,12L9,15L12,23L15,15L23,12L15,9L12,1Z";var d3="M19 6V5C19 3.9 18.1 3 17 3H15C13.9 3 13 3.9 13 5V6H11V5C11 3.9 10.1 3 9 3H7C5.9 3 5 3.9 5 5V6H3V20H14V18H5V8H19V13H21V6M17.88 15.46L20 17.59L22.12 15.47L23.54 16.88L21.41 19L23.54 21.12L22.12 22.54L20 20.41L17.88 22.54L16.46 21.12L18.59 19L16.47 16.88";var L7=0,o7=0,z1=[],p3=!1;function j9(){p3=!1;let H=z1.length;for(let t=0;t<H;t++){let e=z1[t];if(e)try{e()}catch(C){setTimeout(()=>{throw C})}}z1.splice(0,H),o7+=H}var D={after(H){return{run(t){return window.setTimeout(t,H)},cancel(t){window.clearTimeout(t)}}},run(H,t){return window.setTimeout(H,t)},cancel(H){window.clearTimeout(H)}};var t1={run(H){return window.requestAnimationFrame(H)},cancel(H){window.cancelAnimationFrame(H)}};var e5={run(H){return window.requestIdleCallback?window.requestIdleCallback(H):window.setTimeout(H,16)},cancel(H){window.cancelIdleCallback?window.cancelIdleCallback(H):window.clearTimeout(H)}};var T={run(H){p3||(p3=!0,queueMicrotask(()=>j9())),z1.push(H);let t=L7;return L7+=1,t},cancel(H){let t=H-o7;if(t>=0){if(!z1[t])throw new Error(`invalid async handle: ${H}`);z1[t]=null}}};var A2=new Set,g=class H{static debounce(t,e,C){return t instanceof H?t._cancelAsync():t=new H,t.setConfig(e,C),t}constructor(){this._asyncModule=null,this._callback=null,this._timer=null}setConfig(t,e){this._asyncModule=t,this._callback=e,this._timer=this._asyncModule.run(()=>{this._timer=null,A2.delete(this),this._callback()})}cancel(){this.isActive()&&(this._cancelAsync(),A2.delete(this))}_cancelAsync(){this.isActive()&&(this._asyncModule.cancel(this._timer),this._timer=null)}flush(){this.isActive()&&(this.cancel(),this._callback())}isActive(){return this._timer!=null}};function t5(H){A2.add(H)}function K9(){let H=!!A2.size;return A2.forEach(t=>{try{t.flush()}catch(e){setTimeout(()=>{throw e})}}),H}var k1=()=>{let H;do H=K9();while(H)};var a7=Symbol("valueNotInitialized"),W1=class extends N1{constructor(t){if(super(t),t.type!==q.ELEMENT)throw new Error(`\`${this.constructor.name}\` must be bound to an element.`);this.previousValue=a7}render(t,e){return l}update(t,[e,C]){return this.hasChanged(C)?(this.host=t.options&&t.options.host,this.element=t.element,this.renderer=e,this.previousValue===a7?this.addRenderer():this.runRenderer(),this.previousValue=Array.isArray(C)?[...C]:C,l):l}reconnected(){this.addRenderer()}disconnected(){this.removeRenderer()}addRenderer(){throw new Error("The `addRenderer` method must be implemented.")}runRenderer(){throw new Error("The `runRenderer` method must be implemented.")}removeRenderer(){throw new Error("The `removeRenderer` method must be implemented.")}renderRenderer(t,...e){let C=this.renderer.call(this.host,...e);O1(C,t,{host:this.host})}hasChanged(t){return Array.isArray(t)?!Array.isArray(this.previousValue)||this.previousValue.length!==t.length?!0:t.some((e,C)=>e!==this.previousValue[C]):this.previousValue!==t}};var h2=Symbol("contentUpdateDebouncer"),c3=class extends W1{addRenderer(){this.element.rowDetailsRenderer=(t,e,C)=>{this.renderRenderer(t,C.item,C,e)}}runRenderer(){this.element[h2]=g.debounce(this.element[h2],T,()=>{this.element.requestContentUpdate()})}removeRenderer(){this.element.rowDetailsRenderer=null}},Te=j(c3);var m2=class extends W1{get rendererProperty(){throw new Error("The `rendererProperty` getter must be implemented.")}addRenderer(){this.element[this.rendererProperty]=(t,e)=>{this.renderRenderer(t,e)}}runRenderer(){let t=this.element._grid;t[h2]=g.debounce(t[h2],T,()=>{t.requestContentUpdate()})}removeRenderer(){this.element[this.rendererProperty]=null}},A3=class extends m2{get rendererProperty(){return"renderer"}addRenderer(){this.element[this.rendererProperty]=(t,e,C)=>{this.renderRenderer(t,C.item,C,e)}}},h3=class extends m2{get rendererProperty(){return"headerRenderer"}},m3=class extends m2{get rendererProperty(){return"footerRenderer"}},u2=j(A3),De=j(h3),Ne=j(m3);var C5=j(class extends H1{constructor(H){if(super(H),H.type!==q.ATTRIBUTE||H.name!=="class"||H.strings?.length>2)throw Error("`classMap()` can only be used in the `class` attribute and must be the only part in the attribute.")}render(H){return" "+Object.keys(H).filter(t=>H[t]).join(" ")+" "}update(H,[t]){if(this.st===void 0){this.st=new Set,H.strings!==void 0&&(this.nt=new Set(H.strings.join(" ").split(/\s/).filter(C=>C!=="")));for(let C in t)t[C]&&!this.nt?.has(C)&&this.st.add(C);return this.render(t)}let e=H.element.classList;for(let C of this.st)C in t||(e.remove(C),this.st.delete(C));for(let C in t){let r=!!t[C];r===this.st.has(C)||this.nt?.has(C)||(r?(e.add(C),this.st.add(C)):(e.remove(C),this.st.delete(C)))}return $}});var r5=m`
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
`;window.Vaadin||={};window.Vaadin.featureFlags||={};function Q9(H){return H.replace(/-[a-z]/gu,t=>t[1].toUpperCase())}var o1={};function S(H,t="25.2.9"){if(Object.defineProperty(H,"version",{get(){return t}}),H.experimental){let C=typeof H.experimental=="string"?H.experimental:`${Q9(H.is.split("-").slice(1).join("-"))}Component`;if(!window.Vaadin.featureFlags[C]&&!o1[C]){o1[C]=new Set,o1[C].add(H),Object.defineProperty(window.Vaadin.featureFlags,C,{get(){return o1[C].size===0},set(r){r&&o1[C].size>0&&(o1[C].forEach(i=>{customElements.define(i.is,i)}),o1[C].clear())}});return}else if(o1[C]){o1[C].add(H);return}}let e=customElements.get(H.is);if(!e)customElements.define(H.is,H);else{let C=e.version;C&&H.version&&C===H.version?console.warn(`The component ${H.is} has been loaded twice`):console.error(`Tried to define ${H.is} version ${H.version} when version ${e.version} is already in use. Something will probably break.`)}}function n7(H){let t=[];for(;H;){if(H.nodeType===Node.DOCUMENT_NODE){t.push(H);break}if(H.nodeType===Node.DOCUMENT_FRAGMENT_NODE){t.push(H),H=H.host;continue}if(H.assignedSlot){H=H.assignedSlot;continue}H=H.parentNode}return t}function u3(H,t){return t?t.closest?.(H)||u3(H,t.getRootNode().host):null}function H5(H){return H?new Set(H.split(" ")):new Set}function v2(H){return H?[...H].join(" "):""}function v3(H,t,e){let C=H5(H.getAttribute(t));C.add(e),H.setAttribute(t,v2(C))}function s7(H,t,e){let C=H5(H.getAttribute(t));if(C.delete(e),C.size===0){H.removeAttribute(t);return}H.setAttribute(t,v2(C))}function i5(H){return H.nodeType===Node.TEXT_NODE&&H.textContent.trim()===""}var J9=/\/\*[\*!]\s+vaadin-dev-mode:start([\s\S]*)vaadin-dev-mode:end\s+\*\*\//i,V5=window.Vaadin&&window.Vaadin.Flow&&window.Vaadin.Flow.clients;function X9(){function H(){return!0}return M7(H)}function Y9(){try{return e6()?!0:t6()?V5?!C6():!X9():!1}catch{return!1}}function e6(){return localStorage.getItem("vaadin.developmentmode.force")}function t6(){return["localhost","127.0.0.1"].indexOf(window.location.hostname)>=0}function C6(){return!!(V5&&Object.keys(V5).map(t=>V5[t]).filter(t=>t.productionMode).length>0)}function M7(H,t){if(typeof H!="function")return;let e=J9.exec(H.toString());if(e)try{H=new Function(e[1])}catch(C){console.log("vaadin-development-mode-detector: uncommentAndRun() failed",C)}return H(t)}window.Vaadin=window.Vaadin||{};var x3=function(H,t){if(window.Vaadin.developmentMode)return M7(H,t)};window.Vaadin.developmentMode===void 0&&(window.Vaadin.developmentMode=Y9());function r6(){}var l7=function(){if(typeof x3=="function")return x3(r6)};var a1=[];function f3(H,t,e=H.getAttribute("dir")){t?H.setAttribute("dir",t):e!=null&&H.removeAttribute("dir")}function g3(){return document.documentElement.getAttribute("dir")}function H6(){let H=g3();a1.forEach(t=>{f3(t,H)})}var i6=new MutationObserver(H6);i6.observe(document.documentElement,{attributes:!0,attributeFilter:["dir"]});var F=H=>class extends H{static get properties(){return{dir:{type:String,value:"",reflectToAttribute:!0,converter:{fromAttribute:e=>e||"",toAttribute:e=>e===""?null:e}}}}get __isRTL(){return this.getAttribute("dir")==="rtl"}connectedCallback(){super.connectedCallback(),(!this.hasAttribute("dir")||this.__restoreSubscription)&&(this.__subscribe(),f3(this,g3(),null))}attributeChangedCallback(e,C,r){if(super.attributeChangedCallback(e,C,r),e!=="dir")return;let i=g3(),V=r===i&&a1.indexOf(this)===-1,L=!r&&C&&a1.indexOf(this)===-1;V||L?(this.__subscribe(),f3(this,i,r)):r!==i&&C===i&&this.__unsubscribe()}disconnectedCallback(){super.disconnectedCallback(),this.__restoreSubscription=a1.includes(this),this.__unsubscribe()}_valueToNodeAttribute(e,C,r){r==="dir"&&C===""&&!e.hasAttribute("dir")||super._valueToNodeAttribute(e,C,r)}_attributeToProperty(e,C,r){e==="dir"&&!C?this.dir="":super._attributeToProperty(e,C,r)}__subscribe(){a1.includes(this)||a1.push(this)}__unsubscribe(){a1.includes(this)&&a1.splice(a1.indexOf(this),1)}};window.Vaadin||(window.Vaadin={});window.Vaadin.registrations||(window.Vaadin.registrations=[]);window.Vaadin.developmentModeCallback||(window.Vaadin.developmentModeCallback={});window.Vaadin.developmentModeCallback["vaadin-usage-statistics"]=function(){l7()};var S3,d7=new Set,P=H=>class extends F(H){static _ensureRegistrations(){let{is:e}=this;if(e&&!d7.has(e)){window.Vaadin.registrations.push(this),d7.add(e);let C=window.Vaadin.developmentModeCallback;C&&(S3=g.debounce(S3,e5,()=>{C["vaadin-usage-statistics"]()}),t5(S3))}}constructor(){super(),document.doctype===null&&console.warn('Vaadin components require the "standards mode" declaration. Please add <!DOCTYPE html> to the HTML document.'),this.constructor._ensureRegistrations()}};var p7=new WeakMap;function V6(H,t){let e=t;for(;e;){if(p7.get(e)===H)return!0;e=Object.getPrototypeOf(e)}return!1}function R(H){return t=>{if(V6(H,t))return t;let e=H(t);return p7.set(e,H),e}}function E1(H,t){return H.split(".").reduce((e,C)=>e?e[C]:void 0,t)}function c7(H,t,e){let C=H.split("."),r=C.pop(),i=C.reduce((V,L)=>V[L],e);i[r]=t}var _3={},L6=/([A-Z])/gu;function A7(H){return _3[H]||(_3[H]=H.replace(L6,"-$1").toLowerCase()),_3[H]}function h7(H){return H[0].toUpperCase()+H.substring(1)}function Z3(H){let[t,e]=H.split("("),C=e.replace(")","").split(",").map(r=>r.trim());return{method:t,observerProps:C}}function y3(H,t){return Object.prototype.hasOwnProperty.call(H,t)||(H[t]=new Map(H[t])),H[t]}var o6=H=>{class t extends H{static enabledWarnings=[];static createProperty(C,r){[String,Boolean,Number,Array].includes(r)&&(r={type:r}),r?.reflectToAttribute&&(r.reflect=!0),super.createProperty(C,r)}static getOrCreateMap(C){return y3(this,C)}static finalize(){if(window.litIssuedWarnings&&(window.litIssuedWarnings.add("no-override-create-property"),window.litIssuedWarnings.add("no-override-get-property-descriptor")),super.finalize(),Array.isArray(this.observers)){let C=this.getOrCreateMap("__complexObservers");this.observers.forEach(r=>{let{method:i,observerProps:V}=Z3(r);C.set(i,V)})}}static addCheckedInitializer(C){super.addInitializer(r=>{r instanceof this&&C(r)})}static getPropertyDescriptor(C,r,i){let V=super.getPropertyDescriptor(C,r,i),L=V;if(this.getOrCreateMap("__propKeys").set(C,r),i.sync&&(L={get:V.get,set(o){let M=this[C];I2(o,M)&&(this[r]=o,this.requestUpdate(C,M,i),this.hasUpdated&&this.performUpdate())},configurable:!0,enumerable:!0}),i.readOnly){let o=L.set;this.addCheckedInitializer(M=>{M[`_set${h7(C)}`]=function(s){o.call(M,s)}}),L={get:L.get,set(){},configurable:!0,enumerable:!0}}if("value"in i&&this.addCheckedInitializer(o=>{let M=typeof i.value=="function"?i.value.call(o):i.value;i.readOnly?o[`_set${h7(C)}`](M):o[C]=M}),i.observer){let o=i.observer;this.getOrCreateMap("__observers").set(C,o),this.addCheckedInitializer(M=>{M[o]||console.warn(`observer method ${o} not defined`)})}if(i.notify){if(!this.__notifyProps)this.__notifyProps=new Set;else if(!this.hasOwnProperty("__notifyProps")){let o=this.__notifyProps;this.__notifyProps=new Set(o)}this.__notifyProps.add(C)}if(i.computed){let o=`__assignComputed${C}`,M=Z3(i.computed);this.prototype[o]=function(...s){this[C]=this[M.method](...s)},this.getOrCreateMap("__computedObservers").set(o,M.observerProps)}return i.attribute||(i.attribute=A7(C)),L}static get polylitConfig(){return{asyncFirstRender:!1}}connectedCallback(){super.connectedCallback();let{polylitConfig:C}=this.constructor;!this.hasUpdated&&!C.asyncFirstRender&&this.performUpdate()}firstUpdated(){super.firstUpdated(),this.$||(this.$={}),this.renderRoot.querySelectorAll("[id]").forEach(C=>{this.$[C.id]=C})}ready(){}willUpdate(C){this.constructor.__computedObservers&&this.__runComplexObservers(C,this.constructor.__computedObservers)}updated(C){let r=this.__isReadyInvoked;this.__isReadyInvoked=!0,this.constructor.__observers&&this.__runObservers(C,this.constructor.__observers),this.constructor.__complexObservers&&this.__runComplexObservers(C,this.constructor.__complexObservers),this.__dynamicPropertyObservers&&this.__runDynamicObservers(C,this.__dynamicPropertyObservers),this.__dynamicMethodObservers&&this.__runComplexObservers(C,this.__dynamicMethodObservers),this.constructor.__notifyProps&&this.__runNotifyProps(C,this.constructor.__notifyProps),r||this.ready()}setProperties(C){Object.entries(C).forEach(([r,i])=>{let V=this.constructor.__propKeys.get(r),L=this[V];this[V]=i,this.requestUpdate(r,L)}),this.hasUpdated&&this.performUpdate()}_createMethodObserver(C){let r=y3(this,"__dynamicMethodObservers"),{method:i,observerProps:V}=Z3(C);r.set(i,V)}_createPropertyObserver(C,r){y3(this,"__dynamicPropertyObservers").set(r,C)}__runComplexObservers(C,r){r.forEach((i,V)=>{i.some(L=>C.has(L))&&(this[V]?this[V](...i.map(L=>this[L])):console.warn(`observer method ${V} not defined`))})}__runDynamicObservers(C,r){r.forEach((i,V)=>{C.has(i)&&this[V]&&this[V](this[i],C.get(i))})}__runObservers(C,r){C.forEach((i,V)=>{let L=r.get(V);L!==void 0&&this[L]&&this[L](this[V],i)})}__runNotifyProps(C,r){C.forEach((i,V)=>{r.has(V)&&this.dispatchEvent(new CustomEvent(`${A7(V)}-changed`,{detail:{value:this[V]}}))})}_get(C,r){return E1(C,r)}_set(C,r,i){c7(C,r,i)}}return t},_=R(o6);var C1=class{constructor(t,e,C={}){this.target=t,this.callback=e,this.forceInitial=C.forceInitial,this._storedNodes=[],this._isSlot=t instanceof HTMLSlotElement,this._connected=!1,this._scheduled=!1,this._boundSchedule=()=>{this._schedule()},this.connect(),C.syncInitial?this.flush():this._schedule()}connect(){this.target.addEventListener("slotchange",this._boundSchedule),this._connected=!0}disconnect(){this.target.removeEventListener("slotchange",this._boundSchedule),this._connected=!1}_schedule(){this._scheduled||(this._scheduled=!0,queueMicrotask(()=>{this._scheduled&&this.flush()}))}flush(){this._connected&&(this._scheduled=!1,this._processNodes())}_collectNodes(){let t=this._isSlot?[this.target]:[...this.target.querySelectorAll("slot")];return[...new Set(t.flatMap(e=>e.assignedNodes({flatten:!0})))]}_groupNodesBySlot(t){let e=new Map;return t.forEach(C=>{let r=C.assignedSlot;e.set(r,e.get(r)??[]),e.get(r).push(C)}),e}_collectMovedNodes(t){let e=this._groupNodesBySlot(t),C=this._groupNodesBySlot(this._storedNodes),r=[];return e.forEach((i,V)=>{let L=C.get(V)||[];new Set(L).difference(new Set(i)).size>0||L.forEach((o,M)=>{i.indexOf(o)!==M&&r.push(o)})}),r}_processNodes(){let t=this._collectNodes(),e=t.filter(i=>!this._storedNodes.includes(i)),C=this._storedNodes.filter(i=>!t.includes(i)),r=this._collectMovedNodes(t);(e.length||C.length||r.length||this.forceInitial)&&this.callback({addedNodes:e,currentNodes:t,movedNodes:r,removedNodes:C}),this.forceInitial&&(this.forceInitial=!1),this._storedNodes=t}};function L5(H){try{CSS.registerProperty(H)}catch(t){if(t instanceof DOMException&&t.name==="InvalidModificationError")console.warn(`The CSS property ${H.name} has already been registered.`);else throw t}}var m7=(H,...t)=>{let e=document.createElement("style");e.id=H,e.textContent=t.map(C=>C.toString()).join(`
`),document.head.insertAdjacentElement("afterbegin",e)};var o5=class H extends EventTarget{#t;#r=new Set;#e;#C=!1;constructor(t){super(),this.#t=t,this.#e=new CSSStyleSheet}#i(t){let{propertyName:e}=t;this.#r.has(e)&&this.dispatchEvent(new CustomEvent("property-changed",{detail:{propertyName:e}}))}observe(t){this.connect(),!this.#r.has(t)&&(this.#r.add(t),this.#e.replaceSync(`
      :root::before, :host::before {
        content: '' !important;
        position: absolute !important;
        top: -9999px !important;
        left: -9999px !important;
        visibility: hidden !important;
        transition: 1ms allow-discrete step-end !important;
        transition-property: ${[...this.#r].join(", ")} !important;
      }
    `))}connect(){this.#C||(this.#t.adoptedStyleSheets.unshift(this.#e),this.#H.addEventListener("transitionstart",t=>this.#i(t)),this.#H.addEventListener("transitionend",t=>this.#i(t)),this.#C=!0)}disconnect(){this.#r.clear(),this.#t.adoptedStyleSheets=this.#t.adoptedStyleSheets.filter(t=>t!==this.#e),this.#H.removeEventListener("transitionstart",this.#i),this.#H.removeEventListener("transitionend",this.#i),this.#C=!1}get#H(){return this.#t.documentElement??this.#t.host}static for(t){return t.__cssPropertyObserver||=new H(t),t.__cssPropertyObserver}};var u7=new Set;function b3(H){u7.has(H)||(u7.add(H),console.warn(H))}var v7=new WeakMap;function x7(H){try{return H.media.mediaText}catch{return b3('[LumoInjector] Browser denied to access property "mediaText" for some CSS rules, so they were skipped.'),""}}function a6(H){try{return H.cssRules}catch{return b3('[LumoInjector] Browser denied to access property "cssRules" for some CSS stylesheets, so they were skipped.'),[]}}function f7(H,t={tags:new Map,modules:new Map}){for(let e of a6(H)){if(e instanceof CSSImportRule){let C=x7(e);C.startsWith("lumo_")?t.modules.set(C,[...e.styleSheet.cssRules]):f7(e.styleSheet,t);continue}if(e instanceof CSSMediaRule){let C=x7(e);C.startsWith("lumo_")&&t.modules.set(C,[...e.cssRules]);continue}if(e instanceof CSSStyleRule&&e.cssText.includes("-inject")){for(let C of e.style){let r=C.match(/^--_lumo-(.*)-inject-modules$/u)?.[1];if(!r)continue;let i=e.style.getPropertyValue(C);t.tags.set(r,i.split(",").map(V=>V.trim().replace(/'|"/gu,"")))}continue}}return t}function g7(H){let t=new Map,e=new Map;for(let C of H){let r=v7.get(C);r||(r=f7(C),v7.set(C,r)),t=new Map([...t,...r.tags]),e=new Map([...e,...r.modules])}return{tags:t,modules:e}}function w3(H){return`--_lumo-${H.is}-inject`}var a5=class{#t;#r;#e=new Map;#C=new Map;constructor(t=document){this.#t=t,this.handlePropertyChange=this.handlePropertyChange.bind(this),this.#r=o5.for(t),this.#r.addEventListener("property-changed",this.handlePropertyChange)}disconnect(){this.#r.removeEventListener("property-changed",this.handlePropertyChange),this.#e.clear(),this.#C.values().forEach(t=>t.forEach(q2))}forceUpdate(){for(let t of this.#e.keys())this.#H(t)}componentConnected(t){let{lumoInjector:e}=t.constructor,{is:C}=e;this.#C.set(C,this.#C.get(C)??new Set),this.#C.get(C).add(t);let r=this.#e.get(C);if(r){r.cssRules.length>0&&C3(t,r);return}this.#i(C);let i=w3(e);this.#r.observe(i)}componentDisconnected(t){let{is:e}=t.constructor.lumoInjector;this.#C.get(e)?.delete(t),q2(t)}handlePropertyChange(t){let{propertyName:e}=t.detail,C=e.match(/^--_lumo-(.*)-inject$/u)?.[1];C&&this.#H(C)}#i(t){this.#e.set(t,new CSSStyleSheet),this.#H(t)}#H(t){let{tags:e,modules:C}=g7(this.#V),r=(e.get(t)??[]).flatMap(V=>C.get(V)??[]).map(V=>V.cssText).join(`
`),i=this.#e.get(t);i.replaceSync(r),this.#C.get(t)?.forEach(V=>{r?C3(V,i):q2(V)})}get#V(){let t=new Set;for(let e of[this.#t,document])t=t.union(new Set(e.styleSheets)),t=t.union(new Set(e.adoptedStyleSheets));return[...t]}};var S7=new Set;function _7(H){let t=H.getRootNode();return t.host&&t.host.constructor.version?_7(t.host):t}var O=H=>class extends H{static finalize(){super.finalize();let e=w3(this.lumoInjector);this.is&&!S7.has(e)&&(S7.add(e),L5({name:e,syntax:"<number>",inherits:!0,initialValue:"0"}))}static get lumoInjector(){return{is:this.is,includeBaseStyles:!1}}connectedCallback(){super.connectedCallback();let e=_7(this);e.__lumoInjectorDisabled||this.isConnected&&(e.__lumoInjector||=new a5(e),this.__lumoInjector=e.__lumoInjector,this.__lumoInjector.componentConnected(this))}disconnectedCallback(){super.disconnectedCallback(),this.__lumoInjector&&(this.__lumoInjector.componentDisconnected(this),this.__lumoInjector=void 0)}};["--vaadin-text-color","--vaadin-text-color-disabled","--vaadin-text-color-secondary","--vaadin-border-color","--vaadin-border-color-secondary","--vaadin-background-color"].forEach(H=>{L5({name:H,syntax:"<color>",inherits:!0,initialValue:"transparent"})});m7("vaadin-base",m`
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
  `);var Z7=m`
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
`;var O3=class extends P(w(_(O(u)))){static get is(){return"vaadin-badge"}static get styles(){return[Z7,r5]}static get lumoInjector(){return{...super.lumoInjector,includeBaseStyles:!0}}static get properties(){return{number:{type:Number}}}render(){let t=(this._theme||"").split(" "),e=t.includes("icon-only"),C=t.includes("number-only"),r=t.includes("dot");return a`
      <div part="icon" class="${C5({"sr-only":C||r})}">
        <slot name="icon"></slot>
      </div>
      <div part="number" class="${C5({"sr-only":e||r})}">${this.number}</div>
      <div part="content" class="${C5({"sr-only":C||e||r})}">
        <slot></slot>
      </div>
    `}willUpdate(t){super.willUpdate(t),t.has("number")&&this.toggleAttribute("has-number",this.number!=null)}firstUpdated(){super.firstUpdated();let t=this.shadowRoot.querySelector("slot:not([name])");this.__slotObserver=new C1(t,({currentNodes:C})=>{this.toggleAttribute("has-content",C.filter(r=>!i5(r)).length>0)},{syncInitial:!0});let e=this.shadowRoot.querySelector('slot[name="icon"]');this.__iconSlotObserver=new C1(e,({currentNodes:C})=>{this.toggleAttribute("has-icon",C.length>0)},{syncInitial:!0})}};S(O3);var n6=0;function U1(){return n6++}var I=class extends EventTarget{static generateId(t,e="default"){return`${e}-${t.localName}-${U1()}`}constructor(t,e,C,r={}){super();let{initializer:i,multiple:V,observe:L,useUniqueId:o,uniqueIdPrefix:M}=r;this.host=t,this.slotName=e,this.tagName=C,this.observe=typeof L=="boolean"?L:!0,this.multiple=typeof V=="boolean"?V:!1,this.slotInitializer=i,V&&(this.nodes=[]),o&&(this.defaultId=this.constructor.generateId(t,M||e))}hostConnected(){this.initialized||(this.multiple?this.initMultiple():this.initSingle(),this.observe&&this.observeSlot(),this.initialized=!0)}initSingle(){let t=this.getSlotChild();t?(this.node=t,this.initAddedNode(t)):(t=this.attachDefaultNode(),this.initNode(t))}initMultiple(){let t=this.getSlotChildren();if(t.length===0){let e=this.attachDefaultNode();e&&(this.nodes=[e],this.initNode(e))}else this.nodes=t,t.forEach(e=>{this.initAddedNode(e)})}attachDefaultNode(){let{host:t,slotName:e,tagName:C}=this,r=this.defaultNode;return!r&&C&&(r=document.createElement(C),r instanceof Element&&(e!==""&&r.setAttribute("slot",e),this.defaultNode=r)),r&&(this.node=r,t.appendChild(r)),r}getSlotChildren(){let{slotName:t}=this;return Array.from(this.host.childNodes).filter(e=>e.nodeType===Node.ELEMENT_NODE&&e.hasAttribute("data-slot-ignore")?!1:e.nodeType===Node.ELEMENT_NODE&&e.slot===t||e.nodeType===Node.TEXT_NODE&&e.textContent.trim()&&t==="")}getSlotChild(){return this.getSlotChildren()[0]}initNode(t){let{slotInitializer:e}=this;e&&e(t,this.host)}initCustomNode(t){}teardownNode(t){}initAddedNode(t){t!==this.defaultNode&&(this.initCustomNode(t),this.initNode(t))}observeSlot(){let{slotName:t}=this,e=t===""?"slot:not([name])":`slot[name=${t}]`,C=this.host.shadowRoot.querySelector(e);this.__slotObserver=new C1(C,({addedNodes:r,removedNodes:i})=>{let V=this.multiple?this.nodes:[this.node],L=r.filter(o=>!i5(o)&&!V.includes(o)&&!(o.nodeType===Node.ELEMENT_NODE&&o.hasAttribute("data-slot-ignore")));i.length&&(this.nodes=V.filter(o=>!i.includes(o)),i.forEach(o=>{this.teardownNode(o)})),L?.length>0&&(this.multiple?(this.defaultNode&&this.defaultNode.remove(),this.nodes=[...V,...L].filter(o=>o!==this.defaultNode),L.forEach(o=>{this.initAddedNode(o)})):(this.node&&this.node.remove(),this.node=L[0],this.initAddedNode(this.node)))})}};var N=class extends I{constructor(t){super(t,"tooltip"),this.setTarget(t),this.__onContentChange=this.__onContentChange.bind(this)}initCustomNode(t){t.target=this.target,this.ariaTarget!==void 0&&(t.ariaTarget=this.ariaTarget),this.context!==void 0&&(t.context=this.context),this.manual!==void 0&&(t.manual=this.manual),this.position!==void 0&&(t._position=this.position),this.shouldShow!==void 0&&(t.shouldShow=this.shouldShow),this.manual||this.host.setAttribute("has-tooltip",""),this.__notifyChange(t),t.addEventListener("content-changed",this.__onContentChange)}teardownNode(t){this.manual||this.host.removeAttribute("has-tooltip"),t.removeEventListener("content-changed",this.__onContentChange),this.__notifyChange(null)}setAriaTarget(t){this.ariaTarget=t;let e=this.node;e&&(e.ariaTarget=t)}setContext(t){this.context=t;let e=this.node;e&&(e.context=t)}setManual(t){this.manual=t;let e=this.node;e&&(e.manual=t)}setPosition(t){this.position=t;let e=this.node;e&&(e._position=t)}setShouldShow(t){this.shouldShow=t;let e=this.node;e&&(e.shouldShow=t)}setTarget(t){this.target=t;let e=this.node;e&&(e.target=t)}open(t){let e=this.node;e?.isConnected&&e._stateController.open(t)}close(t){let e=this.node;e&&e._stateController.close(t)}__onContentChange(t){this.__notifyChange(t.target)}__notifyChange(t){this.dispatchEvent(new CustomEvent("tooltip-changed",{detail:{node:t}}))}};var y7=m`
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
`;var s6=!1,M6=H=>H,P3=typeof document.head.style.touchAction=="string",T3="__polymerGestures",k3="__polymerGesturesHandled",R3="__polymerGesturesTouchAction",b7=25,w7=5,l6=2,d6=["mousedown","mousemove","mouseup","click"],p6=[0,1,4,2],c6=(function(){try{return new MouseEvent("test",{buttons:1}).buttons===1}catch{return!1}})();function B3(H){return d6.indexOf(H)>-1}var E7=!1;(function(){try{let H=Object.defineProperty({},"passive",{get(){E7=!0}});window.addEventListener("test",null,H),window.removeEventListener("test",null,H)}catch{}})();function A6(H){if(!(B3(H)||H==="touchend")&&P3&&E7&&s6)return{passive:!0}}var h6=navigator.userAgent.match(/iP(?:[oa]d|hone)|Android/u),m6={button:!0,command:!0,fieldset:!0,input:!0,keygen:!0,optgroup:!0,option:!0,select:!0,textarea:!0};function R1(H){let t=H.type;if(!B3(t))return!1;if(t==="mousemove"){let C=H.buttons??1;return H instanceof window.MouseEvent&&!c6&&(C=p6[H.which]||0),!!(C&1)}return(H.button??0)===0}function u6(H){if(H.type==="click"){if(H.detail===0)return!0;let t=p1(H);if(!t.nodeType||t.nodeType!==Node.ELEMENT_NODE)return!0;let e=t.getBoundingClientRect(),C=H.pageX,r=H.pageY;return!(C>=e.left&&C<=e.right&&r>=e.top&&r<=e.bottom)}return!1}var n1={mouse:{target:null,mouseIgnoreJob:null},touch:{x:0,y:0,id:-1,scrollDecided:!1}};function v6(H){let t="auto",e=R7(H);for(let C=0,r;C<e.length;C++)if(r=e[C],r[R3]){t=r[R3];break}return t}function T7(H,t,e){H.movefn=t,H.upfn=e,document.addEventListener("mousemove",t),document.addEventListener("mouseup",e)}function G1(H){document.removeEventListener("mousemove",H.movefn),document.removeEventListener("mouseup",H.upfn),H.movefn=null,H.upfn=null}var R7=window.ShadyDOM&&window.ShadyDOM.noPatch?window.ShadyDOM.composedPath:H=>H.composedPath&&H.composedPath()||[],F3={},T1=[];function x6(H,t){let e=document.elementFromPoint(H,t),C=e;for(;C?.shadowRoot&&!window.ShadyDOM;){let r=C;if(C=C.shadowRoot.elementFromPoint(H,t),r===C)break;C&&(e=C)}return e}function p1(H){let t=R7(H);return t.length>0?t[0]:H.target}function f6(H){let t=H.type,C=H.currentTarget[T3];if(!C)return;let r=C[t];if(!r)return;if(!H[k3]&&(H[k3]={},t.startsWith("touch"))){let V=H.changedTouches[0];if(t==="touchstart"&&H.touches.length===1&&(n1.touch.id=V.identifier),n1.touch.id!==V.identifier)return;P3||(t==="touchstart"||t==="touchmove")&&g6(H)}let i=H[k3];if(!i.skip){for(let V=0,L;V<T1.length;V++)L=T1[V],r[L.name]&&!i[L.name]&&L.flow&&L.flow.start.indexOf(H.type)>-1&&L.reset&&L.reset();for(let V=0,L;V<T1.length;V++)L=T1[V],r[L.name]&&!i[L.name]&&(i[L.name]=!0,L[t](H))}}function g6(H){let t=H.changedTouches[0],e=H.type;if(e==="touchstart")n1.touch.x=t.clientX,n1.touch.y=t.clientY,n1.touch.scrollDecided=!1;else if(e==="touchmove"){if(n1.touch.scrollDecided)return;n1.touch.scrollDecided=!0;let C=v6(H),r=!1,i=Math.abs(n1.touch.x-t.clientX),V=Math.abs(n1.touch.y-t.clientY);H.cancelable&&(C==="none"?r=!0:C==="pan-x"?r=V>i:C==="pan-y"&&(r=i>V)),r?H.preventDefault():n5("track")}}function P1(H,t,e){return F3[t]?(S6(H,t,e),!0):!1}function S6(H,t,e){let C=F3[t],r=C.deps,i=C.name,V=H[T3];V||(H[T3]=V={});for(let L=0,o,M;L<r.length;L++)o=r[L],!(h6&&B3(o)&&o!=="click")&&(M=V[o],M||(V[o]=M={_count:0}),M._count===0&&H.addEventListener(o,f6,A6(o)),M[i]=(M[i]||0)+1,M._count=(M._count||0)+1);H.addEventListener(t,e),C.touchAction&&s5(H,C.touchAction)}function I3(H){T1.push(H),H.emits.forEach(t=>{F3[t]=H})}function _6(H){for(let t=0,e;t<T1.length;t++){e=T1[t];for(let C=0,r;C<e.emits.length;C++)if(r=e.emits[C],r===H)return e}return null}function s5(H,t){P3&&H instanceof HTMLElement&&T.run(()=>{H.style.touchAction=t}),H[R3]=t}function $3(H,t,e){let C=new Event(t,{bubbles:!0,cancelable:!0,composed:!0});if(C.detail=e,M6(H).dispatchEvent(C),C.defaultPrevented){let r=e.preventer||e.sourceEvent;r?.preventDefault&&r.preventDefault()}}function n5(H){let t=_6(H);t.info&&(t.info.prevent=!0)}I3({name:"downup",deps:["mousedown","touchstart","touchend"],flow:{start:["mousedown","touchstart"],end:["mouseup","touchend"]},emits:["down","up"],info:{movefn:null,upfn:null},reset(){G1(this.info)},mousedown(H){if(!R1(H))return;let t=p1(H),e=this,C=i=>{R1(i)||(x2("up",t,i),G1(e.info))},r=i=>{R1(i)&&x2("up",t,i),G1(e.info)};T7(this.info,C,r),x2("down",t,H)},touchstart(H){x2("down",p1(H),H.changedTouches[0],H)},touchend(H){x2("up",p1(H),H.changedTouches[0],H)}});function x2(H,t,e,C){t&&$3(t,H,{x:e.clientX,y:e.clientY,sourceEvent:e,preventer:C,prevent(r){return n5(r)}})}I3({name:"track",touchAction:"none",deps:["mousedown","touchstart","touchmove","touchend"],flow:{start:["mousedown","touchstart"],end:["mouseup","touchend"]},emits:["track"],info:{x:0,y:0,state:"start",started:!1,moves:[],addMove(H){this.moves.length>l6&&this.moves.shift(),this.moves.push(H)},movefn:null,upfn:null,prevent:!1},reset(){this.info.state="start",this.info.started=!1,this.info.moves=[],this.info.x=0,this.info.y=0,this.info.prevent=!1,G1(this.info)},mousedown(H){if(!R1(H))return;let t=p1(H),e=this,C=i=>{let V=i.clientX,L=i.clientY;O7(e.info,V,L)&&(e.info.state=e.info.started?i.type==="mouseup"?"end":"track":"start",e.info.state==="start"&&n5("tap"),e.info.addMove({x:V,y:L}),R1(i)||(e.info.state="end",G1(e.info)),t&&E3(e.info,t,i),e.info.started=!0)},r=i=>{e.info.started&&C(i),G1(e.info)};T7(this.info,C,r),this.info.x=H.clientX,this.info.y=H.clientY},touchstart(H){let t=H.changedTouches[0];this.info.x=t.clientX,this.info.y=t.clientY},touchmove(H){let t=p1(H),e=H.changedTouches[0],C=e.clientX,r=e.clientY;O7(this.info,C,r)&&(this.info.state==="start"&&n5("tap"),this.info.addMove({x:C,y:r}),E3(this.info,t,e),this.info.state="track",this.info.started=!0)},touchend(H){let t=p1(H),e=H.changedTouches[0];this.info.started&&(this.info.state="end",this.info.addMove({x:e.clientX,y:e.clientY}),E3(this.info,t,e))}});function O7(H,t,e){if(H.prevent)return!1;if(H.started)return!0;let C=Math.abs(H.x-t),r=Math.abs(H.y-e);return C>=w7||r>=w7}function E3(H,t,e){if(!t)return;let C=H.moves[H.moves.length-2],r=H.moves[H.moves.length-1],i=r.x-H.x,V=r.y-H.y,L,o=0;C&&(L=r.x-C.x,o=r.y-C.y),$3(t,"track",{state:H.state,x:e.clientX,y:e.clientY,dx:i,dy:V,ddx:L,ddy:o,sourceEvent:e,hover(){return x6(e.clientX,e.clientY)}})}I3({name:"tap",deps:["mousedown","click","touchstart","touchend"],flow:{start:["mousedown","touchstart"],end:["click","touchend"]},emits:["tap"],info:{x:NaN,y:NaN,prevent:!1},reset(){this.info.x=NaN,this.info.y=NaN,this.info.prevent=!1},mousedown(H){R1(H)&&(this.info.x=H.clientX,this.info.y=H.clientY)},click(H){R1(H)&&k7(this.info,H)},touchstart(H){let t=H.changedTouches[0];this.info.x=t.clientX,this.info.y=t.clientY},touchend(H){k7(this.info,H.changedTouches[0],H)}});function k7(H,t,e){let C=Math.abs(t.clientX-H.x),r=Math.abs(t.clientY-H.y),i=p1(e||t);!i||m6[i.localName]&&i.hasAttribute("disabled")||(isNaN(C)||isNaN(r)||C<=b7&&r<=b7||u6(t))&&(H.prevent||$3(i,"tap",{x:t.clientX,y:t.clientY,sourceEvent:t,preventer:e}))}var Z6=H=>class extends H{static get properties(){return{disabled:{type:Boolean,value:!1,observer:"_disabledChanged",reflectToAttribute:!0,sync:!0}}}_disabledChanged(e){this._setAriaDisabled(e)}_setAriaDisabled(e){e?this.setAttribute("aria-disabled","true"):this.removeAttribute("aria-disabled")}click(){this.disabled||super.click()}},q1=R(Z6);var y6=H=>class extends H{ready(){super.ready(),this.addEventListener("keydown",e=>{this._onKeyDown(e)}),this.addEventListener("keyup",e=>{this._onKeyUp(e)})}_onKeyDown(e){switch(e.key){case"Enter":this._onEnter(e);break;case"Escape":this._onEscape(e);break;default:break}}_onKeyUp(e){}_onEnter(e){}_onEscape(e){}},i1=R(y6);var j1=H=>class extends q1(i1(H)){get _activeKeys(){return[" "]}ready(){super.ready(),P1(this,"down",e=>{this._shouldSetActive(e)&&this._setActive(!0)}),P1(this,"up",()=>{this._setActive(!1)})}disconnectedCallback(){super.disconnectedCallback(),this._setActive(!1)}_shouldSetActive(e){return!this.disabled}_onKeyDown(e){super._onKeyDown(e),this._shouldSetActive(e)&&this._activeKeys.includes(e.key)&&(this._setActive(!0),document.addEventListener("keyup",C=>{this._activeKeys.includes(C.key)&&this._setActive(!1)},{once:!0}))}_setActive(e){this.toggleAttribute("active",e)}};var N3=!1;window.addEventListener("keydown",()=>{N3=!0},{capture:!0});window.addEventListener("mousedown",()=>{N3=!1},{capture:!0});function c1(){let H=document.activeElement||document.body;for(;H.shadowRoot&&H.shadowRoot.activeElement;)H=H.shadowRoot.activeElement;return H}function Q(){return N3}function P7(H){let t=H.style;if(t.visibility==="hidden"||t.display==="none")return!0;let e=window.getComputedStyle(H);return e.visibility==="hidden"||e.display==="none"}function b6(H,t){let e=Math.max(H.tabIndex,0),C=Math.max(t.tabIndex,0);return e===0||C===0?C>e:e>C}function w6(H,t){let e=[];for(;H.length>0&&t.length>0;)b6(H[0],t[0])?e.push(t.shift()):e.push(H.shift());return e.concat(H,t)}function D3(H){let t=H.length;if(t<2)return H;let e=Math.ceil(t/2),C=D3(H.slice(0,e)),r=D3(H.slice(e));return w6(C,r)}function s1(H){return H.checkVisibility?!H.checkVisibility({visibilityProperty:!0}):H.offsetParent===null&&H.clientWidth===0&&H.clientHeight===0?!0:P7(H)}function z3(H){return H.matches('[tabindex="-1"]')?!1:H.matches("input, select, textarea, button, object")?H.matches(":not([disabled])"):H.matches("a[href], area[href], iframe, [tabindex], [contentEditable]")}function J(H){return H.getRootNode().activeElement===H}function O6(H){if(!z3(H))return-1;let t=H.getAttribute("tabindex")||0;return Number(t)}function B7(H,t){if(H.nodeType!==Node.ELEMENT_NODE||P7(H))return!1;let e=H,C=O6(e),r=C>0;C>=0&&t.push(e);let i=[];return e.localName==="slot"?i=e.assignedNodes({flatten:!0}):i=(e.shadowRoot||e).children,[...i].forEach(V=>{r=B7(V,t)||r}),r}function f2(H){let t=[];return B7(H,t)?D3(t):t}var k6=H=>class extends H{get _keyboardActive(){return Q()}ready(){this.addEventListener("focusin",e=>{this._shouldSetFocus(e)&&this._setFocused(!0)}),this.addEventListener("focusout",e=>{this._shouldRemoveFocus(e)&&this._setFocused(!1)}),super.ready()}disconnectedCallback(){super.disconnectedCallback(),this.hasAttribute("focused")&&this._setFocused(!1)}focus(e){super.focus(e),e?.focusVisible!==!1&&this.setAttribute("focus-ring","")}_setFocused(e){this.toggleAttribute("focused",e),this.toggleAttribute("focus-ring",e&&this._keyboardActive)}_shouldSetFocus(e){return!0}_shouldRemoveFocus(e){return!0}},K1=R(k6);var Q1=H=>class extends q1(H){static get properties(){return{tabindex:{type:Number,reflectToAttribute:!0,observer:"_tabindexChanged",sync:!0},_lastTabIndex:{type:Number}}}_disabledChanged(e,C){super._disabledChanged(e,C),!this.__shouldAllowFocusWhenDisabled()&&(e?(this.tabindex!==void 0&&(this._lastTabIndex=this.tabindex),this.setAttribute("tabindex","-1")):C&&(this._lastTabIndex!==void 0?this.setAttribute("tabindex",this._lastTabIndex):this.tabindex=void 0))}_tabindexChanged(e){this.__shouldAllowFocusWhenDisabled()||this.disabled&&e!==-1&&(this._lastTabIndex=e,this.setAttribute("tabindex","-1"))}focus(e){(!this.disabled||this.__shouldAllowFocusWhenDisabled())&&super.focus(e)}__shouldAllowFocusWhenDisabled(){return!1}};var E6=["mousedown","mouseup","click","dblclick","keypress","keydown","keyup"],J1=H=>class extends j1(Q1(K1(H))){constructor(){super(),this.__onInteractionEvent=this.__onInteractionEvent.bind(this),E6.forEach(e=>{this.addEventListener(e,this.__onInteractionEvent,!0)}),this.tabindex=0}get _activeKeys(){return["Enter"," "]}ready(){super.ready(),this.hasAttribute("role")||this.setAttribute("role","button"),this.__shouldAllowFocusWhenDisabled()&&this.style.setProperty("--_vaadin-button-disabled-pointer-events","auto")}_onKeyDown(e){super._onKeyDown(e),!(e.altKey||e.shiftKey||e.ctrlKey||e.metaKey)&&this._activeKeys.includes(e.key)&&(e.preventDefault(),this.click())}__onInteractionEvent(e){this.__shouldSuppressInteractionEvent(e)&&e.stopImmediatePropagation()}__shouldSuppressInteractionEvent(e){return this.disabled}};var W3=class extends J1(P(w(_(O(u))))){static get is(){return"vaadin-button"}static get styles(){return y7}static get properties(){return{disabled:{type:Boolean,value:!1,observer:"_disabledChanged",reflectToAttribute:!0,sync:!0}}}render(){return a`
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
    `}ready(){super.ready(),this._tooltipController=new N(this),this.addController(this._tooltipController)}__shouldAllowFocusWhenDisabled(){return window.Vaadin.featureFlags.accessibleDisabledButtons}};S(W3);var F7=(H,t=H)=>m`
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

  [part='${v(H)}'],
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

  [part='${v(H)}'],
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
  [part='${v(H)}'] {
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
  :host([focus-ring]) [part='${v(H)}'] {
    outline: var(--vaadin-focus-ring-width) solid var(--vaadin-focus-ring-color);
    outline-offset: calc(var(--_border-width) * -1);
  }

  :host([focus-ring]:is([checked], [indeterminate])) [part='${v(H)}'] {
    outline-offset: 1px;
  }

  :host([readonly][focus-ring]) [part='${v(H)}'] {
    --vaadin-${v(t)}-border-color: transparent;
    outline-offset: calc(var(--_border-width) * -1);
    outline-style: dashed;
  }

  /* Checked indicator (checkmark, dot) */
  [part='${v(H)}']::after {
    content: '\\2003' / '';
    background: currentColor;
    border-radius: inherit;
    display: flex;
    align-items: center;
    --_filter: var(--vaadin-${v(t)}-marker-color, saturate(0) invert(1) hue-rotate(180deg) contrast(100) brightness(100));
    filter: var(--_filter);
  }

  :host(:not([checked], [indeterminate])) [part='${v(H)}']::after {
    opacity: 0;
  }

  @media (forced-colors: active) {
    :host(:is([checked], [indeterminate])) {
      --vaadin-${v(t)}-border-color: CanvasText !important;
    }

    :host(:is([checked], [indeterminate])) [part='${v(H)}'] {
      background: SelectedItem !important;
    }

    :host(:is([checked], [indeterminate])) [part='${v(H)}']::after {
      background: SelectedItemText !important;
    }

    :host([readonly]) [part='${v(H)}']::after {
      background: CanvasText !important;
    }

    :host([disabled]) {
      --vaadin-${v(t)}-border-color: GrayText !important;
    }

    :host([disabled]) [part='${v(H)}']::after {
      background: GrayText !important;
    }
  }
`;var M5=m`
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
`;var T6=m`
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
`,I7=[M5,F7("checkbox"),T6];var R6=H=>class extends K1(Q1(H)){static get properties(){return{autofocus:{type:Boolean},focusElement:{type:Object,readOnly:!0,observer:"_focusElementChanged",sync:!0},_lastTabIndex:{value:0}}}constructor(){super(),this._boundOnBlur=this._onBlur.bind(this),this._boundOnFocus=this._onFocus.bind(this)}ready(){super.ready(),this.autofocus&&!this.disabled&&requestAnimationFrame(()=>{this.focus()})}focus(e){this.focusElement&&!this.disabled&&(this.focusElement.focus(),e?.focusVisible!==!1&&this.setAttribute("focus-ring",""))}blur(){this.focusElement&&this.focusElement.blur()}click(){this.focusElement&&!this.disabled&&this.focusElement.click()}_focusElementChanged(e,C){e?(e.disabled=this.disabled,this._addFocusListeners(e),this.__forwardTabIndex(this.tabindex)):C&&this._removeFocusListeners(C)}_addFocusListeners(e){e.addEventListener("blur",this._boundOnBlur),e.addEventListener("focus",this._boundOnFocus)}_removeFocusListeners(e){e.removeEventListener("blur",this._boundOnBlur),e.removeEventListener("focus",this._boundOnFocus)}_onFocus(e){e.stopPropagation(),this.dispatchEvent(new Event("focus"))}_onBlur(e){e.stopPropagation(),this.dispatchEvent(new Event("blur"))}_shouldSetFocus(e){return e.target===this.focusElement}_shouldRemoveFocus(e){return e.target===this.focusElement}_disabledChanged(e,C){super._disabledChanged(e,C),this.focusElement&&(this.focusElement.disabled=e),e&&this.blur()}_tabindexChanged(e){this.__forwardTabIndex(e)}__forwardTabIndex(e){e!==void 0&&this.focusElement&&(this.focusElement.tabIndex=e,e!==-1&&(this.tabindex=void 0)),this.disabled&&e&&(e!==-1&&(this._lastTabIndex=e),this.tabindex=void 0),e===void 0&&this.hasAttribute("tabindex")&&this.removeAttribute("tabindex")}},A1=R(R6);var U3=new WeakMap;function P6(H){return U3.has(H)||U3.set(H,new Set),U3.get(H)}function B6(H,t){let e=document.createElement("style");e.textContent=H,t===document?document.head.appendChild(e):t.insertBefore(e,t.firstChild)}var F6=H=>class extends H{get slotStyles(){return[]}connectedCallback(){super.connectedCallback(),this.__applySlotStyles()}__applySlotStyles(){let e=this.getRootNode(),C=P6(e);this.slotStyles.forEach(r=>{C.has(r)||(B6(r,e),C.add(r))})}},l5=R(F6);var I6=H=>class extends H{static get properties(){return{stateTarget:{type:Object,observer:"_stateTargetChanged"}}}static get delegateAttrs(){return[]}static get delegateProps(){return[]}ready(){super.ready(),this._createDelegateAttrsObserver(),this._createDelegatePropsObserver()}_stateTargetChanged(e){e&&(this._ensureAttrsDelegated(),this._ensurePropsDelegated())}_createDelegateAttrsObserver(){this._createMethodObserver(`_delegateAttrsChanged(${this.constructor.delegateAttrs.join(", ")})`)}_createDelegatePropsObserver(){this._createMethodObserver(`_delegatePropsChanged(${this.constructor.delegateProps.join(", ")})`)}_ensureAttrsDelegated(){this.constructor.delegateAttrs.forEach(e=>{this._delegateAttribute(e,this[e])})}_ensurePropsDelegated(){this.constructor.delegateProps.forEach(e=>{this._delegateProperty(e,this[e])})}_delegateAttrsChanged(...e){this.constructor.delegateAttrs.forEach((C,r)=>{this._delegateAttribute(C,e[r])})}_delegatePropsChanged(...e){this.constructor.delegateProps.forEach((C,r)=>{this._delegateProperty(C,e[r])})}_delegateAttribute(e,C){this.stateTarget&&(e==="invalid"&&this._delegateAttribute("aria-invalid",C?"true":!1),typeof C=="boolean"?this.stateTarget.toggleAttribute(e,C):C?this.stateTarget.setAttribute(e,C):this.stateTarget.removeAttribute(e))}_delegateProperty(e,C){this.stateTarget&&(this.stateTarget[e]=C)}},h1=R(I6);var $6=H=>class extends H{static get properties(){return{inputElement:{type:Object,readOnly:!0,observer:"_inputElementChanged",sync:!0},type:{type:String,readOnly:!0},value:{type:String,value:"",observer:"_valueChanged",notify:!0,sync:!0}}}constructor(){super(),this._boundOnInput=this._onInput.bind(this),this._boundOnChange=this._onChange.bind(this)}get _hasValue(){return this.value!=null&&this.value!==""}get _inputElementValueProperty(){return"value"}get _inputElementValue(){return this.inputElement?this.inputElement[this._inputElementValueProperty]:void 0}set _inputElementValue(e){this.inputElement&&(this.inputElement[this._inputElementValueProperty]=e)}clear(){this.value="",this._inputElementValue=""}_addInputListeners(e){e.addEventListener("input",this._boundOnInput),e.addEventListener("change",this._boundOnChange)}_removeInputListeners(e){e.removeEventListener("input",this._boundOnInput),e.removeEventListener("change",this._boundOnChange)}_forwardInputValue(e){this.inputElement&&(this._inputElementValue=e??"")}_inputElementChanged(e,C){e?this._addInputListeners(e):C&&this._removeInputListeners(C)}_onInput(e){let C=e.composedPath()[0];this.__userInput=e.isTrusted,this.value=C.value,this.__userInput=!1}_onChange(e){}_toggleHasValue(e){this.toggleAttribute("has-value",e)}_valueChanged(e,C){this._toggleHasValue(this._hasValue),!(e===""&&C===void 0)&&(this.__userInput||this._forwardInputValue(e))}},X1=R($6);var $7=H=>class extends h1(q1(X1(H))){static get properties(){return{checked:{type:Boolean,value:!1,notify:!0,reflectToAttribute:!0,sync:!0}}}static get delegateProps(){return[...super.delegateProps,"checked"]}_onChange(e){let C=e.target;this._toggleChecked(C.checked)}_toggleChecked(e){this.checked=e}};var G3=new Map;function q3(H){return G3.has(H)||G3.set(H,new WeakMap),G3.get(H)}function D7(H,t){H&&H.removeAttribute(t)}function N7(H,t){if(!H||!t)return;let e=q3(t);if(e.has(H))return;let C=H5(H.getAttribute(t));e.set(H,new Set(C))}function z7(H,t){if(!H||!t)return;let e=q3(t),C=e.get(H);!C||C.size===0?H.removeAttribute(t):v3(H,t,v2(C)),e.delete(H)}function m1(H,t,e={newId:null,oldId:null,fromUser:!1}){if(!H||!t)return;let{newId:C,oldId:r,fromUser:i}=e,V=q3(t),L=V.get(H);if(!i&&L){r&&L.delete(r),C&&L.add(C);return}i&&(L?C||V.delete(H):N7(H,t),D7(H,t)),s7(H,t,r);let o=C||v2(L);o&&v3(H,t,o)}function W7(H,t){N7(H,t),D7(H,t)}var d5=class{constructor(t){this.host=t,this.__required=!1}setTarget(t){this.__target=t,this.__setAriaRequiredAttribute(this.__required),this.__setLabelIdToAriaAttribute(this.__labelId,this.__labelId),this.__labelIdFromUser!=null&&this.__setLabelIdToAriaAttribute(this.__labelIdFromUser,this.__labelIdFromUser,!0),this.__setErrorIdToAriaAttribute(this.__errorId),this.__setHelperIdToAriaAttribute(this.__helperId),this.setAriaLabel(this.__label)}setRequired(t){this.__setAriaRequiredAttribute(t),this.__required=t}setAriaLabel(t){this.__setAriaLabelToAttribute(t),this.__label=t}setLabelId(t,e=!1){let C=e?this.__labelIdFromUser:this.__labelId;this.__setLabelIdToAriaAttribute(t,C,e),e?this.__labelIdFromUser=t:this.__labelId=t}setErrorId(t){this.__setErrorIdToAriaAttribute(t,this.__errorId),this.__errorId=t}setHelperId(t){this.__setHelperIdToAriaAttribute(t,this.__helperId),this.__helperId=t}__setAriaLabelToAttribute(t){this.__target&&(t?(W7(this.__target,"aria-labelledby"),this.__target.setAttribute("aria-label",t)):this.__label&&(z7(this.__target,"aria-labelledby"),this.__target.removeAttribute("aria-label")))}__setLabelIdToAriaAttribute(t,e,C){m1(this.__target,"aria-labelledby",{newId:t,oldId:e,fromUser:C})}__setErrorIdToAriaAttribute(t,e){m1(this.__target,"aria-describedby",{newId:t,oldId:e,fromUser:!1})}__setHelperIdToAriaAttribute(t,e){m1(this.__target,"aria-describedby",{newId:t,oldId:e,fromUser:!1})}__setAriaRequiredAttribute(t){this.__target&&(["input","textarea"].includes(this.__target.localName)||(t?this.__target.setAttribute("aria-required","true"):this.__target.removeAttribute("aria-required")))}};var r1=document.createElement("div");r1.style.position="fixed";r1.style.clip="rect(0px, 0px, 0px, 0px)";r1.setAttribute("aria-live","polite");document.body.appendChild(r1);var p5;function U7(H,t={}){let e=t.mode||"polite",C=t.timeout??150;e==="alert"?(r1.removeAttribute("aria-live"),r1.removeAttribute("role"),p5=g.debounce(p5,t1,()=>{r1.setAttribute("role","alert")})):(p5&&p5.cancel(),r1.removeAttribute("role"),r1.setAttribute("aria-live",e)),r1.textContent="",setTimeout(()=>{r1.textContent=H},C)}var e1=class extends I{constructor(t,e,C,r={}){super(t,e,C,{...r,useUniqueId:!0})}initCustomNode(t){this.__updateNodeId(t),this.__notifyChange(t)}teardownNode(t){let e=this.getSlotChild();e&&e!==this.defaultNode?this.__notifyChange(e):(this.restoreDefaultNode(),this.updateDefaultNode(this.node))}attachDefaultNode(){let t=super.attachDefaultNode();return t&&this.__updateNodeId(t),t}restoreDefaultNode(){}updateDefaultNode(t){this.__notifyChange(t)}observeNode(t){this.__nodeObserver&&this.__nodeObserver.disconnect(),this.__nodeObserver=new MutationObserver(e=>{e.forEach(C=>{let r=C.target,i=r===this.node;C.type==="attributes"?i&&this.__updateNodeId(r):(i||r.parentElement===this.node)&&this.__notifyChange(this.node)})}),this.__nodeObserver.observe(t,{attributes:!0,attributeFilter:["id"],childList:!0,subtree:!0,characterData:!0})}__hasContent(t){return t?t.nodeType===Node.ELEMENT_NODE&&(customElements.get(t.localName)||t.children.length>0)||t.textContent&&t.textContent.trim()!=="":!1}__notifyChange(t){this.dispatchEvent(new CustomEvent("slot-content-changed",{detail:{hasContent:this.__hasContent(t),node:t}}))}__updateNodeId(t){let e=!this.nodes||t===this.nodes[0];t.nodeType===Node.ELEMENT_NODE&&(!this.multiple||e)&&!t.id&&(t.id=this.defaultId)}};var c5=class extends e1{constructor(t){super(t,"error-message","div")}setErrorMessage(t){this.errorMessage=t,this.updateDefaultNode(this.node)}setInvalid(t){this.invalid=t,this.updateDefaultNode(this.node)}initAddedNode(t){t!==this.defaultNode&&this.initCustomNode(t)}initNode(t){this.updateDefaultNode(t)}initCustomNode(t){t.textContent&&!this.errorMessage&&(this.errorMessage=t.textContent.trim()),super.initCustomNode(t)}restoreDefaultNode(){this.attachDefaultNode()}updateDefaultNode(t){let{errorMessage:e,invalid:C}=this,r=!!(C&&e&&e.trim()!=="");t&&(t.textContent=r?e:"",t.hidden=!r,r&&U7(e,{mode:"assertive"})),super.updateDefaultNode(t)}};var A5=class extends e1{constructor(t){super(t,"helper",null)}setHelperText(t){this.helperText=t,this.getSlotChild()||this.restoreDefaultNode(),this.node===this.defaultNode&&this.updateDefaultNode(this.node)}restoreDefaultNode(){let{helperText:t}=this;if(t&&t.trim()!==""){this.tagName="div";let e=this.attachDefaultNode();this.observeNode(e)}}updateDefaultNode(t){t&&(t.textContent=this.helperText),super.updateDefaultNode(t)}initCustomNode(t){super.initCustomNode(t),this.observeNode(t)}};var Y1=class extends e1{constructor(t){super(t,"label","label")}setLabel(t){this.label=t,this.getSlotChild()||this.restoreDefaultNode(),this.node===this.defaultNode&&this.updateDefaultNode(this.node)}restoreDefaultNode(){let{label:t}=this;if(t&&t.trim()!==""){let e=this.attachDefaultNode();this.observeNode(e)}}updateDefaultNode(t){t&&(t.textContent=this.label),super.updateDefaultNode(t)}initCustomNode(t){super.initCustomNode(t),this.observeNode(t)}};var G7=H=>class extends H{static get properties(){return{label:{type:String,observer:"_labelChanged"}}}constructor(){super(),this._labelController=new Y1(this),this._labelController.addEventListener("slot-content-changed",e=>{this.toggleAttribute("has-label",e.detail.hasContent)})}get _labelId(){return this._labelNode?.id}get _labelNode(){return this._labelController.node}ready(){super.ready(),this.addController(this._labelController)}_labelChanged(e){this._labelController.setLabel(e)}};var D6=H=>class extends H{static get properties(){return{invalid:{type:Boolean,reflectToAttribute:!0,notify:!0,value:!1,sync:!0},manualValidation:{type:Boolean,value:!1},required:{type:Boolean,reflectToAttribute:!0,sync:!0}}}validate(){let t=this.checkValidity();return this._setInvalid(!t),this.dispatchEvent(new CustomEvent("validated",{detail:{valid:t}})),t}checkValidity(){return!this.required||!!this.value}_setInvalid(t){this._shouldSetInvalid(t)&&(this.invalid=t)}_shouldSetInvalid(t){return!0}_requestValidation(){this.manualValidation||this.validate()}},h5=R(D6);var e2=H=>class extends h5(G7(H)){static get properties(){return{ariaTarget:{type:Object,observer:"_ariaTargetChanged"},errorMessage:{type:String,observer:"_errorMessageChanged"},helperText:{type:String,observer:"_helperTextChanged"},accessibleName:{type:String,observer:"_accessibleNameChanged"},accessibleNameRef:{type:String,observer:"_accessibleNameRefChanged"}}}static get observers(){return["_invalidChanged(invalid)","_requiredChanged(required)"]}constructor(){super(),this._fieldAriaController=new d5(this),this._helperController=new A5(this),this._errorController=new c5(this),this._errorController.addEventListener("slot-content-changed",e=>{this.toggleAttribute("has-error-message",e.detail.hasContent)}),this._labelController.addEventListener("slot-content-changed",e=>{let{hasContent:C,node:r}=e.detail;this.__labelChanged(C,r)}),this._helperController.addEventListener("slot-content-changed",e=>{let{hasContent:C,node:r}=e.detail;this.toggleAttribute("has-helper",C),this.__helperChanged(C,r)})}get _errorNode(){return this._errorController.node}get _helperNode(){return this._helperController.node}ready(){super.ready(),this.addController(this._fieldAriaController),this.addController(this._helperController),this.addController(this._errorController)}__helperChanged(e,C){e?this._fieldAriaController.setHelperId(C.id):this._fieldAriaController.setHelperId(null)}_accessibleNameChanged(e){this._fieldAriaController.setAriaLabel(e)}_accessibleNameRefChanged(e){this._fieldAriaController.setLabelId(e,!0)}__labelChanged(e,C){e?this._fieldAriaController.setLabelId(C.id):this._fieldAriaController.setLabelId(null)}_errorMessageChanged(e){this._errorController.setErrorMessage(e)}_helperTextChanged(e){this._helperController.setHelperText(e)}_ariaTargetChanged(e){e&&this._fieldAriaController.setTarget(e)}_requiredChanged(e){this._fieldAriaController.setRequired(e)}_invalidChanged(e){this._errorController.setInvalid(e),setTimeout(()=>{if(e){let C=this._errorNode;this._fieldAriaController.setErrorId(C?.id)}else this._fieldAriaController.setErrorId(null)})}};var t2=class extends I{constructor(t,e,C={}){let{uniqueIdPrefix:r}=C;super(t,"input","input",{initializer:(i,V)=>{V.value&&(i.value=V.value),V.type&&i.setAttribute("type",V.type),i.id=this.defaultId,typeof e=="function"&&e(i)},useUniqueId:!0,uniqueIdPrefix:r})}};var u1=class{constructor(t,e){this.input=t,this.__preventDuplicateLabelClick=this.__preventDuplicateLabelClick.bind(this),e.addEventListener("slot-content-changed",C=>{this.__initLabel(C.detail.node)}),this.__initLabel(e.node)}__initLabel(t){t&&(t.addEventListener("click",this.__preventDuplicateLabelClick),this.input&&t.setAttribute("for",this.input.id))}__preventDuplicateLabelClick(){let t=e=>{e.stopImmediatePropagation(),this.input.removeEventListener("click",t)};this.input.addEventListener("click",t)}};var q7=H=>class extends l5(e2($7(A1(j1(H))))){static get properties(){return{indeterminate:{type:Boolean,notify:!0,value:!1,reflectToAttribute:!0},name:{type:String,value:""},readonly:{type:Boolean,value:!1,reflectToAttribute:!0}}}static get observers(){return["__readonlyChanged(readonly, inputElement)"]}static get delegateProps(){return[...super.delegateProps,"indeterminate"]}static get delegateAttrs(){return[...super.delegateAttrs,"name","invalid","required"]}constructor(){super(),this._setType("checkbox"),this._boundOnInputClick=this._onInputClick.bind(this),this.value="on",this.tabindex=0}get slotStyles(){return[`
          ${this.localName} > input[slot='input'] {
            opacity: 0;
          }
        `]}ready(){super.ready(),this.addController(new t2(this,e=>{this._setInputElement(e),this._setFocusElement(e),this.stateTarget=e,this.ariaTarget=e})),this.addController(new u1(this.inputElement,this._labelController)),this._createPropertyObserver("checked","_checkedChanged")}_shouldSetActive(e){let[C]=e.composedPath(),r=C===this.inputElement||C.part.contains("required-indicator")||this._labelNode.contains(C)&&!C.closest("a");return this.readonly||!r?!1:super._shouldSetActive(e)}_addInputListeners(e){super._addInputListeners(e),e.addEventListener("click",this._boundOnInputClick)}_removeInputListeners(e){super._removeInputListeners(e),e.removeEventListener("click",this._boundOnInputClick)}_onInputClick(e){this.readonly&&e.preventDefault()}__readonlyChanged(e,C){C&&(e?C.setAttribute("aria-readonly","true"):C.removeAttribute("aria-readonly"))}_toggleChecked(e){this.indeterminate&&(this.indeterminate=!1),super._toggleChecked(e)}checkValidity(){return!this.required||!!this.checked}_setFocused(e){super._setFocused(e),!e&&document.hasFocus()&&this._requestValidation()}_checkedChanged(e,C){(e||C)&&this._requestValidation()}_requiredChanged(e){super._requiredChanged(e),e===!1&&this._requestValidation()}_onRequiredIndicatorClick(){this._labelNode.click()}};var j3=class extends q7(P(w(_(O(u))))){static get is(){return"vaadin-checkbox"}static get styles(){return I7}render(){return a`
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
    `}ready(){super.ready(),this._tooltipController=new N(this),this._tooltipController.setAriaTarget(this.inputElement),this.addController(this._tooltipController)}};S(j3);var m5=H=>H.test(navigator.userAgent),K3=H=>H.test(navigator.platform),N6=H=>H.test(navigator.vendor),Q3=m5(/Android/u),g2=m5(/Chrome/u)&&N6(/Google Inc/u),j7=m5(/Firefox/u),z6=K3(/^iPad/u)||K3(/^Mac/u)&&navigator.maxTouchPoints>1,W6=K3(/^iPhone/u),S2=W6||z6,C2=m5(/^((?!chrome|android).)*safari/iu),r2=(()=>{try{return document.createEvent("TouchEvent"),!0}catch{return!1}})();var u5=class{saveFocus(t){this.focusNode=t||c1()}restoreFocus(t){let e=this.focusNode;if(!e)return;let C={preventScroll:t?t.preventScroll:!1,focusVisible:t?t.focusVisible:!1};c1()===document.body?setTimeout(()=>e.focus(C)):e.focus(C),this.focusNode=null}};var H2=[];function _2(H){for(let t=H2.length-1;t>=0;t--)if(H2[t].__trapNode?.contains(H))return H2[t].__trapNode;return null}var v5=class{constructor(t){this.host=t,this.__trapNode=null,this.__onKeyDown=this.__onKeyDown.bind(this)}get __focusableElements(){return f2(this.__trapNode)}get __focusedElementIndex(){let t=this.__focusableElements;return t.indexOf(t.filter(J).pop())}hostConnected(){document.addEventListener("keydown",this.__onKeyDown)}hostDisconnected(){document.removeEventListener("keydown",this.__onKeyDown)}trapFocus(t){if(this.__trapNode=t,this.__focusableElements.length===0)throw this.__trapNode=null,new Error("The trap node should have at least one focusable descendant or be focusable itself.");H2.push(this),this.__focusedElementIndex===-1&&this.__focusableElements[0].focus({focusVisible:Q()})}releaseFocus(){this.__trapNode=null,H2.pop()}__onKeyDown(t){if(this.__trapNode&&this===Array.from(H2).pop()&&t.key==="Tab"){if(t.defaultPrevented)return;t.preventDefault();let e=t.shiftKey;this.__focusNextElement(e)}}__focusNextElement(t=!1){let e=this.__focusableElements,C=t?-1:1,r=this.__focusedElementIndex,i=(e.length+r+C)%e.length,V=e[i];V.focus({focusVisible:!0}),V.localName==="input"&&V.select()}};var K7=H=>class extends H{static get properties(){return{focusTrap:{type:Boolean,value:!1},restoreFocusOnClose:{type:Boolean,value:!1},restoreFocusNode:{type:HTMLElement}}}constructor(){super(),this.__focusTrapController=new v5(this),this.__focusRestorationController=new u5}get _contentRoot(){return this}ready(){super.ready(),this.addController(this.__focusTrapController),this.addController(this.__focusRestorationController)}get _focusTrapRoot(){return this.$.overlay}_resetFocus(){if(this.focusTrap&&this.__focusTrapController.releaseFocus(),this.restoreFocusOnClose&&this._shouldRestoreFocus()){let e=Q(),C=!e;this.__focusRestorationController.restoreFocus({preventScroll:C,focusVisible:e})}}_saveFocus(){this.restoreFocusOnClose&&this.__focusRestorationController.saveFocus(this.restoreFocusNode)}_trapFocus(){this.focusTrap&&!s1(this._focusTrapRoot)&&this.__focusTrapController.trapFocus(this._focusTrapRoot)}_shouldRestoreFocus(){let e=c1();return e===document.body||this._deepContains(e)}_deepContains(e){if(this._contentRoot.contains(e))return!0;let C=e,r=e.ownerDocument;for(;C&&C!==r&&C!==this._contentRoot;)C=C.parentNode||C.host;return C===this._contentRoot}};var x5=new Set,f5=()=>[...x5].filter(H=>!H.hasAttribute("closing")),J3=H=>{let t=f5(),e=t.indexOf(H);return e===-1?[]:t.slice(e+1)},X3=(H,t)=>H._deepContains(t),g5=(H,t=e=>!0)=>{let e=f5().filter(t);return H===e.pop()},Q7=H=>class extends H{get _last(){return g5(this)}get _isAttached(){return x5.has(this)}bringToFront(){if(g5(this))return;let e=J3(this),C=e.filter(r=>r._hasOverlayPositionMixin&&X3(this,r));C.length!==e.length&&[this,...C].forEach(r=>{r.matches(":popover-open")&&(r.hidePopover(),r.showPopover()),r._removeAttachedInstance(),r._appendAttachedInstance()})}_enterModalState(){document.body.style.pointerEvents!=="none"&&(this._previousDocumentPointerEvents=document.body.style.pointerEvents,document.body.style.pointerEvents="none"),f5().forEach(e=>{e!==this&&e.toggleAttribute("suppressed",!0)})}_exitModalState(){this._previousDocumentPointerEvents!==void 0&&(document.body.style.pointerEvents=this._previousDocumentPointerEvents,delete this._previousDocumentPointerEvents);let e=f5(),C;for(;(C=e.pop())&&!(C!==this&&(C.toggleAttribute("suppressed",!1),!C.modeless)););}_appendAttachedInstance(){x5.add(this)}_removeAttachedInstance(){this._isAttached&&x5.delete(this)}};function J7(H,t){let e=null,C,r=document.documentElement;function i(){C&&clearTimeout(C),e?.disconnect(),e=null}function V(L=!1,o=1){i();let{left:M,top:s,width:n,height:d}=H.getBoundingClientRect();if(L||t(),!n||!d)return;let p=Math.floor(s),A=Math.floor(r.clientWidth-(M+n)),c=Math.floor(r.clientHeight-(s+d)),x=Math.floor(M),y={rootMargin:`${-p}px ${-A}px ${-c}px ${-x}px`,threshold:Math.max(0,Math.min(1,o))||1},Z=!0;function E(G){let B=G[0].intersectionRatio;if(B!==o){if(!Z)return V();B?V(!1,B):C=setTimeout(()=>{V(!1,1e-7)},1e3)}Z=!1}e=new IntersectionObserver(E,y),e.observe(H)}return V(!0),i}function z(H,t,e){let C=[H];H.owner&&C.push(H.owner),typeof e=="string"?C.forEach(r=>{r.setAttribute(t,e)}):e?C.forEach(r=>{r.setAttribute(t,"")}):C.forEach(r=>{r.removeAttribute(t)})}var i2=H=>class extends K7(Q7(H)){static get properties(){return{opened:{type:Boolean,notify:!0,observer:"_openedChanged",reflectToAttribute:!0,sync:!0},owner:{type:Object,sync:!0},model:{type:Object,sync:!0},renderer:{type:Object,sync:!0},modeless:{type:Boolean,value:!1,reflectToAttribute:!0,observer:"_modelessChanged",sync:!0},hidden:{type:Boolean,reflectToAttribute:!0,observer:"_hiddenChanged",sync:!0},withBackdrop:{type:Boolean,value:!1,reflectToAttribute:!0,observer:"_withBackdropChanged",sync:!0}}}static get observers(){return["_rendererOrDataChanged(renderer, owner, model, opened)"]}get _rendererRoot(){return this}constructor(){super(),this._boundMouseDownListener=this._mouseDownListener.bind(this),this._boundMouseUpListener=this._mouseUpListener.bind(this),this._boundOutsideClickListener=this._outsideClickListener.bind(this),this._boundKeydownListener=this._keydownListener.bind(this),S2&&(this._boundIosResizeListener=()=>this._detectIosNavbar())}firstUpdated(){super.firstUpdated(),this.popover="manual",this.addEventListener("click",()=>{}),this.$.backdrop&&this.$.backdrop.addEventListener("click",()=>{}),this.addEventListener("mouseup",()=>{document.activeElement===document.body&&this.$.overlay.getAttribute("tabindex")==="0"&&this.$.overlay.focus()}),this.addEventListener("animationcancel",()=>{this._flushAnimation("opening"),this._flushAnimation("closing")})}connectedCallback(){super.connectedCallback(),this._boundIosResizeListener&&(this._detectIosNavbar(),window.addEventListener("resize",this._boundIosResizeListener)),this.opened&&this._attachOverlay()}disconnectedCallback(){super.disconnectedCallback(),this.__scheduledOpen&&(cancelAnimationFrame(this.__scheduledOpen),this.__scheduledOpen=null),this._boundIosResizeListener&&window.removeEventListener("resize",this._boundIosResizeListener)}requestContentUpdate(){this.renderer&&this.renderer.call(this.owner,this._rendererRoot,this.owner,this.model)}close(e){let C=new CustomEvent("vaadin-overlay-close",{bubbles:!0,cancelable:!0,detail:{overlay:this,sourceEvent:e}});this.dispatchEvent(C),document.body.dispatchEvent(C),C.defaultPrevented||(this.opened=!1)}setBounds(e,C=!0){let r=this.$.overlay,i={...e};C&&r.style.position!=="absolute"&&(r.style.position="absolute"),Object.keys(i).forEach(V=>{i[V]!==null&&!isNaN(i[V])&&(i[V]=`${i[V]}px`)}),Object.assign(r.style,i)}_detectIosNavbar(){if(!this.opened)return;let e=window.innerHeight,r=window.innerWidth>e,i=document.documentElement.clientHeight;r&&i>e?this.style.setProperty("--vaadin-overlay-viewport-bottom",`${i-e}px`):this.style.setProperty("--vaadin-overlay-viewport-bottom","0px")}_shouldAddGlobalListeners(){return!this.modeless}_addGlobalListeners(){this.__hasGlobalListeners||(this.__hasGlobalListeners=!0,document.addEventListener("mousedown",this._boundMouseDownListener),document.addEventListener("mouseup",this._boundMouseUpListener),document.documentElement.addEventListener("click",this._boundOutsideClickListener,!0))}_removeGlobalListeners(){this.__hasGlobalListeners&&(this.__hasGlobalListeners=!1,document.removeEventListener("mousedown",this._boundMouseDownListener),document.removeEventListener("mouseup",this._boundMouseUpListener),document.documentElement.removeEventListener("click",this._boundOutsideClickListener,!0))}_rendererOrDataChanged(e,C,r,i){let V=this._oldOwner!==C||this._oldModel!==r;this._oldModel=r,this._oldOwner=C;let L=this._oldRenderer!==e,o=this._oldRenderer!==void 0;this._oldRenderer=e;let M=this._oldOpened!==i;this._oldOpened=i,L&&o&&(this._rendererRoot.innerHTML="",delete this._rendererRoot._$litPart$),i&&e&&(L||M||V)&&this.requestContentUpdate()}_modelessChanged(e){this.opened&&(this._shouldAddGlobalListeners()?this._addGlobalListeners():this._removeGlobalListeners()),e?this._exitModalState():this.opened&&this._enterModalState(),z(this,"modeless",e)}_withBackdropChanged(e){z(this,"with-backdrop",e)}_openedChanged(e,C){if(e){if(!this.isConnected){this.opened=!1;return}this._saveFocus(),this._animatedOpening(),this.__scheduledOpen=requestAnimationFrame(()=>{setTimeout(()=>{this._trapFocus();let r=new CustomEvent("vaadin-overlay-open",{detail:{overlay:this},bubbles:!0});this.dispatchEvent(r),document.body.dispatchEvent(r)})}),document.addEventListener("keydown",this._boundKeydownListener),this._shouldAddGlobalListeners()&&this._addGlobalListeners()}else C&&(this.__scheduledOpen&&(cancelAnimationFrame(this.__scheduledOpen),this.__scheduledOpen=null),this._resetFocus(),this._animatedClosing(),document.removeEventListener("keydown",this._boundKeydownListener),this._shouldAddGlobalListeners()&&this._removeGlobalListeners())}_hiddenChanged(e){e&&this.hasAttribute("closing")&&this._flushAnimation("closing")}_shouldAnimate(){let e=getComputedStyle(this),C=e.getPropertyValue("animation-name");return!(e.getPropertyValue("display")==="none")&&C&&C!=="none"}_enqueueAnimation(e,C){let r=`__${e}Handler`,i=V=>{V&&V.target!==this||(C(),this.removeEventListener("animationend",i),delete this[r])};this[r]=i,this.addEventListener("animationend",i)}_flushAnimation(e){let C=`__${e}Handler`;typeof this[C]=="function"&&this[C]()}_animatedOpening(){this._isAttached&&this.hasAttribute("closing")&&this._flushAnimation("closing"),this._attachOverlay(),this._appendAttachedInstance(),this.bringToFront(),this.modeless||this._enterModalState(),z(this,"opening",!0),this._shouldAnimate()?this._enqueueAnimation("opening",()=>{this._finishOpening()}):this._finishOpening()}_attachOverlay(){this.matches(":popover-open")||this.showPopover()}_finishOpening(){z(this,"opening",!1)}_finishClosing(){this._detachOverlay(),this._removeAttachedInstance(),this.toggleAttribute("suppressed",!1),z(this,"closing",!1),this.dispatchEvent(new CustomEvent("vaadin-overlay-closed"))}_animatedClosing(){this.hasAttribute("opening")&&this._flushAnimation("opening"),this._isAttached&&(this._exitModalState(),z(this,"closing",!0),this.dispatchEvent(new CustomEvent("vaadin-overlay-closing")),this._shouldAnimate()?this._enqueueAnimation("closing",()=>{this._finishClosing()}):this._finishClosing())}_detachOverlay(){this.hidePopover()}_mouseDownListener(e){this._mouseDownInside=e.composedPath().indexOf(this.$.overlay)>=0}_mouseUpListener(e){this._mouseUpInside=e.composedPath().indexOf(this.$.overlay)>=0}_shouldCloseOnOutsideClick(e){return this._last}_outsideClickListener(e){if(e.composedPath().includes(this.$.overlay)||this._mouseDownInside||this._mouseUpInside){this._mouseDownInside=!1,this._mouseUpInside=!1;return}if(!this._shouldCloseOnOutsideClick(e))return;let C=new CustomEvent("vaadin-overlay-outside-click",{cancelable:!0,detail:{sourceEvent:e}});this.dispatchEvent(C),this.opened&&!C.defaultPrevented&&(this.close(e),!this.opened&&!this.modeless&&e.preventDefault())}_keydownListener(e){if(!(!this._last||e.defaultPrevented)&&!(!this._shouldAddGlobalListeners()&&!e.composedPath().includes(this._focusTrapRoot))&&e.key==="Escape"){let C=new CustomEvent("vaadin-overlay-escape-press",{cancelable:!0,detail:{sourceEvent:e}});this.dispatchEvent(C),this.opened&&!C.defaultPrevented&&this.close(e)}}};var B1=m`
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
`;var X7=m`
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
`,ei=m`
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
`;var U6=m`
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
`,Y7=[B1,X7,U6];var Y3=class extends i2(F(w(_(O(u))))){static get is(){return"vaadin-confirm-dialog-overlay"}static get styles(){return Y7}static get properties(){return{cancelButtonVisible:{type:Boolean,value:!1},rejectButtonVisible:{type:Boolean,value:!1}}}render(){return a`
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
    `}ready(){super.ready(),this.setAttribute("has-header",""),this.setAttribute("has-footer","")}get _contentRoot(){return this.owner}get _focusTrapRoot(){return this.owner}};S(Y3);var X=H=>H??l;var e4=H=>class extends H{static get properties(){return{width:{type:String},height:{type:String}}}static get observers(){return["__sizeChanged(width, height)"]}__sizeChanged(e,C){requestAnimationFrame(()=>this.$.overlay.setBounds({width:e,height:C},!1))}};var t4=H=>class extends e4(H){static get properties(){return{accessibleDescriptionRef:{type:String},opened:{type:Boolean,reflectToAttribute:!0,value:!1,notify:!0,sync:!0},header:{type:String,value:""},message:{type:String,value:""},confirmText:{type:String,value:"Confirm"},confirmTheme:{type:String,value:"primary"},noCloseOnEsc:{type:Boolean,value:!1},rejectButtonVisible:{type:Boolean,reflectToAttribute:!0,value:!1},rejectText:{type:String,value:"Reject"},rejectTheme:{type:String,value:"error tertiary"},cancelButtonVisible:{type:Boolean,reflectToAttribute:!0,value:!1},cancelText:{type:String,value:"Cancel"},cancelTheme:{type:String,value:"tertiary"},_cancelButton:{type:Object},_confirmButton:{type:Object},_headerNode:{type:Object},_messageNodes:{type:Array,value:()=>[]},_rejectButton:{type:Object}}}static get observers(){return["__updateConfirmButton(_confirmButton, confirmText, confirmTheme)","__updateCancelButton(_cancelButton, cancelText, cancelTheme, cancelButtonVisible)","__updateHeaderNode(_headerNode, header)","__updateMessageNodes(_messageNodes, message)","__updateRejectButton(_rejectButton, rejectText, rejectTheme, rejectButtonVisible)","__accessibleDescriptionRefChanged(_messageNodes, accessibleDescriptionRef)"]}constructor(){super(),this.__cancel=this.__cancel.bind(this),this.__confirm=this.__confirm.bind(this),this.__reject=this.__reject.bind(this)}connectedCallback(){super.connectedCallback(),this.__restoreOpened&&(this.opened=!0)}disconnectedCallback(){super.disconnectedCallback(),setTimeout(()=>{this.isConnected||(this.__restoreOpened=this.opened,this.opened=!1)})}ready(){super.ready(),this.role="alertdialog",this.setAttribute("aria-modal","true"),this.setAttribute("tabindex","0"),this._headerController=new I(this,"header","h3",{initializer:e=>{this._headerNode=e}}),this.addController(this._headerController),this._messageController=new I(this,"","div",{multiple:!0,observe:!1,initializer:e=>{this._messageNodes=[...this._messageNodes,e]}}),this.addController(this._messageController),this._cancelController=new I(this,"cancel-button","vaadin-button",{initializer:e=>{this.__setupSlottedButton("cancel",e)}}),this.addController(this._cancelController),this._rejectController=new I(this,"reject-button","vaadin-button",{initializer:e=>{this.__setupSlottedButton("reject",e)}}),this.addController(this._rejectController),this._confirmController=new I(this,"confirm-button","vaadin-button",{initializer:e=>{this.__setupSlottedButton("confirm",e)}}),this.addController(this._confirmController),this._overlayElement=this.$.overlay}updated(e){super.updated(e),e.has("header")&&(this.ariaLabel=this.header||"confirmation")}__onDialogOpened(){this._confirmButton&&this._confirmButton.focus()}__onDialogClosed(){this.dispatchEvent(new CustomEvent("closed"))}__accessibleDescriptionRefChanged(e,C){if(e){if(C)this.removeAttribute("aria-description"),m1(this,"aria-describedby",{newId:C,oldId:this.__oldAccessibleDescriptionRef,fromUser:!0});else{this.removeAttribute("aria-describedby");let r=e.map(i=>i.textContent.trim()).join(" ");this.setAttribute("aria-description",r)}this.__oldAccessibleDescriptionRef=C}}__setupSlottedButton(e,C){let r=`_${e}Button`,i=`__${e}`;this[r]&&this[r]!==C&&this[r].remove(),C.addEventListener("click",this[i]),this[r]=C}__updateCancelButton(e,C,r,i){e&&(e===this._cancelController.defaultNode&&(e.textContent=C,e.setAttribute("theme",r)),e.toggleAttribute("hidden",!i))}__updateConfirmButton(e,C,r){e&&e===this._confirmController.defaultNode&&(e.textContent=C,e.setAttribute("theme",r))}__updateHeaderNode(e,C){e&&e===this._headerController.defaultNode&&(e.textContent=C)}__updateMessageNodes(e,C){if(e?.length>0){let r=e.find(i=>i===this._messageController.defaultNode);r&&(r.textContent=C)}}__updateRejectButton(e,C,r,i){e&&(e===this._rejectController.defaultNode&&(e.textContent=C,e.setAttribute("theme",r)),e.toggleAttribute("hidden",!i))}_onOverlayEscapePress(e){this.noCloseOnEsc?e.preventDefault():this.__cancel()}_onOverlayOutsideClick(e){e.preventDefault()}__confirm(){this.dispatchEvent(new CustomEvent("confirm")),this.opened=!1}__cancel(){this.dispatchEvent(new CustomEvent("cancel")),this.opened=!1}__reject(){this.dispatchEvent(new CustomEvent("reject")),this.opened=!1}};var e0=class extends t4(P($1(_(u)))){static get is(){return"vaadin-confirm-dialog"}static get styles(){return m`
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
    `}render(){return a`
      <vaadin-confirm-dialog-overlay
        id="overlay"
        .owner="${this}"
        .opened="${this.opened}"
        theme="${X(this._theme)}"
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
    `}_onOpenedChanged(t){this.opened=t.detail.value}};S(e0);var C4=(H="vaadin-details-summary")=>m`
  :host {
    align-items: center;
    background: var(--${v(H)}-background, transparent);
    background-origin: border-box;
    border: var(--${v(H)}-border-width, 0) solid
      var(--${v(H)}-border-color, var(--vaadin-border-color-secondary));
    border-radius: var(--${v(H)}-border-radius, var(--vaadin-radius-m));
    box-sizing: border-box;
    color: var(--${v(H)}-text-color, var(--vaadin-text-color));
    cursor: var(--vaadin-clickable-cursor);
    display: flex;
    font-size: var(--${v(H)}-font-size, inherit);
    font-weight: var(--${v(H)}-font-weight, 500);
    gap: var(--${v(H)}-gap, 0 var(--vaadin-gap-s));
    height: var(--${v(H)}-height, auto);
    outline: calc(var(--vaadin-focus-ring-width) * var(--_focus-ring, 0)) solid var(--vaadin-focus-ring-color);
    outline-offset: 1px;
    padding: var(
      --${v(H)}-padding,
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
`;var t0=class extends J1(F(w(_(O(u))))){static get is(){return"vaadin-details-summary"}static get styles(){return C4()}static get lumoInjector(){return{...super.lumoInjector,includeBaseStyles:!0}}static get properties(){return{opened:{type:Boolean,reflectToAttribute:!0}}}render(){return a`
      <span part="toggle" aria-hidden="true"></span>
      <div part="content"><slot></slot></div>
    `}};S(t0);var S5=class extends e1{static generateId(t){return super.generateId(t,"content")}constructor(t){super(t,"",null,{multiple:!0})}};var r4=H=>class extends H{static get properties(){return{opened:{type:Boolean,value:!1,reflectToAttribute:!0,notify:!0},_contentElements:{type:Array}}}static get observers(){return["_openedOrContentChanged(opened, _contentElements)"]}constructor(){super(),this._contentController=new S5(this),this._contentController.addEventListener("slot-content-changed",e=>{let C=e.target.nodes||[];this._contentElements=C.filter(r=>r.parentNode===this)})}ready(){super.ready(),this.addController(this._contentController),this.addEventListener("click",({target:e})=>{if(this.disabled||e.localName==="a")return;let C=this.focusElement;C&&(e===C||C.contains(e))&&(this.opened=!this.opened)})}_openedOrContentChanged(e,C){C&&C.forEach(r=>{r.setAttribute("aria-hidden",e?"false":"true")})}};var _5=class extends e1{constructor(t,e){super(t,"summary",e)}initSingle(){super.initSingle(),this.node&&this.node===this.defaultNode&&this.__notifyChange(this.node)}setSummary(t){this.summary=t,this.getSlotChild()||this.restoreDefaultNode(),this.node===this.defaultNode&&this.updateDefaultNode(this.node)}restoreDefaultNode(){let{summary:t}=this;t&&t.trim()!==""&&this.attachDefaultNode()}updateDefaultNode(t){t&&(t.textContent=this.summary),super.updateDefaultNode(t)}};var H4=H=>class extends r4(A1(h1(H))){static get properties(){return{summary:{type:String,observer:"_summaryChanged"}}}static get observers(){return["__updateAriaControls(focusElement, _contentElements)","__updateAriaExpanded(focusElement, opened)"]}static get delegateProps(){return["disabled","opened","_theme"]}constructor(){super(),this._summaryController=new _5(this,"vaadin-details-summary"),this._summaryController.addEventListener("slot-content-changed",e=>{let{node:C}=e.target;this._setFocusElement(C),this.stateTarget=C,this._tooltipController.setTarget(C)}),this._tooltipController=new N(this),this._tooltipController.setPosition("bottom-start")}ready(){super.ready(),this.addController(this._summaryController),this.addController(this._tooltipController)}_delegateProperty(e,C){if(this.stateTarget){if(e==="_theme"){this._delegateAttribute("theme",C);return}super._delegateProperty(e,C)}}_setAriaDisabled(){}_summaryChanged(e){this._summaryController.setSummary(e)}__updateAriaControls(e,C){if(e&&C){let r=C[0];r?.id?e.setAttribute("aria-controls",r.id):e.removeAttribute("aria-controls")}}__updateAriaExpanded(e,C){e&&e.setAttribute("aria-expanded",C?"true":"false")}};var C0=class extends H4(P(w(_(O(u))))){static get is(){return"vaadin-details"}static get styles(){return m`
      :host {
        display: block;
      }

      :host([hidden]),
      :host(:not([opened])) [part='content'] {
        display: none !important;
      }
    `}static get lumoInjector(){return{...super.lumoInjector,includeBaseStyles:!0}}render(){return a`
      <slot name="summary"></slot>

      <div part="content">
        <slot></slot>
      </div>

      <slot name="tooltip"></slot>
    `}};S(C0);function Y(H){return H.__cells||Array.from(H.querySelectorAll('[part~="cell"]:not([part~="details-cell"])'))}function K(H,t){[...H.children].forEach(t)}function M1(H,t){Y(H).forEach(t),H.__detailsCell&&t(H.__detailsCell)}function i4(H,t,e){let C=1;H.forEach(r=>{C%10===0&&(C+=1),r._order=e+C*t,C+=1})}function y2(H,t,e){switch(typeof e){case"boolean":H.toggleAttribute(t,e);break;case"string":H.setAttribute(t,e);break;default:H.removeAttribute(t);break}}function k(H,t,e){H.classList.toggle(t,e||e===""),H.part.toggle(t,e||e===""),H.part.length===0&&H.removeAttribute("part")}function Z2(H,t,e){H.forEach(C=>{k(C,t,e)})}function v1(H,t){let e=Y(H);Object.entries(t).forEach(([C,r])=>{y2(H,C,r);let i=`${C}-row`;k(H,i,r),Z2(e,`${i}-cell`,r)})}function r0(H,t){let e=Y(H);Object.entries(t).forEach(([C,r])=>{let i=H.getAttribute(C);if(y2(H,C,r),i){let V=`${C}-${i}-row`;k(H,V,!1),Z2(e,`${V}-cell`,!1)}if(r){let V=`${C}-${r}-row`;k(H,V,r),Z2(e,`${V}-cell`,r)}})}function l1(H,t,e,C,r){y2(H,t,e),r&&k(H,r,!1),k(H,C||`${t}-cell`,e)}function V4(H){return Y(H).find(t=>t._content.querySelector("vaadin-grid-tree-toggle"))}var V2=class H{constructor(t,e){this.__host=t,this.__callback=e,this.__currentSlots=[],this.__onMutation=this.__onMutation.bind(this),this.__observer=new MutationObserver(this.__onMutation),this.__observer.observe(t,{childList:!0}),this.__initialCallDebouncer=g.debounce(this.__initialCallDebouncer,T,()=>this.__onMutation())}disconnect(){this.__observer.disconnect(),this.__initialCallDebouncer.cancel(),this.__toggleSlotChangeListeners(!1)}flush(){this.__onMutation()}__toggleSlotChangeListeners(t){this.__currentSlots.forEach(e=>{t?e.addEventListener("slotchange",this.__onMutation):e.removeEventListener("slotchange",this.__onMutation)})}__onMutation(){let t=!this.__currentColumns;this.__currentColumns||=[];let e=H.getColumns(this.__host),C=e.filter(L=>!this.__currentColumns.includes(L)),r=this.__currentColumns.filter(L=>!e.includes(L)),i=this.__currentColumns.some((L,o)=>L!==e[o]);this.__currentColumns=e,this.__toggleSlotChangeListeners(!1),this.__currentSlots=[...this.__host.children].filter(L=>L instanceof HTMLSlotElement),this.__toggleSlotChangeListeners(!0),(t||C.length||r.length||i)&&this.__callback(C,r)}static __isColumnElement(t){return t.nodeType===Node.ELEMENT_NODE&&/\bcolumn\b/u.test(t.localName)}static getColumns(t){let e=[],C=t._isColumnElement||H.__isColumnElement;return[...t.children].forEach(r=>{C(r)?e.push(r):r instanceof HTMLSlotElement&&[...r.assignedElements({flatten:!0})].filter(i=>C(i)).forEach(i=>e.push(i))}),e}};var L4=H=>class extends H{static get properties(){return{resizable:{type:Boolean,sync:!0,value(){if(this.localName==="vaadin-grid-column-group")return;let e=this.parentNode;return e?.localName==="vaadin-grid-column-group"&&e.resizable||!1}},frozen:{type:Boolean,value:!1,sync:!0},frozenToEnd:{type:Boolean,value:!1,sync:!0},rowHeader:{type:Boolean,value:!1,sync:!0},hidden:{type:Boolean,value:!1,sync:!0},header:{type:String,sync:!0},textAlign:{type:String,sync:!0},headerPartName:{type:String,sync:!0},footerPartName:{type:String,sync:!0},_lastFrozen:{type:Boolean,value:!1,sync:!0},_bodyContentHidden:{type:Boolean,value:!1,sync:!0},_firstFrozenToEnd:{type:Boolean,value:!1,sync:!0},_order:{type:Number,sync:!0},_reorderStatus:{type:Boolean,sync:!0},_emptyCells:Array,_headerCell:{type:Object,sync:!0},_footerCell:{type:Object,sync:!0},_grid:Object,__initialized:{type:Boolean,value:!0},headerRenderer:{type:Function,sync:!0},_headerRenderer:{type:Function,computed:"_computeHeaderRenderer(headerRenderer, header, __initialized)"},footerRenderer:{type:Function,sync:!0},_footerRenderer:{type:Function,computed:"_computeFooterRenderer(footerRenderer, __initialized)"},__gridColumnElement:{type:Boolean,value:!0}}}static get observers(){return["_widthChanged(width, _headerCell, _footerCell, _cells)","_frozenChanged(frozen, _headerCell, _footerCell, _cells)","_frozenToEndChanged(frozenToEnd, _headerCell, _footerCell, _cells)","_flexGrowChanged(flexGrow, _headerCell, _footerCell, _cells)","_textAlignChanged(textAlign, _cells, _headerCell, _footerCell)","_lastFrozenChanged(_lastFrozen)","_firstFrozenToEndChanged(_firstFrozenToEnd)","_onRendererOrBindingChanged(_renderer, _cells, _bodyContentHidden, path)","_onHeaderRendererOrBindingChanged(_headerRenderer, _headerCell, path, header)","_onFooterRendererOrBindingChanged(_footerRenderer, _footerCell)","_resizableChanged(resizable, _headerCell)","_reorderStatusChanged(_reorderStatus, _headerCell, _footerCell, _cells)","_hiddenChanged(hidden, _headerCell, _footerCell, _cells)","_rowHeaderChanged(rowHeader, _cells)","__headerFooterPartNameChanged(_headerCell, _footerCell, headerPartName, footerPartName)"]}get _grid(){return this._gridValue||(this._gridValue=this._findHostGrid()),this._gridValue}get _allCells(){return[].concat(this._cells||[]).concat(this._emptyCells||[]).concat(this._headerCell).concat(this._footerCell).filter(e=>e)}connectedCallback(){super.connectedCallback(),requestAnimationFrame(()=>{this._grid&&this._allCells.forEach(e=>{e._content.parentNode||this._grid.appendChild(e._content)})})}disconnectedCallback(){super.disconnectedCallback(),requestAnimationFrame(()=>{this._grid||this._allCells.forEach(e=>{e._content.parentNode&&e._content.parentNode.removeChild(e._content)})}),this._gridValue=void 0}_findHostGrid(){let e=this;for(;e&&!/^vaadin.*grid(-pro)?$/u.test(e.localName);)e=e.assignedSlot?e.assignedSlot.parentNode:e.parentNode;return e||void 0}_renderHeaderAndFooter(){this._renderHeaderCellContent(this._headerRenderer,this._headerCell),this._renderFooterCellContent(this._footerRenderer,this._footerCell)}_flexGrowChanged(e){this.parentElement&&this.parentElement._columnPropChanged&&this.parentElement._columnPropChanged("flexGrow"),this._allCells.forEach(C=>{C.style.flexGrow=e})}_widthChanged(e){this.parentElement&&this.parentElement._columnPropChanged&&this.parentElement._columnPropChanged("width"),this._allCells.forEach(C=>{C.style.width=e})}_frozenChanged(e){this.parentElement&&this.parentElement._columnPropChanged&&this.parentElement._columnPropChanged("frozen",e),this._allCells.forEach(C=>{l1(C,"frozen",e)}),this._grid&&this._grid._frozenCellsChanged&&this._grid._frozenCellsChanged()}_frozenToEndChanged(e){this.parentElement&&this.parentElement._columnPropChanged&&this.parentElement._columnPropChanged("frozenToEnd",e),this._allCells.forEach(C=>{this._grid&&C.parentElement===this._grid.$.sizer||l1(C,"frozen-to-end",e)}),this._grid&&this._grid._frozenCellsChanged&&this._grid._frozenCellsChanged()}_lastFrozenChanged(e){this._allCells.forEach(C=>{l1(C,"last-frozen",e)}),this.parentElement&&this.parentElement._columnPropChanged&&(this.parentElement._lastFrozen=e)}_firstFrozenToEndChanged(e){this._allCells.forEach(C=>{this._grid&&C.parentElement===this._grid.$.sizer||l1(C,"first-frozen-to-end",e)}),this.parentElement&&this.parentElement._columnPropChanged&&(this.parentElement._firstFrozenToEnd=e)}_rowHeaderChanged(e,C){C&&C.forEach(r=>{r.setAttribute("role",e?"rowheader":"gridcell")})}_generateHeader(e){return e.substr(e.lastIndexOf(".")+1).replace(/([A-Z])/gu,"-$1").toLowerCase().replace(/-/gu," ").replace(/^./u,C=>C.toUpperCase())}_reorderStatusChanged(e){let C=this.__previousReorderStatus,r=C?`reorder-${C}-cell`:"",i=`reorder-${e}-cell`;this._allCells.forEach(V=>{l1(V,"reorder-status",e,i,r)}),this.__previousReorderStatus=e}_resizableChanged(e,C){e===void 0||C===void 0||C&&[C].concat(this._emptyCells).forEach(r=>{if(r){let i=r.querySelector('[part~="resize-handle"]');if(i&&r.removeChild(i),e){let V=document.createElement("div");k(V,"resize-handle",!0),r.appendChild(V)}}})}_textAlignChanged(e){if(!(e===void 0||this._grid===void 0)){if(["start","end","center"].indexOf(e)===-1){console.warn('textAlign can only be set as "start", "end" or "center"');return}this._allCells.forEach(C=>{C._content.style.textAlign=e})}}_hiddenChanged(e){this.parentElement&&this.parentElement._columnPropChanged&&this.parentElement._columnPropChanged("hidden",e),!!e!=!!this._previousHidden&&this._grid&&(e===!0&&this._allCells.forEach(C=>{C._content.parentNode&&C._content.parentNode.removeChild(C._content)}),this._grid._debouncerHiddenChanged=g.debounce(this._grid._debouncerHiddenChanged,t1,()=>{this._grid&&this._grid._renderColumnTree&&this._grid._renderColumnTree(this._grid._columnTree)}),this._grid._debounceUpdateFrozenColumn&&this._grid._debounceUpdateFrozenColumn(),this._grid._resetKeyboardNavigation&&this._grid._resetKeyboardNavigation()),this._previousHidden=e}_runRenderer(e,C,r){let i=r?.item&&!C.parentElement.hidden;if(!(i||e===this._headerRenderer||e===this._footerRenderer))return;let L=[C._content,this];i&&L.push(r),e.apply(this,L)}__renderCellsContent(e,C){this.hidden||!this._grid||C.forEach(r=>{if(!r.parentElement)return;let i=this._grid.__getRowModel(r.parentElement);e&&(r._renderer!==e&&this._clearCellContent(r),r._renderer=e,this._runRenderer(e,r,i))})}_clearCellContent(e){e._content.innerHTML="",delete e._content._$litPart$}_renderHeaderCellContent(e,C){!C||!e||(this.__renderCellsContent(e,[C]),this._grid&&C.parentElement&&this._grid.__debounceUpdateHeaderFooterRowVisibility(C.parentElement))}_onHeaderRendererOrBindingChanged(e,C,...r){this._renderHeaderCellContent(e,C)}__headerFooterPartNameChanged(e,C,r,i){[{cell:e,partName:r},{cell:C,partName:i}].forEach(({cell:V,partName:L})=>{if(V){let o=V.__customParts||[];V.part.remove(...o),V.__customParts=L?L.trim().split(" "):[],V.part.add(...V.__customParts)}})}_renderBodyCellsContent(e,C){!C||!e||this.__renderCellsContent(e,C)}_onRendererOrBindingChanged(e,C,...r){this._renderBodyCellsContent(e,C)}_renderFooterCellContent(e,C){!C||!e||(this.__renderCellsContent(e,[C]),this._grid&&C.parentElement&&this._grid.__debounceUpdateHeaderFooterRowVisibility(C.parentElement))}_onFooterRendererOrBindingChanged(e,C){this._renderFooterCellContent(e,C)}__setTextContent(e,C){e.textContent!==C&&(e.textContent=C)}__textHeaderRenderer(){this.__setTextContent(this._headerCell._content,this.header)}_defaultHeaderRenderer(){this.path&&this.__setTextContent(this._headerCell._content,this._generateHeader(this.path))}_defaultRenderer(e,C,{item:r}){this.path&&this.__setTextContent(e,E1(this.path,r))}_defaultFooterRenderer(){}_computeHeaderRenderer(e,C){return e||(C!=null?this.__textHeaderRenderer:this._defaultHeaderRenderer)}_computeRenderer(e){return e||this._defaultRenderer}_computeFooterRenderer(e){return e||this._defaultFooterRenderer}},o4=H=>class extends L4(F(H)){static get properties(){return{width:{type:String,value:"100px",sync:!0},flexGrow:{type:Number,value:1,sync:!0},renderer:{type:Function,sync:!0},_renderer:{type:Function,computed:"_computeRenderer(renderer, __initialized)"},path:{type:String,sync:!0},autoWidth:{type:Boolean,value:!1},_focusButtonMode:{type:Boolean,value:!1},_cells:{type:Array,sync:!0}}}};var H0=class extends o4(_(u)){static get is(){return"vaadin-grid-column"}};S(H0);var a4=m`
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
`;var n4=navigator.userAgent.match(/iP(?:hone|ad;(?: U;)? CPU) OS (\d+)/u),G6=n4&&n4[1]>=8,s4=3,M4={_ratio:.5,_scrollerPaddingTop:0,_scrollPosition:0,_physicalSize:0,_physicalAverage:0,_physicalAverageCount:0,_physicalTop:0,_virtualCount:0,_estScrollHeight:0,_scrollHeight:0,_viewportHeight:0,_viewportWidth:0,_physicalItems:null,_physicalSizes:null,_firstVisibleIndexVal:null,_lastVisibleIndexVal:null,_maxPages:2,_templateCost:0,get _physicalBottom(){return this._physicalTop+this._physicalSize},get _scrollBottom(){return this._scrollPosition+this._viewportHeight},get _virtualEnd(){return this._virtualStart+this._physicalCount-1},get _hiddenContentSize(){return this._physicalSize-this._viewportHeight},get _maxScrollTop(){return this._estScrollHeight-this._viewportHeight+this._scrollOffset},get _maxVirtualStart(){let H=this._virtualCount;return Math.max(0,H-this._physicalCount)},get _virtualStart(){return this._virtualStartVal||0},set _virtualStart(H){H=this._clamp(H,0,this._maxVirtualStart),this._virtualStartVal=H},get _physicalStart(){return this._physicalStartVal||0},set _physicalStart(H){H%=this._physicalCount,H<0&&(H=this._physicalCount+H),this._physicalStartVal=H},get _physicalEnd(){return(this._physicalStart+this._physicalCount-1)%this._physicalCount},get _physicalCount(){return this._physicalCountVal||0},set _physicalCount(H){this._physicalCountVal=H},get _optPhysicalSize(){return this._viewportHeight===0?1/0:this._viewportHeight*this._maxPages},get _isVisible(){return!!(this.offsetWidth||this.offsetHeight)},get firstVisibleIndex(){let H=this._firstVisibleIndexVal;if(H==null){let t=this._physicalTop+this._scrollOffset;H=this._iterateItems((e,C)=>{if(t+=this._getPhysicalSizeIncrement(e),t>this._scrollPosition)return C})||0,this._firstVisibleIndexVal=H}return H},get lastVisibleIndex(){let H=this._lastVisibleIndexVal;if(H==null){let t=this._physicalTop+this._scrollOffset;this._iterateItems((e,C)=>{t<this._scrollBottom&&(H=C),t+=this._getPhysicalSizeIncrement(e)}),this._lastVisibleIndexVal=H}return H},get _scrollOffset(){return this._scrollerPaddingTop+this.scrollOffset},_scrollHandler(){let H=Math.max(0,Math.min(this._maxScrollTop,this._scrollTop)),t=H-this._scrollPosition,e=t>=0;if(this._scrollPosition=H,this._firstVisibleIndexVal=null,this._lastVisibleIndexVal=null,Math.abs(t)>this._physicalSize&&this._physicalSize>0){t-=this._scrollOffset;let C=Math.round(t/this._physicalAverage);this._virtualStart+=C,this._physicalStart+=C,this._physicalTop=Math.min(Math.floor(this._virtualStart)*this._physicalAverage,this._scrollPosition),this._update()}else if(this._physicalCount>0){let C=this._getReusables(e);e?(this._physicalTop=C.physicalTop,this._virtualStart+=C.indexes.length,this._physicalStart+=C.indexes.length):(this._virtualStart-=C.indexes.length,this._physicalStart-=C.indexes.length),this._update(C.indexes,e?null:C.indexes),this._debounce("_increasePoolIfNeeded",this._increasePoolIfNeeded.bind(this,0),T)}},_getReusables(H){let t,e,C,r=[],i=this._hiddenContentSize*this._ratio,V=this._virtualStart,L=this._virtualEnd,o=this._physicalCount,M=this._physicalTop+this._scrollOffset,s=this._physicalBottom+this._scrollOffset,n=this._scrollPosition,d=this._scrollBottom;for(H?(t=this._physicalStart,e=n-M):(t=this._physicalEnd,e=s-d);C=this._getPhysicalSizeIncrement(t),e-=C,!(r.length>=o||e<=i);)if(H){if(L+r.length+1>=this._virtualCount||M+C>=n-this._scrollOffset)break;r.push(t),M+=C,t=(t+1)%o}else{if(V-r.length<=0||M+this._physicalSize-C<=d)break;r.push(t),M-=C,t=t===0?o-1:t-1}return{indexes:r,physicalTop:M-this._scrollOffset}},_update(H,t){if(!(H&&H.length===0||this._physicalCount===0)){if(this._assignModels(H),this._updateMetrics(H),t)for(;t.length;){let e=t.pop();this._physicalTop-=this._getPhysicalSizeIncrement(e)}this._positionItems(),this._updateScrollerSize()}},_isClientFull(){return this._scrollBottom!==0&&this._physicalBottom-1>=this._scrollBottom&&this._physicalTop<=this._scrollPosition},_increasePoolIfNeeded(H){let e=this._clamp(this._physicalCount+H,s4,this._virtualCount-this._virtualStart)-this._physicalCount,C=Math.round(this._physicalCount*.5);if(!(e<0)){if(e>0){let r=window.performance.now();[].push.apply(this._physicalItems,this._createPool(e));for(let i=0;i<e;i++)this._physicalSizes.push(0);this._physicalCount+=e,this._physicalStart>this._physicalEnd&&this._isIndexRendered(this._focusedVirtualIndex)&&this._getPhysicalIndex(this._focusedVirtualIndex)<this._physicalEnd&&(this._physicalStart+=e),this._update(),this._templateCost=(window.performance.now()-r)/e,C=Math.round(this._physicalCount*.5)}this._virtualEnd>=this._virtualCount-1||C===0||(this._isClientFull()?this._physicalSize<this._optPhysicalSize&&this._debounce("_increasePoolIfNeeded",this._increasePoolIfNeeded.bind(this,this._clamp(Math.round(50/this._templateCost),1,C)),e5):this._debounce("_increasePoolIfNeeded",this._increasePoolIfNeeded.bind(this,C),T))}},_render(){if(!(!this.isAttached||!this._isVisible))if(this._physicalCount!==0){let H=this._getReusables(!0);this._physicalTop=H.physicalTop,this._virtualStart+=H.indexes.length,this._physicalStart+=H.indexes.length,this._update(H.indexes),this._update(),this._increasePoolIfNeeded(0)}else this._virtualCount>0&&(this.updateViewportBoundaries(),this._increasePoolIfNeeded(s4))},_itemsChanged(H){H.path==="items"&&(this._virtualStart=0,this._physicalTop=0,this._virtualCount=this.items?this.items.length:0,this._physicalIndexForKey={},this._firstVisibleIndexVal=null,this._lastVisibleIndexVal=null,this._physicalItems||(this._physicalItems=[]),this._physicalSizes||(this._physicalSizes=[]),this._physicalStart=0,this._scrollTop>this._scrollOffset&&this._resetScrollPosition(0),this._debounce("_render",this._render,t1))},_iterateItems(H,t){let e,C,r,i;if(arguments.length===2&&t){for(i=0;i<t.length;i++)if(e=t[i],C=this._computeVidx(e),(r=H.call(this,e,C))!=null)return r}else{for(e=this._physicalStart,C=this._virtualStart;e<this._physicalCount;e++,C++)if((r=H.call(this,e,C))!=null)return r;for(e=0;e<this._physicalStart;e++,C++)if((r=H.call(this,e,C))!=null)return r}},_computeVidx(H){return H>=this._physicalStart?this._virtualStart+(H-this._physicalStart):this._virtualStart+(this._physicalCount-this._physicalStart)+H},_positionItems(){this._adjustScrollPosition();let H=this._physicalTop;this._iterateItems(t=>{this.translate3d(0,`${H}px`,0,this._physicalItems[t]),H+=this._physicalSizes[t]})},_getPhysicalSizeIncrement(H){return this._physicalSizes[H]},_adjustScrollPosition(){let H=this._virtualStart===0?this._physicalTop:Math.min(this._scrollPosition+this._physicalTop,0);if(H!==0){this._physicalTop-=H;let t=this._scrollPosition;!G6&&t>0&&this._resetScrollPosition(t-H)}},_resetScrollPosition(H){this.scrollTarget&&H>=0&&(this._scrollTop=H,this._scrollPosition=this._scrollTop)},_updateScrollerSize(H){let t=this._physicalBottom+Math.max(this._virtualCount-this._physicalCount-this._virtualStart,0)*this._physicalAverage;this._estScrollHeight=t,(H||this._scrollHeight===0||this._scrollPosition>=t-this._physicalSize||Math.abs(t-this._scrollHeight)>=this._viewportHeight)&&(this.$.items.style.height=`${t}px`,this._scrollHeight=t)},scrollToIndex(H){if(typeof H!="number"||H<0||H>this.items.length-1||(k1(),this._physicalCount===0))return;H=this._clamp(H,0,this._virtualCount-1),(!this._isIndexRendered(H)||H>=this._maxVirtualStart)&&(this._virtualStart=H-1),this._assignModels(),this._updateMetrics(),this._physicalTop=this._virtualStart*this._physicalAverage;let t=this._physicalStart,e=this._virtualStart,C=0,r=this._hiddenContentSize;for(;e<H&&C<=r;)C+=this._getPhysicalSizeIncrement(t),t=(t+1)%this._physicalCount,e+=1;this._updateScrollerSize(!0),this._positionItems(),this._resetScrollPosition(this._physicalTop+this._scrollOffset+C),this._increasePoolIfNeeded(0),this._firstVisibleIndexVal=null,this._lastVisibleIndexVal=null},_resetAverage(){this._physicalAverage=0,this._physicalAverageCount=0},_resizeHandler(){this._debounce("_render",()=>{this._firstVisibleIndexVal=null,this._lastVisibleIndexVal=null,this._isVisible?(this.updateViewportBoundaries(),this.toggleScrollListener(!0),this._resetAverage(),this._render()):this.toggleScrollListener(!1)},t1)},_isIndexRendered(H){return H>=this._virtualStart&&H<=this._virtualEnd},_getPhysicalIndex(H){return(this._physicalStart+(H-this._virtualStart))%this._physicalCount},_clamp(H,t,e){return Math.min(e,Math.max(t,H))},_debounce(H,t,e){this._debouncers||(this._debouncers={}),this._debouncers[H]=g.debounce(this._debouncers[H],e,t.bind(this)),t5(this._debouncers[H])}};var q6=1e5,i0=1e3,b2=class{constructor({createElements:t,updateElement:e,scrollTarget:C,scrollContainer:r,reorderElements:i,elementsContainer:V,__disableHeightPlaceholder:L}){this.isAttached=!0,this._vidxOffset=0,this.createElements=t,this.updateElement=e,this.scrollTarget=C,this.scrollContainer=r,this.reorderElements=i,this.elementsContainer=V||r,this.__disableHeightPlaceholder=L??!1,this._maxPages=1.3,this.__placeholderHeight=200,this.__elementHeightQueue=Array(10),this.timeouts={SCROLL_REORDER:500,PREVENT_OVERSCROLL:500,FIX_INVALID_ITEM_POSITIONING:100},this.__resizeObserver=new ResizeObserver(()=>this._resizeHandler()),getComputedStyle(this.scrollTarget).overflow==="visible"&&(this.scrollTarget.style.overflow="auto"),getComputedStyle(this.scrollContainer).position==="static"&&(this.scrollContainer.style.position="relative"),this.__resizeObserver.observe(this.scrollTarget),this.scrollTarget.addEventListener("scroll",()=>this._scrollHandler()),new ResizeObserver(([{contentRect:M}])=>{let s=M.width===0&&M.height===0;!s&&this.__scrollTargetHidden&&this.scrollTarget.scrollTop!==this._scrollPosition&&(this.scrollTarget.scrollTop=this._scrollPosition),this.__scrollTargetHidden=s}).observe(this.scrollTarget),this.scrollTarget.addEventListener("virtualizer-element-focused",M=>this.__onElementFocused(M)),this.elementsContainer.addEventListener("focusin",()=>{this.scrollTarget.dispatchEvent(new CustomEvent("virtualizer-element-focused",{detail:{element:this.__getFocusedElement()}}))}),this.reorderElements&&(this.scrollTarget.addEventListener("mousedown",M=>{M.target===this.scrollTarget&&(this.__mouseDown=!0)}),this.scrollTarget.addEventListener("mouseup",()=>{this.__mouseDown=!1,this.__pendingReorder&&this.__reorderElements()}))}get scrollOffset(){return 0}get adjustedFirstVisibleIndex(){return this.firstVisibleIndex+this._vidxOffset}get adjustedLastVisibleIndex(){return this.lastVisibleIndex+this._vidxOffset}get _maxVirtualIndexOffset(){return this.size-this._virtualCount}__hasPlaceholders(){return this.__getVisibleElements().some(t=>t.__virtualizerPlaceholder)}scrollToIndex(t){if(typeof t!="number"||isNaN(t)||this.size===0||!this.scrollTarget.offsetHeight)return;delete this.__pendingScrollToIndex,this._physicalCount<=3&&this.flush(),t=this._clamp(t,0,this.size-1);let e=this.__getVisibleElements().length,C=Math.floor(t/this.size*this._virtualCount);this._virtualCount-C<e?(C=this._virtualCount-(this.size-t),this._vidxOffset=this._maxVirtualIndexOffset):C<e?t<i0?(C=t,this._vidxOffset=0):(C=i0,this._vidxOffset=t-C):this._vidxOffset=t-C,this.__skipNextVirtualIndexAdjust=!0,super.scrollToIndex(C),this.adjustedFirstVisibleIndex!==t&&this._scrollTop<this._maxScrollTop&&!this.grid&&(this._scrollTop-=this.__getIndexScrollOffset(t)||0),this._scrollHandler(),this.__hasPlaceholders()&&(this.__pendingScrollToIndex=t)}flush(){this.scrollTarget.offsetHeight!==0&&(this._resizeHandler(),k1(),this._scrollHandler(),this.__fixInvalidItemPositioningDebouncer&&this.__fixInvalidItemPositioningDebouncer.flush(),this.__scrollReorderDebouncer&&this.__scrollReorderDebouncer.flush(),this.__debouncerWheelAnimationFrame&&this.__debouncerWheelAnimationFrame.flush())}hostConnected(){this.scrollTarget.offsetParent&&this.scrollTarget.scrollTop!==this._scrollPosition&&(this.scrollTarget.scrollTop=this._scrollPosition)}update(t=0,e=this.size-1){let C=[];this.__getVisibleElements().forEach(r=>{r.__virtualIndex>=t&&r.__virtualIndex<=e&&(this.__updateElement(r,r.__virtualIndex,!0),C.push(r))}),this.__afterElementsUpdated(C)}_updateMetrics(t){k1();let e=0,C=0,r=this._physicalAverageCount,i=this._physicalAverage;this._iterateItems((V,L)=>{C+=this._physicalSizes[V];let o=this._physicalSizes[V];this._physicalSizes[V]=Math.ceil(this.__getBorderBoxHeight(this._physicalItems[V])),this._physicalSizes[V]!==o&&(this.__resizeObserver.unobserve(this._physicalItems[V]),this.__resizeObserver.observe(this._physicalItems[V],{box:"border-box"})),e+=this._physicalSizes[V],this._physicalAverageCount+=this._physicalSizes[V]?1:0},t),this._physicalSize=this._physicalSize+e-C,this._physicalAverageCount!==r&&(this._physicalAverage=Math.round((i*r+e)/this._physicalAverageCount))}__getBorderBoxHeight(t){let e=getComputedStyle(t),C=parseFloat(e.height)||0;if(e.boxSizing==="border-box")return C;let r=parseFloat(e.paddingBottom)||0,i=parseFloat(e.paddingTop)||0,V=parseFloat(e.borderBottomWidth)||0,L=parseFloat(e.borderTopWidth)||0;return C+r+i+V+L}__updateElement(t,e,C){t.__virtualizerPlaceholder&&(t.style.paddingTop="",t.style.opacity="",t.__virtualizerPlaceholder=!1),!this.__preventElementUpdates&&(t.__lastUpdatedIndex!==e||C)&&(this.updateElement(t,e),t.__lastUpdatedIndex=e)}__afterElementsUpdated(t){this.__disableHeightPlaceholder||t.forEach(e=>{let C=e.offsetHeight;if(C===0)e.style.paddingTop=`${this.__placeholderHeight}px`,e.style.opacity="0",e.__virtualizerPlaceholder=!0,this.__placeholderClearDebouncer=g.debounce(this.__placeholderClearDebouncer,t1,()=>this._resizeHandler());else{this.__elementHeightQueue.push(C),this.__elementHeightQueue.shift();let r=this.__elementHeightQueue.filter(i=>i!==void 0);this.__placeholderHeight=Math.round(r.reduce((i,V)=>i+V,0)/r.length)}}),this.__pendingScrollToIndex!==void 0&&!this.__hasPlaceholders()&&this.scrollToIndex(this.__pendingScrollToIndex)}__getIndexScrollOffset(t){let e=this.__getVisibleElements().find(C=>C.__virtualIndex===t);return e?this.scrollTarget.getBoundingClientRect().top-e.getBoundingClientRect().top:void 0}__restoreScrollOffset(t,e){let C=this.__getIndexScrollOffset(t);e!==void 0&&C!==void 0&&(this._scrollTop+=e-C)}get size(){return this.__size}set size(t){if(t===this.size)return;this.__fixInvalidItemPositioningDebouncer&&this.__fixInvalidItemPositioningDebouncer.cancel(),this._debouncers&&this._debouncers._increasePoolIfNeeded&&this._debouncers._increasePoolIfNeeded.cancel();let e=t>0&&this._scrollTop>0,C,r;e&&(C=this.adjustedFirstVisibleIndex,r=this.__getIndexScrollOffset(C)),this.__size=t,this.__preventElementUpdates=e,this._itemsChanged({path:"items"}),k1(),e&&(C=Math.min(C,t-1),this.scrollToIndex(C),this.__restoreScrollOffset(C,r)),this.__preventElementUpdates=!1,this._isVisible||this._assignModels(),this.elementsContainer.children.length||requestAnimationFrame(()=>this._resizeHandler()),this._updateScrollerSize(!0),this._resizeHandler(),k1(),this._debounce("_update",this._update,T)}get _scrollTop(){return this.scrollTarget.scrollTop}set _scrollTop(t){this.scrollTarget.scrollTop=t}get items(){return{length:Math.min(this.size,q6)}}get offsetHeight(){return this.scrollTarget.offsetHeight}get $(){return{items:this.scrollContainer}}updateViewportBoundaries(){let t=window.getComputedStyle(this.scrollTarget);this._scrollerPaddingTop=this.scrollTarget===this?0:parseInt(t["padding-top"],10),this._isRTL=t.direction==="rtl",this._viewportWidth=this.elementsContainer.offsetWidth,this._viewportHeight=this.scrollTarget.offsetHeight}setAttribute(){}_createPool(t){let e=this.createElements(t),C=document.createDocumentFragment();return e.forEach(r=>{r.style.position="absolute",C.appendChild(r),this.__resizeObserver.observe(r,{box:"border-box"})}),this.elementsContainer.appendChild(C),e}_assignModels(t){let e=[];this._iterateItems((C,r)=>{let i=this._physicalItems[C];i.hidden=r>=this.size,i.hidden?delete i.__lastUpdatedIndex:(i.__virtualIndex=r+(this._vidxOffset||0),this.__updateElement(i,i.__virtualIndex),e.push(i))},t),this.__afterElementsUpdated(e)}_isClientFull(){return setTimeout(()=>{this.__clientFull=!0}),this.__clientFull||super._isClientFull()}translate3d(t,e,C,r){r.style.transform=`translateY(${e})`}toggleScrollListener(){}__getFocusedElement(t=this.__getVisibleElements()){let e=document.activeElement;for(;e?.shadowRoot?.activeElement;)e=e.shadowRoot.activeElement;for(;e&&!t.includes(e);)e=e.assignedSlot||e.parentNode||e.host;return e}__nextFocusableSiblingMissing(t,e){return e.indexOf(t)===e.length-1&&this.size>t.__virtualIndex+1}__previousFocusableSiblingMissing(t,e){return e.indexOf(t)===0&&t.__virtualIndex>0}__onElementFocused(t){if(!this.reorderElements)return;let e=t.detail.element;if(!e)return;let C=this.__getVisibleElements();(this.__previousFocusableSiblingMissing(e,C)||this.__nextFocusableSiblingMissing(e,C))&&this.flush();let r=this.__getVisibleElements();this.__nextFocusableSiblingMissing(e,r)?(this._scrollTop+=Math.ceil(e.getBoundingClientRect().bottom)-Math.floor(this.scrollTarget.getBoundingClientRect().bottom-1),this.flush()):this.__previousFocusableSiblingMissing(e,r)&&(this._scrollTop-=Math.ceil(this.scrollTarget.getBoundingClientRect().top+1)-Math.floor(e.getBoundingClientRect().top),this.flush())}_scrollHandler(){if(this.scrollTarget.offsetHeight===0)return;this._adjustVirtualIndexOffset(this._scrollTop-this._scrollPosition);let t=this._scrollTop-this._scrollPosition;if(super._scrollHandler(),this._physicalCount!==0){let e=t>=0,C=this._getReusables(!e);C.indexes.length&&(this._physicalTop=C.physicalTop,e?(this._virtualStart-=C.indexes.length,this._physicalStart-=C.indexes.length):(this._virtualStart+=C.indexes.length,this._physicalStart+=C.indexes.length),this._resizeHandler())}t&&(this.__fixInvalidItemPositioningDebouncer=g.debounce(this.__fixInvalidItemPositioningDebouncer,D.after(this.timeouts.FIX_INVALID_ITEM_POSITIONING),()=>this.__fixInvalidItemPositioning()),this.__overscrollDebouncer?.isActive()||(this.scrollTarget.style.overscrollBehavior="none"),this.__overscrollDebouncer=g.debounce(this.__overscrollDebouncer,D.after(this.timeouts.PREVENT_OVERSCROLL),()=>{this.scrollTarget.style.overscrollBehavior=null})),this.reorderElements&&(this.__scrollReorderDebouncer=g.debounce(this.__scrollReorderDebouncer,D.after(this.timeouts.SCROLL_REORDER),()=>this.__reorderElements())),this._scrollPosition===0&&this.firstVisibleIndex!==0&&Math.abs(t)>0&&this.scrollToIndex(0)}_resizeHandler(){super._resizeHandler();let t=this.adjustedLastVisibleIndex===this.size-1,e=this._physicalTop-this._scrollPosition;if(t&&e>0){let C=Math.ceil(e/this._physicalAverage);this._virtualStart=Math.max(0,this._virtualStart-C),this._physicalStart=Math.max(0,this._physicalStart-C),super.scrollToIndex(this._virtualCount-1),this.scrollTarget.scrollTop=this.scrollTarget.scrollHeight-this.scrollTarget.clientHeight}}__fixInvalidItemPositioning(){if(!this.scrollTarget.isConnected)return;let t=this._physicalTop>this._scrollTop,e=this._physicalBottom<this._scrollBottom,C=this.adjustedFirstVisibleIndex===0,r=this.adjustedLastVisibleIndex===this.size-1;if(t&&!C||e&&!r){let i=e,V=this._ratio;this._ratio=0,this._scrollPosition=this._scrollTop+(i?-1:1),this._scrollHandler(),this._ratio=V}}_increasePoolIfNeeded(t){if(this._physicalCount>2&&this._physicalAverage>0&&t>0){let C=Math.ceil(this._optPhysicalSize/this._physicalAverage)-this._physicalCount;super._increasePoolIfNeeded(Math.max(t,Math.min(100,C)))}else super._increasePoolIfNeeded(t)}get _optPhysicalSize(){let t=super._optPhysicalSize;return t<=0||this.__hasPlaceholders()?t:t+this.__getItemHeightBuffer()}__getItemHeightBuffer(){if(this._physicalCount===0)return 0;let t=Math.ceil(this._viewportHeight*(this._maxPages-1)/2),e=Math.max(...this._physicalSizes);return e>Math.min(...this._physicalSizes)?Math.max(0,e-t):0}__getVisibleElements(){return Array.from(this.elementsContainer.children).filter(t=>!t.hidden)}__reorderElements(){if(this.__mouseDown){this.__pendingReorder=!0;return}this.__pendingReorder=!1;let t=this._virtualStart+(this._vidxOffset||0),e=this.__getVisibleElements(),C=this.__getFocusedElement(e)||e[0];if(!C)return;let r=C.__virtualIndex-t,i=e.indexOf(C)-r;if(i>0)for(let V=0;V<i;V++)this.elementsContainer.appendChild(e[V]);else if(i<0)for(let V=e.length+i;V<e.length;V++)this.elementsContainer.insertBefore(e[V],e[0]);if(C2){let{transform:V}=this.scrollTarget.style;this.scrollTarget.style.transform="translateZ(0)",setTimeout(()=>{this.scrollTarget.style.transform=V})}}_adjustVirtualIndexOffset(t){let e=this._maxVirtualIndexOffset;if(this._virtualCount>=this.size)this._vidxOffset=0;else if(this.__skipNextVirtualIndexAdjust)this.__skipNextVirtualIndexAdjust=!1;else if(Math.abs(t)>1e4){let C=this._scrollTop/(this.scrollTarget.scrollHeight-this.scrollTarget.clientHeight);this._vidxOffset=Math.round(C*e)}else{let C=this._vidxOffset,r=i0,i=100,V,L,o=()=>{V=this.adjustedFirstVisibleIndex,L=this.__getIndexScrollOffset(V)};this._scrollTop===0?C!==0&&(o(),this._vidxOffset=0,super.scrollToIndex(0)):this.firstVisibleIndex<r&&this._vidxOffset>0&&(o(),this._vidxOffset-=Math.min(this._vidxOffset,i),super.scrollToIndex(this.firstVisibleIndex+(C-this._vidxOffset))),this._scrollTop>=this._maxScrollTop&&this._maxScrollTop>0?C!==e&&(o(),this._vidxOffset=e,super.scrollToIndex(this._virtualCount-1)):this.firstVisibleIndex>this._virtualCount-r&&this._vidxOffset<e&&(o(),this._vidxOffset+=Math.min(e-this._vidxOffset,i),super.scrollToIndex(this.firstVisibleIndex-(this._vidxOffset-C))),V!==void 0&&this.__restoreScrollOffset(V,L)}}};Object.setPrototypeOf(b2.prototype,M4);var Z5=class{constructor(t){this.__adapter=new b2(t)}get firstVisibleIndex(){return this.__adapter.adjustedFirstVisibleIndex}get lastVisibleIndex(){return this.__adapter.adjustedLastVisibleIndex}get size(){return this.__adapter.size}set size(t){this.__adapter.size=t}scrollToIndex(t){this.__adapter.scrollToIndex(t)}update(t=0,e=this.size-1){this.__adapter.update(t,e)}flush(){this.__adapter.flush()}hostConnected(){this.__adapter.hostConnected()}};var l4=H=>class extends H{static get properties(){return{accessibleName:{type:String}}}static get observers(){return["__a11yUpdateGridSize(size, _columnTree, __emptyState)"]}__a11yGetHeaderRowCount(e){return e.filter(C=>C.some(r=>r.headerRenderer||r.path&&r.header!==null||r.header)).length}__a11yGetFooterRowCount(e){return e.filter(C=>C.some(r=>r.footerRenderer)).length}__a11yUpdateGridSize(e,C,r){if(e===void 0||C===void 0)return;let i=this.__a11yGetHeaderRowCount(C),V=this.__a11yGetFooterRowCount(C),o=(r?1:e)+i+V;this.$.table.setAttribute("aria-rowcount",o);let M=C[C.length-1],s=r?1:o&&M?.length||0;this.$.table.setAttribute("aria-colcount",s),this.__a11yUpdateHeaderRows(),this.__a11yUpdateFooterRows()}__a11yUpdateHeaderRows(){K(this.$.header,(e,C)=>{e.setAttribute("aria-rowindex",C+1)})}__a11yUpdateFooterRows(){K(this.$.footer,(e,C)=>{e.setAttribute("aria-rowindex",this.__a11yGetHeaderRowCount(this._columnTree)+this.size+C+1)})}__a11yUpdateRowRowindex(e){e.setAttribute("aria-rowindex",e.index+this.__a11yGetHeaderRowCount(this._columnTree)+1)}__a11yUpdateRowSelected(e,C){e.setAttribute("aria-selected",!!C),M1(e,r=>{r.setAttribute("aria-selected",!!C)})}__a11yUpdateRowExpanded(e){let C=V4(e);this.__isRowExpandable(e)?(e.setAttribute("aria-expanded","false"),C&&C.setAttribute("aria-expanded","false")):this.__isRowCollapsible(e)?(e.setAttribute("aria-expanded","true"),C&&C.setAttribute("aria-expanded","true")):(e.removeAttribute("aria-expanded"),C&&C.removeAttribute("aria-expanded"))}__a11yUpdateRowLevel(e,C){C>0||this.__isRowCollapsible(e)||this.__isRowExpandable(e)?e.setAttribute("aria-level",C+1):e.removeAttribute("aria-level")}__a11ySetRowDetailsCell(e,C){M1(e,r=>{r!==C&&r.setAttribute("aria-controls",C.id)})}__a11yUpdateCellColspan(e,C){e.setAttribute("aria-colspan",Number(C))}__a11yUpdateSorters(){Array.from(this.querySelectorAll("vaadin-grid-sorter")).forEach(e=>{let C=e.parentNode;for(;C&&C.localName!=="vaadin-grid-cell-content";)C=C.parentNode;C?.assignedSlot&&C.assignedSlot.parentNode.setAttribute("aria-sort",{asc:"ascending",desc:"descending"}[String(e.direction)]||"none")})}};var j6=H=>H.offsetParent&&!H.part.contains("body-cell")&&z3(H)&&getComputedStyle(H).visibility!=="hidden",d4=H=>class extends H{static get properties(){return{activeItem:{type:Object,notify:!0,value:null,sync:!0}}}ready(){super.ready(),this.$.scroller.addEventListener("click",this._onClick.bind(this)),this.addEventListener("cell-activate",this._activateItem.bind(this)),this.addEventListener("row-activate",this._activateItem.bind(this))}_activateItem(e){let C=e.detail.model,r=C?C.item:null;r&&(this.activeItem=this._itemsEqual(this.activeItem,r)?null:r)}_shouldPreventCellActivationOnClick(e){let{cell:C}=this._getGridEventLocation(e);return e.defaultPrevented||e.skipCellActivate||!C||C.part.contains("details-cell")||C===this.$.emptystatecell||C._content.contains(this.getRootNode().activeElement)||this._isFocusable(e.target)||e.target instanceof HTMLLabelElement}_onClick(e){if(this._shouldPreventCellActivationOnClick(e))return;let{cell:C}=this._getGridEventLocation(e);C&&this.dispatchEvent(new CustomEvent("cell-activate",{detail:{model:this.__getRowModel(C.parentElement)}}))}_isFocusable(e){return j6(e)}};function L2(H,t){return H.split(".").reduce((e,C)=>e[C],t)}function p4(H,t,e){if(e.length===0)return!1;let C=!0;return H.forEach(({path:r})=>{if(!r||r.indexOf(".")===-1)return;let i=r.replace(/\.[^.]*$/u,"");L2(i,e[0])===void 0&&(console.warn(`Path "${r}" used for ${t} does not exist in all of the items, ${t} is disabled.`),C=!1)}),C}function y5(H){return[void 0,null].indexOf(H)>=0?"":isNaN(H)?H.toString():H}function c4(H,t){return H=y5(H),t=y5(t),H<t?-1:H>t?1:0}function K6(H,t){return H.sort((e,C)=>t.map(r=>r.direction==="asc"?c4(L2(r.path,e),L2(r.path,C)):r.direction==="desc"?c4(L2(r.path,C),L2(r.path,e)):0).reduce((r,i)=>r!==0?r:i,0))}function Q6(H,t){return H.filter(e=>t.every(C=>{let r=y5(L2(C.path,e)),i=y5(C.value).toString().toLowerCase();return r.toString().toLowerCase().includes(i)}))}var A4=H=>(t,e)=>{let C=H?[...H]:[];t.filters&&p4(t.filters,"filtering",C)&&(C=Q6(C,t.filters)),Array.isArray(t.sortOrders)&&t.sortOrders.length&&p4(t.sortOrders,"sorting",C)&&(C=K6(C,t.sortOrders));let r=Math.min(C.length,t.pageSize),i=t.page*r,V=i+r,L=C.slice(i,V);e(L,C.length)};var h4=H=>class extends H{static get properties(){return{items:{type:Array,sync:!0}}}static get observers(){return["__dataProviderOrItemsChanged(dataProvider, items, isAttached, items.*)"]}__setArrayDataProvider(e){let C=A4(this.items,{});C.__items=e,this._arrayDataProvider=C,this.size=e.length,this.dataProvider=C}_onDataProviderPageReceived(){super._onDataProviderPageReceived(),this._arrayDataProvider&&(this.size=this._flatSize)}__dataProviderOrItemsChanged(e,C,r){r&&(this._arrayDataProvider?e!==this._arrayDataProvider?(this._arrayDataProvider=void 0,this.items=void 0):C?this._arrayDataProvider.__items===C?this.clearCache():this.__setArrayDataProvider(C):(this._arrayDataProvider=void 0,this.dataProvider=void 0,this.size=0,this.clearCache()):C&&this.__setArrayDataProvider(C))}};var m4=H=>class extends H{static get properties(){return{__pendingRecalculateColumnWidths:{type:Boolean,value:!0}}}static get observers(){return["__dataProviderChangedAutoWidth(dataProvider)","__columnTreeChangedAutoWidth(_columnTree)","__flatSizeChangedAutoWidth(_flatSize)"]}updated(t){super.updated(t),t.has("__hostVisible")&&!t.get("__hostVisible")&&this.__tryToRecalculateColumnWidthsIfPending()}__dataProviderChangedAutoWidth(t){this.__hasHadRenderedRowsForColumnWidthCalculation||this.recalculateColumnWidths()}__columnTreeChangedAutoWidth(t){queueMicrotask(()=>this.recalculateColumnWidths())}__flatSizeChangedAutoWidth(t){requestAnimationFrame(()=>{t&&!this.__hasHadRenderedRowsForColumnWidthCalculation?this.recalculateColumnWidths():this.__tryToRecalculateColumnWidthsIfPending()})}_onDataProviderPageLoaded(){super._onDataProviderPageLoaded(),this.__tryToRecalculateColumnWidthsIfPending()}_updateFrozenColumn(){super._updateFrozenColumn(),this.__tryToRecalculateColumnWidthsIfPending()}__getIntrinsicWidth(t){return this.__intrinsicWidthCache.has(t)||this.__calculateAndCacheIntrinsicWidths([t]),this.__intrinsicWidthCache.get(t)}__getDistributedWidth(t,e){if(t==null||t===this)return 0;let C=Math.max(this.__getIntrinsicWidth(t),this.__getDistributedWidth(this.__getParentColumnGroup(t),t));if(!e)return C;let r=t,i=C,V=r._visibleChildColumns.map(s=>this.__getIntrinsicWidth(s)).reduce((s,n)=>s+n,0),L=Math.max(0,i-V),M=this.__getIntrinsicWidth(e)/V*L;return this.__getIntrinsicWidth(e)+M}_recalculateColumnWidths(){this.__virtualizer.flush(),[...this.$.header.children,...this.$.footer.children].forEach(i=>{i.__debounceUpdateHeaderFooterRowVisibility&&i.__debounceUpdateHeaderFooterRowVisibility.flush()}),this.__hasHadRenderedRowsForColumnWidthCalculation||=this._getRenderedRows().length>0,this.__intrinsicWidthCache=new Map;let t=this._firstVisibleIndex,e=this._lastVisibleIndex;this.__viewportRowsCache=this._getRenderedRows().filter(i=>i.index>=t&&i.index<=e);let C=this.__getAutoWidthColumns(),r=new Set;for(let i of C){let V=this.__getParentColumnGroup(i);for(;V&&!r.has(V);)r.add(V),V=this.__getParentColumnGroup(V)}this.__calculateAndCacheIntrinsicWidths([...C,...r]),C.forEach(i=>{i.width=`${this.__getDistributedWidth(i)}px`}),this.__intrinsicWidthCache.clear()}__getParentColumnGroup(t){let e=(t.assignedSlot||t).parentElement;return e&&e!==this?e:null}__setVisibleCellContentAutoWidth(t,e){t._allCells.filter(C=>this.$.items.contains(C)?this.__viewportRowsCache.includes(C.parentElement):!0).forEach(C=>{C.__measuringAutoWidth=e,C.__measuringAutoWidth?(C.__originalWidth=C.style.width,C.style.width="auto",C.style.position="absolute"):(C.style.width=C.__originalWidth,delete C.__originalWidth,C.style.position="")}),e?this.$.scroller.setAttribute("measuring-auto-width",""):this.$.scroller.removeAttribute("measuring-auto-width")}__getAutoWidthCellsMaxWidth(t){return t._allCells.reduce((e,C)=>C.__measuringAutoWidth?Math.max(e,C.offsetWidth+1):e,0)}__calculateAndCacheIntrinsicWidths(t){t.forEach(e=>this.__setVisibleCellContentAutoWidth(e,!0)),t.forEach(e=>{let C=this.__getAutoWidthCellsMaxWidth(e);this.__intrinsicWidthCache.set(e,C)}),t.forEach(e=>this.__setVisibleCellContentAutoWidth(e,!1))}recalculateColumnWidths(){if(!this.__isReadyForColumnWidthCalculation()){this.__pendingRecalculateColumnWidths=!0;return}this._recalculateColumnWidths()}__tryToRecalculateColumnWidthsIfPending(){this.__pendingRecalculateColumnWidths&&(this.__pendingRecalculateColumnWidths=!1,this.recalculateColumnWidths())}__getAutoWidthColumns(){return this._getColumns().filter(t=>!t.hidden&&t.autoWidth)}__isReadyForColumnWidthCalculation(){if(!this._columnTree)return!1;let t=this.__getAutoWidthColumns().filter(V=>!customElements.get(V.localName));if(t.length)return Promise.all(t.map(V=>customElements.whenDefined(V.localName))).then(()=>{this.__tryToRecalculateColumnWidthsIfPending()}),!1;let e=[...this.$.items.children].some(V=>V.index===void 0),C=this._debouncerHiddenChanged&&this._debouncerHiddenChanged.isActive(),r=this.__debounceUpdateFrozenColumn&&this.__debounceUpdateFrozenColumn.isActive(),i=this.clientHeight>0;return!this._dataProviderController.isLoading()&&!e&&!s1(this)&&!C&&!r&&i}};var u4=H=>class extends H{static get properties(){return{columnReorderingAllowed:{type:Boolean,value:!1},_orderBaseScope:{type:Number,value:1e7}}}static get observers(){return["_updateOrders(_columnTree)"]}ready(){super.ready(),P1(this,"track",this._onTrackEvent),this._reorderGhost=this.shadowRoot.querySelector('[part="reorder-ghost"]'),this.addEventListener("touchstart",this._onTouchStart.bind(this)),this.addEventListener("touchmove",this._onTouchMove.bind(this)),this.addEventListener("touchend",this._onTouchEnd.bind(this)),this.addEventListener("contextmenu",this._onContextMenu.bind(this))}_onContextMenu(e){this.hasAttribute("reordering")&&(e.preventDefault(),r2||this._onTrackEnd())}_cancelReorderForMultiTouch(e){return e.touches.length>1?(clearTimeout(this._startTouchReorderTimeout),this._draggedColumn&&this._onTrackEnd(),!0):!1}_onTouchStart(e){this._cancelReorderForMultiTouch(e)||(this._startTouchReorderTimeout=setTimeout(()=>{this._onTrackStart({detail:{x:e.touches[0].clientX,y:e.touches[0].clientY}})},100))}_onTouchMove(e){this._cancelReorderForMultiTouch(e)||(this._draggedColumn&&e.preventDefault(),clearTimeout(this._startTouchReorderTimeout))}_onTouchEnd(){clearTimeout(this._startTouchReorderTimeout),this._onTrackEnd()}_onTrackEvent(e){if(e.detail.state==="start"){let C=e.composedPath(),r=C[C.indexOf(this.$.header)-2];if(!r||!r._content||r._content.contains(this.getRootNode().activeElement)||this.$.scroller.hasAttribute("column-resizing"))return;this._touchDevice||this._onTrackStart(e)}else e.detail.state==="track"?this._onTrack(e):e.detail.state==="end"&&this._onTrackEnd(e)}_onTrackStart(e){if(!this.columnReorderingAllowed)return;let C=e.composedPath?.();if(C?.slice(0,Math.max(0,C.indexOf(this))).some(i=>i.draggable))return;let r=this._cellFromPoint(e.detail.x,e.detail.y);if(!(!r||!r.part.contains("header-cell"))){for(this.toggleAttribute("reordering",!0),this._draggedColumn=r._column;this._draggedColumn.parentElement.childElementCount===1;)this._draggedColumn=this._draggedColumn.parentElement;this._setSiblingsReorderStatus(this._draggedColumn,"allowed"),this._draggedColumn._reorderStatus="dragging",this._updateGhost(r),this._reorderGhost.style.visibility="visible",this._updateGhostPosition(e.detail.x,this._touchDevice?e.detail.y-50:e.detail.y),this._autoScroller()}}_onTrack(e){if(!this._draggedColumn)return;let C=this._cellFromPoint(e.detail.x,e.detail.y);if(!C)return;let r=this._getTargetColumn(C,this._draggedColumn);if(this._isSwapAllowed(this._draggedColumn,r)&&this._isSwappableByPosition(r,e.detail.x)){let i=this._columnTree.findIndex(s=>s.includes(r)),V=this._getColumnsInOrder(i),L=V.indexOf(this._draggedColumn),o=V.indexOf(r),M=L<o?1:-1;for(let s=L;s!==o;s+=M)this._swapColumnOrders(this._draggedColumn,V[s+M])}this._updateGhostPosition(e.detail.x,this._touchDevice?e.detail.y-50:e.detail.y),this._lastDragClientX=e.detail.x}_onTrackEnd(){this._draggedColumn&&(this.toggleAttribute("reordering",!1),this._draggedColumn._reorderStatus="",this._setSiblingsReorderStatus(this._draggedColumn,""),this._draggedColumn=null,this._lastDragClientX=null,this._reorderGhost.style.visibility="hidden",this.dispatchEvent(new CustomEvent("column-reorder",{detail:{columns:this._getColumnsInOrder()}})))}_getColumnsInOrder(e=this._columnTree.length-1){return this._columnTree[e].filter(C=>!C.hidden).sort((C,r)=>C._order-r._order)}_cellFromPoint(e=0,C=0){this._draggedColumn||this.$.scroller.toggleAttribute("no-content-pointer-events",!0);let r=this.shadowRoot.elementFromPoint(e,C);return this.$.scroller.toggleAttribute("no-content-pointer-events",!1),this._getCellFromElement(r)}_getCellFromElement(e){if(e){if(e._column)return e;let{parentElement:C}=e;if(C?._focusButton===e)return C}return null}_updateGhostPosition(e,C){let r=this._reorderGhost.getBoundingClientRect(),i=e-r.width/2,V=C-r.height/2,L=parseInt(this._reorderGhost._left||0),o=parseInt(this._reorderGhost._top||0);this._reorderGhost._left=L-(r.left-i),this._reorderGhost._top=o-(r.top-V),this._reorderGhost.style.transform=`translate(${this._reorderGhost._left}px, ${this._reorderGhost._top}px)`}_updateGhost(e){let C=this._reorderGhost;C.textContent=e._content.innerText;let r=window.getComputedStyle(e);return["boxSizing","display","width","height","background","alignItems","padding","border","flex-direction","overflow"].forEach(i=>{C.style[i]=r[i]}),C}_updateOrders(e){e!==void 0&&(e[0].forEach(C=>{C._order=0}),i4(e[0],this._orderBaseScope,0))}_resetColumnOrder(){this._columnTree===void 0||this._columnTree.every(C=>C.every((r,i)=>i===0||r._order>=C[i-1]._order))||(this._columnTree=this._getColumnTree())}_setSiblingsReorderStatus(e,C){K(e.parentNode,r=>{/column/u.test(r.localName)&&this._isSwapAllowed(r,e)&&(r._reorderStatus=C)})}_autoScroller(){if(this._lastDragClientX){let e=this._lastDragClientX-this.getBoundingClientRect().right+50,C=this.getBoundingClientRect().left-this._lastDragClientX+50;e>0?this.$.table.scrollLeft+=e/10:C>0&&(this.$.table.scrollLeft-=C/10)}this._draggedColumn&&setTimeout(()=>this._autoScroller(),10)}_isSwapAllowed(e,C){if(e&&C){let r=e!==C,i=e.parentElement===C.parentElement,V=e.frozen&&C.frozen||e.frozenToEnd&&C.frozenToEnd||!e.frozen&&!e.frozenToEnd&&!C.frozen&&!C.frozenToEnd;return r&&i&&V}}_isSwappableByPosition(e,C){let r=Array.from(this.$.header.querySelectorAll('tr:not([hidden]) [part~="cell"]')).find(L=>e.contains(L._column)),i=this.$.header.querySelector("tr:not([hidden]) [reorder-status=dragging]").getBoundingClientRect(),V=r.getBoundingClientRect();return V.left>i.left?C>V.right-i.width:C<V.left+i.width}_swapColumnOrders(e,C){[e._order,C._order]=[C._order,e._order];let[r,i]=e._order<C._order?[e,C]:[C,e];[...this.$.header.children,...this.$.footer.children,...this.$.items.children,this.$.sizer].forEach(V=>{let L=Y(V),o=L.filter(s=>r.contains(s._column)),M=L.find(s=>i.contains(s._column));o.forEach(s=>M.before(s)),V.__cells&&(V.__cells=V.__cells.toSorted((s,n)=>s._column._order-n._column._order))}),this._debounceUpdateFrozenColumn(),this._updateFirstAndLastColumn()}_getTargetColumn(e,C){if(e&&C){let r=e._column;for(;r.parentElement!==C.parentElement&&r!==this;)r=r.parentElement;return r.parentElement===C.parentElement?r:e._column}}};var v4=H=>class extends H{ready(){super.ready();let e=this.$.scroller;P1(e,"track",this._onHeaderTrack.bind(this)),e.addEventListener("touchstart",C=>{C.touches.length>1&&e.removeAttribute("column-resizing")}),e.addEventListener("touchmove",C=>{if(C.touches.length>1){e.removeAttribute("column-resizing");return}e.hasAttribute("column-resizing")&&C.preventDefault()}),e.addEventListener("contextmenu",C=>C.target.part.contains("resize-handle")&&C.preventDefault()),e.addEventListener("mousedown",C=>C.target.part.contains("resize-handle")&&C.preventDefault())}_onHeaderTrack(e){let C=e.target;if(C.part.contains("resize-handle")){if(e.detail.state!=="start"&&!this.$.scroller.hasAttribute("column-resizing"))return;let i=C.parentElement._column;for(this.$.scroller.toggleAttribute("column-resizing",!0);i.localName==="vaadin-grid-column-group";)i=i._childColumns.slice(0).sort((n,d)=>n._order-d._order).filter(n=>!n.hidden).pop();let V=this.__isRTL,L=e.detail.x,o=Array.from(this.$.header.querySelectorAll('[part~="row"]:last-child [part~="cell"]')),M=o.find(n=>n._column===i);if(M.offsetWidth){let n=getComputedStyle(M._content),d=10+parseInt(n.paddingLeft)+parseInt(n.paddingRight)+parseInt(n.borderLeftWidth)+parseInt(n.borderRightWidth)+parseInt(n.marginLeft)+parseInt(n.marginRight),p,A=M.offsetWidth,c=M.getBoundingClientRect();M.hasAttribute("frozen-to-end")?p=A+(V?L-c.right:c.left-L):p=A+(V?c.left-L:L-c.right),i.width=`${Math.max(d,p)}px`,i.flexGrow=0}o.slice(0,o.indexOf(M)).forEach(n=>{n._column.width=`${n.offsetWidth}px`,n._column.flexGrow=0});let s=this._frozenToEndCells[0];if(s&&this.$.table.scrollWidth>this.$.table.offsetWidth){let n=s.getBoundingClientRect(),d=L-(V?n.right:n.left);(V&&d<=0||!V&&d>=0)&&(this.$.table.scrollLeft+=d)}e.detail.state==="end"&&(this.$.scroller.toggleAttribute("column-resizing",!1),this.dispatchEvent(new CustomEvent("column-resize",{detail:{resizedColumn:i}}))),this._resizeHandler()}}};var b5=class H{context;items=[];pendingRequests={};#t={};#r;#e=0;#C=0;constructor(t,e,C,r,i){this.context=t,this.pageSize=e,this.size=C,this.parentCache=r,this.parentCacheIndex=i,this.#C=C||0}get parentItem(){return this.parentCache&&this.parentCache.items[this.parentCacheIndex]}get subCaches(){return Object.values(this.#t)}get isLoading(){return Object.keys(this.pendingRequests).length>0?!0:this.subCaches.some(t=>t.isLoading)}get flatSize(){return this.#C}get pageSize(){return this.#r}set pageSize(t){this.#r=t,this.pendingRequests={},this.subCaches.forEach(e=>{e.pageSize=t})}get size(){return this.#e}set size(t){if(this.#e!==t){if(this.#e=t,this.context.placeholder!==void 0){this.items.length=t||0;for(let C=0;C<t;C++)this.items[C]||=this.context.placeholder}this.items.length>t&&(this.items.length=t||0),Object.keys(this.pendingRequests).forEach(C=>{parseInt(C)*this.pageSize>=this.size&&delete this.pendingRequests[C]})}}recalculateFlatSize(){this.#C=!this.parentItem||this.context.isExpanded(this.parentItem)?this.size+this.subCaches.reduce((t,e)=>(e.recalculateFlatSize(),t+e.flatSize),0):0}setPage(t,e){let C=t*this.pageSize;e.forEach((r,i)=>{let V=C+i;(this.size===void 0||V<this.size)&&(this.items[V]=r)})}getSubCache(t){return this.#t[t]}removeSubCache(t){delete this.#t[t]}removeSubCaches(){this.#t={}}createSubCache(t){let e=new H(this.context,this.pageSize,0,this,t);return this.#t[t]=e,e}getFlatIndex(t){let e=Math.max(0,Math.min(this.size-1,t));return this.subCaches.reduce((C,r)=>{let i=r.parentCacheIndex;return e>i?C+r.flatSize:C},e)}};function V0(H,t,e=0){let C=t;for(let r of H.subCaches){let i=r.parentCacheIndex;if(C<=i)break;if(C<=i+r.flatSize)return V0(r,C-i-1,e+1);C-=r.flatSize}return{cache:H,item:H.items[C],index:C,page:Math.floor(C/H.pageSize),level:e}}function L0({getItemId:H},t,e,C=0,r=0){for(let i=0;i<t.items.length;i++){let V=t.items[i];if(V&&H(V)===H(e))return{cache:t,level:C,item:V,index:i,page:Math.floor(i/t.pageSize),subCache:t.getSubCache(i),flatIndex:r+t.getFlatIndex(i)}}for(let i of t.subCaches){let V=r+t.getFlatIndex(i.parentCacheIndex),L=L0({getItemId:H},i,e,C+1,V+1);if(L)return L}}function o0(H,[t,...e],C=0){t===1/0&&(t=H.size-1);let r=H.getFlatIndex(t),i=H.getSubCache(t);return i?.flatSize>0&&e.length?o0(i,e,C+r+1):C+r}var w5=class extends EventTarget{host;dataProvider;dataProviderParams;isExpanded;getItemId;rootCache;placeholder;isPlaceholder;constructor(t,{size:e,pageSize:C,isExpanded:r,getItemId:i,isPlaceholder:V,placeholder:L,dataProvider:o,dataProviderParams:M}){super(),this.host=t,this.getItemId=i,this.isExpanded=r,this.placeholder=L,this.isPlaceholder=V,this.dataProvider=o,this.dataProviderParams=M,this.rootCache=this.#r(C,e)}get flatSize(){return this.rootCache.flatSize}get pageSize(){return this.rootCache.pageSize}get#t(){return{isExpanded:this.isExpanded,placeholder:this.placeholder}}isLoading(){return this.rootCache.isLoading}setPageSize(t){this.rootCache.pageSize=t}setDataProvider(t){this.dataProvider=t}recalculateFlatSize(){this.rootCache.recalculateFlatSize()}clearCache(){this.rootCache=this.#r(this.rootCache.pageSize,this.rootCache.size)}getFlatIndexContext(t){return V0(this.rootCache,t)}getItemContext(t){return L0({getItemId:this.getItemId},this.rootCache,t)}getFlatIndexByPath(t){return o0(this.rootCache,t)}ensureFlatIndexLoaded(t){let{cache:e,page:C,item:r}=this.getFlatIndexContext(t);this.#C(r)||this.#e(e,C)}ensureFlatIndexHierarchy(t){let{cache:e,item:C,index:r}=this.getFlatIndexContext(t);if(this.#C(C)&&this.isExpanded(C)&&!e.getSubCache(r)){let i=e.createSubCache(r);this.#e(i,0)}}loadFirstPage(){this.#e(this.rootCache,0)}_shouldLoadCachePage(t,e){return!0}#r(t,e){return new b5(this.#t,t,e)}#e(t,e){if(!this.dataProvider||t.pendingRequests[e]||!this._shouldLoadCachePage(t,e))return;let C={page:e,pageSize:t.pageSize,parentItem:t.parentItem};this.dataProviderParams&&(C={...C,...this.dataProviderParams()});let r=(i,V)=>{t.pendingRequests[e]===r&&(V!==void 0?t.size=V:C.parentItem&&(t.size=i.length),t.setPage(e,i),this.recalculateFlatSize(),this.dispatchEvent(new CustomEvent("page-received")),delete t.pendingRequests[e],this.dispatchEvent(new CustomEvent("page-loaded")))};t.pendingRequests[e]=r,this.dispatchEvent(new CustomEvent("page-requested")),this.dataProvider(C,r)}#C(t){return this.isPlaceholder?!this.isPlaceholder(t):this.placeholder?t!==this.placeholder:!!t}};var x4=H=>class extends H{static get properties(){return{size:{type:Number,notify:!0,sync:!0},_flatSize:{type:Number,sync:!0},pageSize:{type:Number,value:50,observer:"_pageSizeChanged",sync:!0},dataProvider:{type:Object,notify:!0,observer:"_dataProviderChanged",sync:!0},loading:{type:Boolean,notify:!0,readOnly:!0,reflectToAttribute:!0},_hasData:{type:Boolean,value:!1,sync:!0},itemHasChildrenPath:{type:String,value:"children",observer:"__itemHasChildrenPathChanged",sync:!0},itemIdPath:{type:String,value:null,sync:!0},expandedItems:{type:Object,notify:!0,value:()=>[],sync:!0},__expandedKeys:{type:Object,computed:"__computeExpandedKeys(itemIdPath, expandedItems)"}}}static get observers(){return["_sizeChanged(size)","_expandedItemsChanged(expandedItems)"]}constructor(){super(),this._dataProviderController=new w5(this,{size:this.size||0,pageSize:this.pageSize,getItemId:this.getItemId.bind(this),isExpanded:this._isExpanded.bind(this),dataProvider:this.dataProvider?this.dataProvider.bind(this):null,dataProviderParams:()=>({sortOrders:this._mapSorters(),filters:this._mapFilters()})}),this._dataProviderController.addEventListener("page-requested",this._onDataProviderPageRequested.bind(this)),this._dataProviderController.addEventListener("page-received",this._onDataProviderPageReceived.bind(this)),this._dataProviderController.addEventListener("page-loaded",this._onDataProviderPageLoaded.bind(this))}_sizeChanged(e){this._dataProviderController.rootCache.size=e,this._dataProviderController.recalculateFlatSize(),this._flatSize=this._dataProviderController.flatSize}__itemHasChildrenPathChanged(e,C){!C&&e==="children"||this.requestContentUpdate()}__getRowLevel(e){let{level:C}=this._dataProviderController.getFlatIndexContext(e.index);return C}__getRowItem(e){let{item:C}=this._dataProviderController.getFlatIndexContext(e.index);return C}__ensureRowItem(e){this._dataProviderController.ensureFlatIndexLoaded(e.index)}__ensureRowHierarchy(e){this._dataProviderController.ensureFlatIndexHierarchy(e.index)}getItemId(e){return this.itemIdPath?E1(this.itemIdPath,e):e}_isExpanded(e){return this.__expandedKeys&&this.__expandedKeys.has(this.getItemId(e))}_hasChildren(e){return this.itemHasChildrenPath&&e&&!!E1(this.itemHasChildrenPath,e)}_expandedItemsChanged(){this._dataProviderController.recalculateFlatSize(),this._flatSize=this._dataProviderController.flatSize,this.__updateVisibleRows()}__computeExpandedKeys(e,C){let r=C||[],i=new Set;return r.forEach(V=>{i.add(this.getItemId(V))}),i}expandItem(e){this._isExpanded(e)||(this.expandedItems=[...this.expandedItems,e])}collapseItem(e){this._isExpanded(e)&&(this.expandedItems=this.expandedItems.filter(C=>!this._itemsEqual(C,e)))}_onDataProviderPageRequested(){this._setLoading(!0)}_onDataProviderPageReceived(){this._flatSize!==this._dataProviderController.flatSize&&(this._shouldLoadAllRenderedRowsAfterPageLoad=!0,this._flatSize=this._dataProviderController.flatSize),this._getRenderedRows().forEach(e=>this.__ensureRowHierarchy(e)),this._hasData=!0}_onDataProviderPageLoaded(){this._debouncerApplyCachedData=g.debounce(this._debouncerApplyCachedData,D.after(0),()=>{this._setLoading(!1);let e=this._shouldLoadAllRenderedRowsAfterPageLoad;this._shouldLoadAllRenderedRowsAfterPageLoad=!1,this._getRenderedRows().forEach(C=>{this.__updateRow(C),e&&this.__ensureRowItem(C)}),this.__scrollToPendingIndexes(),this.__dispatchPendingBodyCellFocus()}),this._dataProviderController.isLoading()||this._debouncerApplyCachedData.flush()}__debounceClearCache(){this.__clearCacheDebouncer=g.debounce(this.__clearCacheDebouncer,T,()=>this.clearCache())}clearCache(){this._dataProviderController.clearCache(),this._dataProviderController.rootCache.size=this.size||0,this._dataProviderController.recalculateFlatSize(),this._hasData=!1,this.__updateVisibleRows(),(!this.__virtualizer||!this.__virtualizer.size)&&this._dataProviderController.loadFirstPage()}_pageSizeChanged(e,C){this._dataProviderController.setPageSize(e),C!==void 0&&e!==C&&this.clearCache()}_checkSize(){this.size===void 0&&this._flatSize===0&&console.warn("The <vaadin-grid> needs the total number of items in order to display rows, which you can specify either by setting the `size` property, or by providing it to the second argument of the `dataProvider` function `callback` call.")}_dataProviderChanged(e,C){this._dataProviderController.setDataProvider(e?e.bind(this):null),C!==void 0&&this.clearCache(),this._ensureFirstPageLoaded(),this._debouncerCheckSize=g.debounce(this._debouncerCheckSize,D.after(2e3),this._checkSize.bind(this))}_ensureFirstPageLoaded(){this._hasData||this._dataProviderController.loadFirstPage()}_itemsEqual(e,C){return this.getItemId(e)===this.getItemId(C)}scrollToIndex(...e){if(!this.__virtualizer||!this.clientHeight||!this._columnTree){this.__pendingScrollToIndexes=e;return}let C;for(;C!==(C=this._dataProviderController.getFlatIndexByPath(e));)this._scrollToFlatIndex(C);this._dataProviderController.isLoading()&&(this.__pendingScrollToIndexes=e)}__scrollToPendingIndexes(){if(this.__pendingScrollToIndexes&&this.$.items.children.length){let e=this.__pendingScrollToIndexes;delete this.__pendingScrollToIndexes,this.scrollToIndex(...e)}}};var w2={BETWEEN:"between",ON_TOP:"on-top",ON_TOP_OR_BETWEEN:"on-top-or-between",ON_GRID:"on-grid"},x1={ON_TOP:"on-top",ABOVE:"above",BELOW:"below",EMPTY:"empty"},f4=H=>class extends H{static get properties(){return{dropMode:{type:String,sync:!0},rowsDraggable:{type:Boolean,sync:!0},dragFilter:{type:Function,sync:!0},dropFilter:{type:Function,sync:!0},__dndAutoScrollThreshold:{value:50},__draggedItems:{value:()=>[]}}}static get observers(){return["_dragDropAccessChanged(rowsDraggable, dropMode, dragFilter, dropFilter, loading)"]}constructor(){super(),this.__onDocumentDragStart=this.__onDocumentDragStart.bind(this)}ready(){super.ready(),this.$.table.addEventListener("dragstart",this._onDragStart.bind(this)),this.$.table.addEventListener("dragend",this._onDragEnd.bind(this)),this.$.table.addEventListener("dragover",this._onDragOver.bind(this)),this.$.table.addEventListener("dragleave",this._onDragLeave.bind(this)),this.$.table.addEventListener("drop",this._onDrop.bind(this)),this.$.table.addEventListener("dragenter",e=>{this.dropMode&&(e.preventDefault(),e.stopPropagation())})}connectedCallback(){super.connectedCallback(),document.addEventListener("dragstart",this.__onDocumentDragStart,{capture:!0})}disconnectedCallback(){super.disconnectedCallback(),document.removeEventListener("dragstart",this.__onDocumentDragStart,{capture:!0})}_onDragStart(e){if(this.rowsDraggable){let C=e.target;if(C.localName==="vaadin-grid-cell-content"&&(C=C.assignedSlot.parentNode.parentNode),C.parentNode!==this.$.items)return;if(e.stopPropagation(),this.toggleAttribute("dragging-rows",!0),this._safari){let L=C.style.transform;C.style.top=/translateY\((.*)\)/u.exec(L)[1],C.style.transform="none",requestAnimationFrame(()=>{C.style.top="",C.style.transform=L})}let r=C.getBoundingClientRect();e.dataTransfer.setDragImage(C,e.clientX-r.left,e.clientY-r.top);let i=[C];this._isSelected(C._item)&&(i=this.__getViewportRows().filter(L=>this._isSelected(L._item)).filter(L=>!this.dragFilter||this.dragFilter(this.__getRowModel(L)))),this.__draggedItems=i.map(L=>L._item),e.dataTransfer.setData("text",this.__formatDefaultTransferData(i)),v1(C,{dragstart:i.length>1?`${i.length}`:""}),this.style.setProperty("--_grid-drag-start-x",`${e.clientX-r.left+20}px`),this.style.setProperty("--_grid-drag-start-y",`${e.clientY-r.top+10}px`),requestAnimationFrame(()=>{v1(C,{dragstart:!1}),this.style.setProperty("--_grid-drag-start-x",""),this.style.setProperty("--_grid-drag-start-y",""),this.requestContentUpdate()});let V=new CustomEvent("grid-dragstart",{detail:{draggedItems:[...this.__draggedItems],setDragData:(L,o)=>e.dataTransfer.setData(L,o),setDraggedItemsCount:L=>C.setAttribute("dragstart",L)}});V.originalEvent=e,this.dispatchEvent(V)}}_onDragEnd(e){this.toggleAttribute("dragging-rows",!1),e.stopPropagation();let C=new CustomEvent("grid-dragend");C.originalEvent=e,this.dispatchEvent(C),this.__draggedItems=[],this.requestContentUpdate()}_onDragLeave(e){this.dropMode&&(e.stopPropagation(),this._clearDragStyles())}_onDragOver(e){if(this.dropMode){if(this._dropLocation=void 0,this._dragOverItem=void 0,this.__dndAutoScroll(e.clientY)){this._clearDragStyles();return}let C=e.composedPath().find(r=>r.localName==="tr");if(this.__updateRowScrollPositionProperty(C),!this._flatSize||this.dropMode===w2.ON_GRID)this._dropLocation=x1.EMPTY;else if(!C||C.parentNode!==this.$.items){if(C)return;if(this.dropMode===w2.BETWEEN||this.dropMode===w2.ON_TOP_OR_BETWEEN)C=Array.from(this.$.items.children).filter(r=>!r.hidden).pop(),this._dropLocation=x1.BELOW;else return}else{let r=C.getBoundingClientRect();if(this._dropLocation=x1.ON_TOP,this.dropMode===w2.BETWEEN){let i=e.clientY-r.top<r.bottom-e.clientY;this._dropLocation=i?x1.ABOVE:x1.BELOW}else this.dropMode===w2.ON_TOP_OR_BETWEEN&&(e.clientY-r.top<r.height/3?this._dropLocation=x1.ABOVE:e.clientY-r.top>r.height/3*2&&(this._dropLocation=x1.BELOW))}if(C?.hasAttribute("drop-disabled")){this._dropLocation=void 0;return}e.stopPropagation(),e.preventDefault(),this._dropLocation===x1.EMPTY?this.toggleAttribute("dragover",!0):C?(this._dragOverItem=C._item,C.getAttribute("dragover")!==this._dropLocation&&r0(C,{dragover:this._dropLocation})):this._clearDragStyles()}}__onDocumentDragStart(e){if(e.target.contains(this)){let C=[e.target,this.$.items,this.$.scroller],r=C.map(i=>i.style.cssText);this.$.table.scrollHeight>2e4&&(this.$.scroller.style.display="none"),g2&&(e.target.style.willChange="transform"),C2&&(this.$.items.style.flexShrink=1),requestAnimationFrame(()=>{C.forEach((i,V)=>{i.style.cssText=r[V]})})}}__dndAutoScroll(e){if(this.__dndAutoScrolling)return!0;let C=this.$.header.getBoundingClientRect().bottom,r=this.$.footer.getBoundingClientRect().top,i=C-e+this.__dndAutoScrollThreshold,V=e-r+this.__dndAutoScrollThreshold,L=0;if(V>0?L=V*2:i>0&&(L=-i*2),L){let o=this.$.table.scrollTop;if(this.$.table.scrollTop+=L,o!==this.$.table.scrollTop)return this.__dndAutoScrolling=!0,setTimeout(()=>{this.__dndAutoScrolling=!1},20),!0}}__getViewportRows(){let e=this.$.header.getBoundingClientRect().bottom,C=this.$.footer.getBoundingClientRect().top;return Array.from(this.$.items.children).filter(r=>{let i=r.getBoundingClientRect();return i.bottom>e&&i.top<C})}_clearDragStyles(){this.removeAttribute("dragover"),K(this.$.items,e=>{r0(e,{dragover:null})})}__updateDragSourceParts(e,C){v1(e,{"drag-source":this.__draggedItems.includes(C.item)})}_onDrop(e){if(this.dropMode&&this._dropLocation){e.stopPropagation(),e.preventDefault();let C=e.dataTransfer.types&&Array.from(e.dataTransfer.types).map(i=>({type:i,data:e.dataTransfer.getData(i)}));this._clearDragStyles();let r=new CustomEvent("grid-drop",{bubbles:e.bubbles,cancelable:e.cancelable,detail:{dropTargetItem:this._dragOverItem,dropLocation:this._dropLocation,dragData:C}});r.originalEvent=e,this.dispatchEvent(r)}}__formatDefaultTransferData(e){return e.map(C=>Y(C).filter(r=>!r.hidden).map(r=>r._content.textContent.trim()).filter(r=>r).join("	")).join(`
`)}_dragDropAccessChanged(){this.filterDragAndDrop()}filterDragAndDrop(){K(this.$.items,e=>{e.hidden||this._filterDragAndDrop(e,this.__getRowModel(e))})}_filterDragAndDrop(e,C){let r=this.loading||e.hasAttribute("loading"),i=!this.rowsDraggable||r||this.dragFilter&&!this.dragFilter(C),V=!this.dropMode||r||this.dropFilter&&!this.dropFilter(C),L=g2?"draggable-source":"draggable";M1(e,o=>{i?o._content.removeAttribute(L):o._content.setAttribute(L,!0)}),v1(e,{"drag-disabled":!!i,"drop-disabled":!!V})}};function g4(H,t){if(!H||!t||H.length!==t.length)return!1;for(let e=0,C=H.length;e<C;e++)if(H[e]instanceof Array&&t[e]instanceof Array){if(!g4(H[e],t[e]))return!1}else if(H[e]!==t[e])return!1;return!0}var S4=H=>class extends H{static get properties(){return{_columnTree:{type:Object,sync:!0}}}ready(){super.ready(),this._addNodeObserver()}_hasColumnGroups(e){return e.some(C=>C.localName==="vaadin-grid-column-group")}_getChildColumns(e){return V2.getColumns(e)}_flattenColumnGroups(e){return e.map(C=>C.localName==="vaadin-grid-column-group"?this._getChildColumns(C):[C]).reduce((C,r)=>C.concat(r),[])}_getColumnTree(){let e=V2.getColumns(this),C=[e],r=e;for(;this._hasColumnGroups(r);)r=this._flattenColumnGroups(r),C.push(r);return C}_debounceUpdateColumnTree(){this.__updateColumnTreeDebouncer=g.debounce(this.__updateColumnTreeDebouncer,T,()=>this._updateColumnTree())}_updateColumnTree(){let e=this._getColumnTree();g4(e,this._columnTree)||(this._columnTree=e)}_addNodeObserver(){this._observer=new V2(this,(e,C)=>{let r=C.flatMap(V=>V._allCells),i=V=>r.filter(L=>L?._content.contains(V)).length;this.__removeSorters(this._sorters.filter(i)),this.__removeFilters(this._filters.filter(i)),this._debounceUpdateColumnTree(),this._debouncerCheckImports=g.debounce(this._debouncerCheckImports,D.after(2e3),this._checkImports.bind(this)),this._ensureFirstPageLoaded()})}_checkImports(){["vaadin-grid-column-group","vaadin-grid-filter","vaadin-grid-filter-column","vaadin-grid-tree-toggle","vaadin-grid-selection-column","vaadin-grid-sort-column","vaadin-grid-sorter"].forEach(e=>{this.querySelector(e)&&!customElements.get(e)&&console.warn(`Make sure you have imported the required module for <${e}> element.`)})}_updateFirstAndLastColumn(){Array.from(this.shadowRoot.querySelectorAll("tr")).forEach(e=>this._updateFirstAndLastColumnForRow(e))}_updateFirstAndLastColumnForRow(e){Y(e).forEach((C,r,i)=>{l1(C,"first-column",r===0),l1(C,"last-column",r===i.length-1)})}_isColumnElement(e){return e.nodeType===Node.ELEMENT_NODE&&/\bcolumn\b/u.test(e.localName)}};var _4=H=>class extends H{getEventContext(e){let C={},{cell:r}=this._getGridEventLocation(e);return r&&(C.section=["body","header","footer","details"].find(i=>r.part.contains(`${i}-cell`)),r._column&&(C.column=r._column),(C.section==="body"||C.section==="details")&&Object.assign(C,this.__getRowModel(r.__parentRow))),C}};var Z4=H=>class extends H{static get properties(){return{_filters:{type:Array,value:()=>[]}}}constructor(){super(),this._filterChanged=this._filterChanged.bind(this),this.addEventListener("filter-changed",this._filterChanged)}_filterChanged(e){e.stopPropagation(),this.__addFilter(e.target),this.__applyFilters()}__removeFilters(e){e.length!==0&&(this._filters=this._filters.filter(C=>e.indexOf(C)<0),this.__applyFilters())}__addFilter(e){this._filters.indexOf(e)===-1&&this._filters.push(e)}__applyFilters(){this.dataProvider&&this.isAttached&&this.clearCache()}_mapFilters(){return this._filters.map(e=>({path:e.path,value:e.value}))}};function O5(H){return H instanceof HTMLTableRowElement}function k5(H){return H instanceof HTMLTableCellElement}function F1(H){return H.matches('[part~="details-cell"]')}var y4=H=>class extends H{static get properties(){return{_headerFocusable:{type:Object,observer:"_focusableChanged",sync:!0},_itemsFocusable:{type:Object,observer:"_focusableChanged",sync:!0},_footerFocusable:{type:Object,observer:"_focusableChanged",sync:!0},_navigatingIsHidden:Boolean,_focusedItemIndex:{type:Number,value:0},_focusedColumnOrder:Number,_focusedCell:{type:Object,observer:"_focusedCellChanged",sync:!0},interacting:{type:Boolean,value:!1,reflectToAttribute:!0,readOnly:!0,observer:"_interactingChanged"}}}get __rowFocusMode(){return[this._headerFocusable,this._itemsFocusable,this._footerFocusable].some(O5)}set __rowFocusMode(e){["_itemsFocusable","_footerFocusable","_headerFocusable"].forEach(C=>{let r=this[C];if(e){let i=r?.parentElement;k5(r)?this[C]=i:k5(i)&&(this[C]=i.parentElement)}else if(!e&&O5(r)){let i=r.firstElementChild;this[C]=i._focusButton||i}})}get _visibleItemsCount(){return this._lastVisibleIndex-this._firstVisibleIndex-1}ready(){super.ready(),!(this._ios||this._android)&&(this.addEventListener("keydown",this._onKeyDown),this.addEventListener("keyup",this._onKeyUp),this.addEventListener("focusin",this._onFocusIn),this.addEventListener("focusout",this._onFocusOut),this.$.table.addEventListener("focusin",this._onContentFocusIn.bind(this)),this.addEventListener("mousedown",()=>{this.toggleAttribute("navigating",!1),this._isMousedown=!0,this._focusedColumnOrder=void 0}),this.addEventListener("mouseup",()=>{this._isMousedown=!1}))}_focusableChanged(e,C){C&&C.setAttribute("tabindex","-1"),e&&this._updateGridSectionFocusTarget(e)}_focusedCellChanged(e,C){C&&k(C,"focused-cell",!1),e&&k(e,"focused-cell",!0)}_interactingChanged(){this._updateGridSectionFocusTarget(this._headerFocusable),this._updateGridSectionFocusTarget(this._itemsFocusable),this._updateGridSectionFocusTarget(this._footerFocusable)}__updateItemsFocusable(){if(!this._itemsFocusable)return;let e=this.shadowRoot.activeElement===this._itemsFocusable;this._getRenderedRows().forEach(C=>{if(C.index===this._focusedItemIndex)if(this.__rowFocusMode)this._itemsFocusable=C;else{let r=this._itemsFocusable.parentElement,i=this._itemsFocusable;if(r){k5(r)&&(i=r,r=r.parentElement);let V=[...r.children].indexOf(i);this._itemsFocusable=this.__getFocusable(C,C.children[V])}}}),e&&this._itemsFocusable.focus()}_onKeyDown(e){let C=e.key,r;switch(C){case"ArrowUp":case"ArrowDown":case"ArrowLeft":case"ArrowRight":case"PageUp":case"PageDown":case"Home":case"End":r="Navigation";break;case"Enter":case"Escape":case"F2":r="Interaction";break;case"Tab":r="Tab";break;case" ":r="Space";break;default:break}this._detectInteracting(e),this.interacting&&r!=="Interaction"&&(r=void 0),r&&this[`_on${r}KeyDown`](e,C)}__ensureFlatIndexInViewport(e){let C=[...this.$.items.children].find(r=>r.index===e);C?this.__scrollIntoViewport(C):this._scrollToFlatIndex(e)}__isRowExpandable(e){return this._hasChildren(e._item)&&!this._isExpanded(e._item)}__isRowCollapsible(e){return this._isExpanded(e._item)}_onNavigationKeyDown(e,C){e.preventDefault();let r=this.__isRTL,i=e.composedPath().find(O5),V=e.composedPath().find(k5),L=0,o=0;switch(C){case"ArrowRight":L=r?-1:1;break;case"ArrowLeft":L=r?1:-1;break;case"Home":this.__rowFocusMode||e.ctrlKey?o=-1/0:L=-1/0;break;case"End":this.__rowFocusMode||e.ctrlKey?o=1/0:L=1/0;break;case"ArrowDown":o=1;break;case"ArrowUp":o=-1;break;case"PageDown":if(this.$.items.contains(i)){let n=this.__getIndexInGroup(i,this._focusedItemIndex);this._scrollToFlatIndex(n)}o=this._visibleItemsCount;break;case"PageUp":o=-this._visibleItemsCount;break;default:break}if(this.__rowFocusMode&&!i||!this.__rowFocusMode&&!V)return;let M=r?"ArrowLeft":"ArrowRight",s=r?"ArrowRight":"ArrowLeft";if(C===M){if(this.__rowFocusMode){if(this.__isRowExpandable(i)){this.expandItem(i._item);return}this.__rowFocusMode=!1,this._onCellNavigation(i.firstElementChild,0,0);return}}else if(C===s){if(this.__rowFocusMode){if(this.__isRowCollapsible(i)){this.collapseItem(i._item);return}}else if(V===i.firstElementChild||F1(V)){this.__rowFocusMode=!0,this._onRowNavigation(i,0);return}}this.__rowFocusMode?this._onRowNavigation(i,o):this._onCellNavigation(V,L,o)}_onRowNavigation(e,C){let{dstRow:r}=this.__navigateRows(C,e);r&&r.focus()}__getIndexInGroup(e,C){let r=e.parentNode;return r===this.$.items?C??e.index:[...r.children].indexOf(e)}__navigateRows(e,C,r){let i=this.__getIndexInGroup(C,this._focusedItemIndex),V=C.parentNode,L=(V===this.$.items?this._flatSize:V.children.length)-1,o=Math.max(0,Math.min(i+e,L));if(V!==this.$.items){if(o>i)for(;o<L&&V.children[o].hidden;)o+=1;else if(o<i)for(;o>0&&V.children[o].hidden;)o-=1;return this.toggleAttribute("navigating",!0),{dstRow:V.children[o]}}let M=!1;if(r){let s=F1(r);if(V===this.$.items){let n=C._item,{item:d}=this._dataProviderController.getFlatIndexContext(o);s?M=e===0:M=e===1&&this._isDetailsOpened(n)||e===-1&&o!==i&&this._isDetailsOpened(d),M!==s&&(e===1&&M||e===-1&&!M)&&(o=i)}}return this.__ensureFlatIndexInViewport(o),this._focusedItemIndex=o,this.toggleAttribute("navigating",!0),{dstRow:[...V.children].find(s=>!s.hidden&&s.index===o),dstIsRowDetails:M}}_onCellNavigation(e,C,r){let i=e.parentNode,{dstRow:V,dstIsRowDetails:L}=this.__navigateRows(r,i,e);if(!V)return;let o=F1(e),M=i.parentNode;if(this._focusedColumnOrder===void 0&&(o?this._focusedColumnOrder=0:this._focusedColumnOrder=e._column._order),L)[...V.children].find(F1).focus();else{let s=this.__getIndexInGroup(V,this._focusedItemIndex),n=this._getColumns(M,s).filter(y=>!y.hidden),d=n.map(y=>y._order).sort((y,Z)=>y-Z),p=d.length-1,A=d.indexOf(d.slice(0).sort((y,Z)=>Math.abs(y-this._focusedColumnOrder)-Math.abs(Z-this._focusedColumnOrder))[0]),c=r===0&&o?A:Math.max(0,Math.min(A+C,p));c!==A&&(this._focusedColumnOrder=void 0);let x=n.find(y=>y._order===d[c]),f;if(this.$.items.contains(e)){let y=[...this.$.sizer.children].find(Z=>Z._column===x);this._lazyColumns&&(this.__isColumnInViewport(y._column)||y.scrollIntoView(),this.__updateColumnsBodyContentHidden(),this.__updateHorizontalScrollPosition()),f=[...V.children].find(Z=>Z._column===y._column),this._scrollHorizontallyToCell(f)}else f=[...V.children].find(y=>y._column.contains(x)),this._scrollHorizontallyToCell(f);f.focus({preventScroll:!0})}}_onInteractionKeyDown(e,C){let r=e.composedPath()[0],i=r.localName==="input"&&!/^(button|checkbox|color|file|image|radio|range|reset|submit)$/iu.test(r.type),V;switch(C){case"Enter":V=this.interacting?!i:!0;break;case"Escape":V=!1;break;case"F2":V=!this.interacting;break;default:break}let{cell:L}=this._getGridEventLocation(e);if(this.interacting!==V&&L!==null)if(V){let o=L._content.querySelector("[focus-target]")||[...L._content.querySelectorAll("*")].find(M=>this._isFocusable(M));o&&(e.preventDefault(),o.focus(),this._setInteracting(!0),this.toggleAttribute("navigating",!1))}else e.preventDefault(),this._focusedColumnOrder=void 0,L.focus(),this._setInteracting(!1),this.toggleAttribute("navigating",!0);C==="Escape"&&this._hideTooltip(!0)}_predictFocusStepTarget(e,C){let r=[this.$.table,this._headerFocusable,this.__emptyState?this.$.emptystatecell:this._itemsFocusable,this._footerFocusable,this.$.focusexit],i=r.indexOf(e);for(i+=C;i>=0&&i<=r.length-1;){let L=r[i];if(L&&!this.__rowFocusMode&&(L=r[i].parentNode),!L||L.hidden)i+=C;else break}let V=r[i];if(V&&!this.__isHorizontallyInViewport(V)){let L=this._getColumnsInOrder().find(o=>this.__isColumnInViewport(o));if(L)if(V===this._headerFocusable)V=L._headerCell;else if(V===this._itemsFocusable){let o=V._column._cells.indexOf(V);V=L._cells[o]}else V===this._footerFocusable&&(V=L._footerCell)}return V}_onTabKeyDown(e){let C=this._predictFocusStepTarget(e.composedPath()[0],e.shiftKey?-1:1);C&&(e.stopPropagation(),C===this._itemsFocusable&&(this.__ensureFlatIndexInViewport(this._focusedItemIndex),this.__updateItemsFocusable(),C=this._itemsFocusable),C.focus(),C!==this.$.table&&C!==this.$.focusexit&&e.preventDefault(),this.toggleAttribute("navigating",!0))}_onSpaceKeyDown(e){e.preventDefault();let C=e.composedPath()[0],r=O5(C);(r||!C._content||!C._content.firstElementChild)&&this.dispatchEvent(new CustomEvent(r?"row-activate":"cell-activate",{detail:{model:this.__getRowModel(r?C:C.parentElement)}}))}_onKeyUp(e){if(!/^( |SpaceBar)$/u.test(e.key)||this.interacting)return;e.preventDefault();let C=e.composedPath()[0],r=C._content&&C._content.firstElementChild||C,i=this.hasAttribute("navigating"),V=new MouseEvent("click",{shiftKey:e.shiftKey,bubbles:!0,composed:!0,cancelable:!0});V.skipCellActivate=r===C,r.dispatchEvent(V),this.toggleAttribute("navigating",i)}_onFocusIn(e){this._isMousedown||this.toggleAttribute("navigating",!0);let C=e.composedPath()[0];C===this.$.table||C===this.$.focusexit?(this._isMousedown||this._predictFocusStepTarget(C,C===this.$.table?1:-1).focus(),this._setInteracting(!1)):this._detectInteracting(e)}_onFocusOut(e){this.toggleAttribute("navigating",!1),this._detectInteracting(e),this._hideTooltip(),this._focusedCell=null}_onContentFocusIn(e){let{section:C,cell:r,row:i}=this._getGridEventLocation(e);if(!(!r&&!this.__rowFocusMode)&&(this._detectInteracting(e),C&&(r||i)))if(this._activeRowGroup=C,C===this.$.header?this._headerFocusable=this.__getFocusable(i,r):C===this.$.items?(this._itemsFocusable=this.__getFocusable(i,r),this._focusedItemIndex=i.index):C===this.$.footer&&(this._footerFocusable=this.__getFocusable(i,r)),r){let V=this.getEventContext(e);this.__pendingBodyCellFocus=this.loading&&V.section==="body",!this.__pendingBodyCellFocus&&r!==this.$.emptystatecell&&r.dispatchEvent(new CustomEvent("cell-focus",{bubbles:!0,composed:!0,detail:{context:V}})),this._focusedCell=r._focusButton||r,Q()&&e.target===r&&this._showTooltip(e)}else this._focusedCell=null}__dispatchPendingBodyCellFocus(){this.__pendingBodyCellFocus&&this.shadowRoot.activeElement===this._itemsFocusable&&this._itemsFocusable.dispatchEvent(new Event("focusin",{bubbles:!0,composed:!0}))}__getFocusable(e,C){return this.__rowFocusMode?e:C._focusButton||C}_detectInteracting(e){let C=e.composedPath().some(r=>r.localName==="slot"&&this.shadowRoot.contains(r));this._setInteracting(C),this.__updateHorizontalScrollPosition()}_updateGridSectionFocusTarget(e){if(!e)return;let C=this._getGridSectionFromFocusTarget(e),r=this.interacting&&C===this._activeRowGroup;e.tabIndex=r?-1:0}_preventScrollerRotatingCellFocus(){this._activeRowGroup===this.$.items&&(this.__preventScrollerRotatingCellFocusDebouncer=g.debounce(this.__preventScrollerRotatingCellFocusDebouncer,t1,()=>{let e=this._activeRowGroup===this.$.items;this._getRenderedRows().some(r=>r.index===this._focusedItemIndex)?(this.__updateItemsFocusable(),e&&!this.__rowFocusMode&&(this._focusedCell=this._itemsFocusable),this._navigatingIsHidden&&(this.toggleAttribute("navigating",!0),this._navigatingIsHidden=!1)):e&&(this._focusedCell=null,this.hasAttribute("navigating")&&(this._navigatingIsHidden=!0,this.toggleAttribute("navigating",!1)))}))}_getColumns(e,C){let r=this._columnTree.length-1;return e===this.$.header?r=C:e===this.$.footer&&(r=this._columnTree.length-1-C),this._columnTree[r]}__isValidFocusable(e){return this.$.table.contains(e)&&e.offsetHeight}_resetKeyboardNavigation(){if(!this.$&&this.performUpdate&&this.performUpdate(),["header","footer"].forEach(e=>{if(!this.__isValidFocusable(this[`_${e}Focusable`])){let C=[...this.$[e].children].find(i=>i.offsetHeight),r=C?[...C.children].find(i=>!i.hidden):null;C&&r&&(this[`_${e}Focusable`]=this.__getFocusable(C,r))}}),!this.__isValidFocusable(this._itemsFocusable)&&this.$.items.firstElementChild){let e=this.__getFirstVisibleItem(),C=e?[...e.children].find(r=>!r.hidden):null;C&&e&&(this._focusedColumnOrder=void 0,this._itemsFocusable=this.__getFocusable(e,C))}else this.__updateItemsFocusable()}_scrollHorizontallyToCell(e){if(e.hasAttribute("frozen")||e.hasAttribute("frozen-to-end")||F1(e))return;let C=e.getBoundingClientRect(),r=e.parentNode,i=Array.from(r.children).indexOf(e),V=this.$.table.getBoundingClientRect(),L=this.$.table.clientWidth-this.$.table.offsetWidth,o=V.left-(this.__isRTL?L:0),M=V.right+(this.__isRTL?0:L);for(let s=i-1;s>=0;s--){let n=r.children[s];if(!(n.hasAttribute("hidden")||F1(n))&&(n.hasAttribute("frozen")||n.hasAttribute("frozen-to-end"))){o=n.getBoundingClientRect().right;break}}for(let s=i+1;s<r.children.length;s++){let n=r.children[s];if(!(n.hasAttribute("hidden")||F1(n))&&(n.hasAttribute("frozen")||n.hasAttribute("frozen-to-end"))){M=n.getBoundingClientRect().left;break}}C.left<o&&(this.$.table.scrollLeft+=C.left-o),C.right>M&&(this.$.table.scrollLeft+=C.right-M)}_getGridEventLocation(e){let C=e.__composedPath||e.composedPath(),r=C.indexOf(this.$.table),i=r>=1?C[r-1]:null,V=r>=2?C[r-2]:null,L=r>=3?C[r-3]:null;return{section:i,row:V,cell:L}}_getGridSectionFromFocusTarget(e){return e===this._headerFocusable?this.$.header:e===this._itemsFocusable?this.$.items:e===this._footerFocusable?this.$.footer:null}};var b4=H=>class extends H{static get properties(){return{__hostVisible:{type:Boolean,value:!1},__tableRect:Object,__headerRect:Object,__itemsRect:Object,__footerRect:Object}}ready(){super.ready();let t=new ResizeObserver(e=>{e.findLast(({target:o})=>o===this)&&(this.__hostVisible=this.checkVisibility());let r=e.findLast(({target:o})=>o===this.$.table);r&&(this.__tableRect=r.contentRect);let i=e.findLast(({target:o})=>o===this.$.header);i&&(this.__headerRect=i.contentRect);let V=e.findLast(({target:o})=>o===this.$.items);V&&(this.__itemsRect=V.contentRect);let L=e.findLast(({target:o})=>o===this.$.footer);L&&(this.__footerRect=L.contentRect)});t.observe(this),t.observe(this.$.table),t.observe(this.$.header),t.observe(this.$.items),t.observe(this.$.footer)}};var w4=H=>class extends H{static get properties(){return{detailsOpenedItems:{type:Array,value:()=>[],sync:!0},rowDetailsRenderer:{type:Function,sync:!0},_detailsCells:{type:Array},__detailsOpenedKeys:{type:Object,computed:"__computeDetailsOpenedKeys(itemIdPath, detailsOpenedItems)"}}}static get observers(){return["_detailsOpenedItemsChanged(detailsOpenedItems, rowDetailsRenderer)","_rowDetailsRendererChanged(rowDetailsRenderer)"]}ready(){super.ready(),this._detailsCellResizeObserver=new ResizeObserver(e=>{e.forEach(({target:C})=>{this._updateDetailsCellHeight(C.parentElement)})})}_rowDetailsRendererChanged(e){e&&this._columnTree&&this._getRenderedRows().forEach(C=>{if(!C.querySelector("[part~=details-cell]")){this.__initRow(C,this._columnTree[this._columnTree.length-1]),this.__updateRow(C);return}C.hasAttribute("details-opened")&&this.__updateRow(C)})}_detailsOpenedItemsChanged(e,C){this._getRenderedRows().forEach(r=>{r.hasAttribute("details-opened")!==!!(C&&this._isDetailsOpened(r._item))&&this.__updateRow(r)})}_configureDetailsCell(e){k(e,"cell",!0),k(e,"details-cell",!0),e.toggleAttribute("frozen",!0),this._detailsCellResizeObserver.observe(e)}_toggleDetailsCell(e,C){let r=e.querySelector('[part~="details-cell"]');r&&(r.hidden=!C,!r.hidden&&this.rowDetailsRenderer&&(r._renderer=this.rowDetailsRenderer))}_updateDetailsCellHeight(e){let C=e.querySelector('[part~="details-cell"]');C&&(this.__updateDetailsRowPadding(e,C),requestAnimationFrame(()=>this.__updateDetailsRowPadding(e,C)))}__updateDetailsRowPadding(e,C){C.hidden?e.style.removeProperty("padding-bottom"):e.style.setProperty("padding-bottom",`${C.offsetHeight}px`)}_updateDetailsCellHeights(){this._getRenderedRows().forEach(e=>{this._updateDetailsCellHeight(e)})}_isDetailsOpened(e){return this.__detailsOpenedKeys&&this.__detailsOpenedKeys.has(this.getItemId(e))}__computeDetailsOpenedKeys(e,C){let r=C||[],i=new Set;return r.forEach(V=>{i.add(this.getItemId(V))}),i}openItemDetails(e){this._isDetailsOpened(e)||(this.detailsOpenedItems=[...this.detailsOpenedItems,e])}closeItemDetails(e){this._isDetailsOpened(e)&&(this.detailsOpenedItems=this.detailsOpenedItems.filter(C=>!this._itemsEqual(C,e)))}};function E5(H,t){let{scrollLeft:e}=H;return t!=="rtl"?e:H.scrollWidth-H.clientWidth+e}function O4(H,t,e){t!=="rtl"?H.scrollLeft=e:H.scrollLeft=H.clientWidth-H.scrollWidth+e}var T5=class{constructor(t,e){this.host=t,this.scrollTarget=e||t,this.__boundOnScroll=this.__onScroll.bind(this)}hostConnected(){this.initialized||(this.initialized=!0,this.observe())}observe(){let{host:t}=this;this.__resizeObserver=new ResizeObserver(()=>this.__onResize()),this.__resizeObserver.observe(t),[...t.children].forEach(e=>{this.__resizeObserver.observe(e)}),this.__childObserver=new MutationObserver(e=>{e.forEach(({addedNodes:C,removedNodes:r})=>{C.forEach(i=>{i.nodeType===Node.ELEMENT_NODE&&this.__resizeObserver.observe(i)}),r.forEach(i=>{i.nodeType===Node.ELEMENT_NODE&&this.__resizeObserver.unobserve(i)}),C.length===0&&r.length>0&&this.__updateState({sync:!0})})}),this.__childObserver.observe(t,{childList:!0}),this.scrollTarget.addEventListener("scroll",this.__boundOnScroll)}__onResize(){this.__updateState({sync:!1})}__onScroll(){this.__updateState({sync:!0})}__updateState({sync:t}){cancelAnimationFrame(this.__resizeRaf);let e=this.__readState();t?this.__writeState(e):this.__resizeRaf=requestAnimationFrame(()=>this.__writeState(e))}__readState(){let t=this.scrollTarget,e="";t.scrollTop>0&&(e+=" top"),Math.ceil(t.scrollTop)<Math.ceil(t.scrollHeight-t.clientHeight)&&(e+=" bottom");let C=Math.abs(t.scrollLeft);return C>0&&(e+=" start"),Math.ceil(C)<Math.ceil(t.scrollWidth-t.clientWidth)&&(e+=" end"),{overflow:e.trim()}}__writeState({overflow:t}){t?this.host.setAttribute("overflow",t):this.host.removeAttribute("overflow")}};var k4={SCROLLING:500,UPDATE_CONTENT_VISIBILITY:100},E4=H=>class extends H{static get properties(){return{columnRendering:{type:String,value:"eager",sync:!0},_frozenCells:{type:Array,value:()=>[]},_frozenToEndCells:{type:Array,value:()=>[]}}}static get observers(){return["__columnRenderingChanged(_columnTree, columnRendering)"]}get _scrollLeft(){return this.$.table.scrollLeft}get _scrollTop(){return this.$.table.scrollTop}set _scrollTop(e){this.$.table.scrollTop=e}get _lazyColumns(){return this.columnRendering==="lazy"}ready(){super.ready(),this.scrollTarget=this.$.table,this.$.items.addEventListener("focusin",e=>{let C=e.composedPath(),r=C[C.indexOf(this.$.items)-1];if(r){if(!this._isMousedown){let i=this.$.table.clientHeight,V=this.$.header.clientHeight,L=this.$.footer.clientHeight,o=i-V-L,s=r.clientHeight>o?e.target:r;this.__scrollIntoViewport(s)}this.$.table.contains(e.relatedTarget)||this.$.table.dispatchEvent(new CustomEvent("virtualizer-element-focused",{detail:{element:r}}))}}),this.$.table.addEventListener("scroll",()=>this._afterScroll()),this.__overflowController=new T5(this,this.$.table),this.addController(this.__overflowController)}_scrollToFlatIndex(e){e=Math.min(this._flatSize-1,Math.max(0,e)),this.__virtualizer.scrollToIndex(e);let C=[...this.$.items.children].find(r=>r.index===e);this.__scrollIntoViewport(C)}scrollToColumn(e){if(!this._columnTree){this.__pendingScrollToColumn=e;return}let C=this._getColumnsInOrder(),r;if(typeof e=="number"){if(r=C[e],!r){console.warn(`Column index ${e} is out of bounds`);return}}else if(r=e,!C.includes(r)){console.warn("Column is not a visible column of this grid");return}r.frozen||r.frozenToEnd||(this._scrollHorizontallyToCell(r._headerCell),this.__updateHorizontalScrollPosition(),this.__updateColumnsBodyContentHidden())}__scrollToPendingColumn(){if(this.__pendingScrollToColumn!==void 0){let e=this.__pendingScrollToColumn;delete this.__pendingScrollToColumn,this.scrollToColumn(e)}}__scrollIntoViewport(e){if(!e)return;let C=e.getBoundingClientRect(),r=getComputedStyle(e),i=C.top+parseInt(r.scrollMarginTop||0),V=C.bottom+parseInt(r.scrollMarginBottom||0),L=this.$.footer.getBoundingClientRect().top,o=this.$.header.getBoundingClientRect().bottom;V>L?this.$.table.scrollTop+=V-L:i<o&&(this.$.table.scrollTop-=o-i)}_scheduleScrolling(){this._scrollingFrame||(this._scrollingFrame=requestAnimationFrame(()=>this.$.scroller.toggleAttribute("scrolling",!0))),this._debounceScrolling=g.debounce(this._debounceScrolling,D.after(k4.SCROLLING),()=>{cancelAnimationFrame(this._scrollingFrame),delete this._scrollingFrame,this.$.scroller.toggleAttribute("scrolling",!1)})}_afterScroll(){this.__updateHorizontalScrollPosition(),this.hasAttribute("reordering")||this._scheduleScrolling(),this.hasAttribute("navigating")||this._hideTooltip(!0),this._debounceColumnContentVisibility=g.debounce(this._debounceColumnContentVisibility,D.after(k4.UPDATE_CONTENT_VISIBILITY),()=>{this._lazyColumns&&this.__cachedScrollLeft!==this._scrollLeft&&(this.__cachedScrollLeft=this._scrollLeft,this.__updateColumnsBodyContentHidden())})}__updateColumnsBodyContentHidden(){if(!this._columnTree||!this._areSizerCellsAssigned())return;this.__scrollToPendingColumn();let e=this._getColumnsInOrder(),C=!1;if(e.forEach(r=>{let i=this._lazyColumns&&!this.__isColumnInViewport(r);r._bodyContentHidden!==i&&(C=!0,r._cells.forEach(V=>{if(V!==r._sizerCell){if(i)V.remove();else if(V.__parentRow){let L=[...V.__parentRow.children].find(o=>e.indexOf(o._column)>e.indexOf(r));V.__parentRow.insertBefore(V,L)}}})),r._bodyContentHidden=i}),C&&this._frozenCellsChanged(),this._lazyColumns){let r=[...e].reverse().find(L=>L.frozen),i=this.__getColumnEnd(r),V=e.find(L=>!L.frozen&&!L._bodyContentHidden);this.__lazyColumnsStart=this.__getColumnStart(V)-i,this.$.items.style.setProperty("--_grid-lazy-columns-start",`${this.__lazyColumnsStart}px`),this._resetKeyboardNavigation()}}__getColumnEnd(e){return e?e._sizerCell.offsetLeft+(this.__isRTL?0:e._sizerCell.offsetWidth):this.__isRTL?this.$.table.clientWidth:0}__getColumnStart(e){return e?e._sizerCell.offsetLeft+(this.__isRTL?e._sizerCell.offsetWidth:0):this.__isRTL?this.$.table.clientWidth:0}__isColumnInViewport(e){return e.frozen||e.frozenToEnd?!0:this.__isHorizontallyInViewport(e._sizerCell)}__isHorizontallyInViewport(e){return e.offsetLeft+e.offsetWidth>=this._scrollLeft&&e.offsetLeft<=this._scrollLeft+this.clientWidth}__columnRenderingChanged(e,C){C==="eager"?this.$.scroller.removeAttribute("column-rendering"):this.$.scroller.setAttribute("column-rendering",C),this.__updateColumnsBodyContentHidden()}_frozenCellsChanged(){this._debouncerCacheElements=g.debounce(this._debouncerCacheElements,T,()=>{Array.from(this.shadowRoot.querySelectorAll('[part~="cell"]')).forEach(e=>{e.style.transform=""}),this._frozenCells=Array.prototype.slice.call(this.$.table.querySelectorAll("[frozen]")),this._frozenToEndCells=Array.prototype.slice.call(this.$.table.querySelectorAll("[frozen-to-end]")),this.__updateHorizontalScrollPosition()}),this._debounceUpdateFrozenColumn()}_debounceUpdateFrozenColumn(){this.__debounceUpdateFrozenColumn=g.debounce(this.__debounceUpdateFrozenColumn,T,()=>this._updateFrozenColumn())}_updateFrozenColumn(){if(!this._columnTree)return;let e=this._columnTree[this._columnTree.length-1].slice(0);e.sort((i,V)=>i._order-V._order);let C,r;for(let i=0;i<e.length;i++){let V=e[i];V._lastFrozen=!1,V._firstFrozenToEnd=!1,r===void 0&&V.frozenToEnd&&!V.hidden&&(r=i),V.frozen&&!V.hidden&&(C=i)}C!==void 0&&(e[C]._lastFrozen=!0),r!==void 0&&(e[r]._firstFrozenToEnd=!0),this.__updateColumnsBodyContentHidden()}__updateHorizontalScrollPosition(){if(!this._columnTree)return;let e=this.$.table.scrollWidth,C=this.$.table.clientWidth,r=Math.max(0,this.$.table.scrollLeft),i=E5(this.$.table,this.getAttribute("dir")),V=`translate(${-r}px, 0)`;this.$.header.style.transform=V,this.$.footer.style.transform=V,this.$.items.style.transform=V;let L=this.__isRTL?i+C-e:r;this.__horizontalScrollPosition=L;let o=`translate(${L}px, 0)`;this._frozenCells.forEach(c=>{c.style.transform=o});let M=this.__isRTL?i:r+C-e,s=`translate(${M}px, 0)`,n=s;if(this._lazyColumns&&this._areSizerCellsAssigned()){let c=this._getColumnsInOrder(),x=[...c].reverse().find(G=>!G.frozenToEnd&&!G._bodyContentHidden),f=this.__getColumnEnd(x),y=c.find(G=>G.frozenToEnd),Z=this.__getColumnStart(y);n=`translate(${M+(Z-f)+this.__lazyColumnsStart}px, 0)`}this._frozenToEndCells.forEach(c=>{this.$.items.contains(c)?c.style.transform=n:c.style.transform=s});let d=this.shadowRoot.querySelector("[part~='row']:focus");d&&this.__updateRowScrollPositionProperty(d);let p=this.$.header.querySelector("[part~='last-header-row']");p&&this.__updateRowScrollPositionProperty(p);let A=this.$.footer.querySelector("[part~='first-footer-row']");A&&this.__updateRowScrollPositionProperty(A)}__updateRowScrollPositionProperty(e){if(!(e instanceof HTMLTableRowElement))return;let C=`${this.__horizontalScrollPosition}px`;e.style.getPropertyValue("--_grid-horizontal-scroll-position")!==C&&e.style.setProperty("--_grid-horizontal-scroll-position",C)}_areSizerCellsAssigned(){return this._getColumnsInOrder().every(e=>e._sizerCell)}};var T4=H=>class extends H{static get properties(){return{selectedItems:{type:Object,notify:!0,value:()=>[],sync:!0},isItemSelectable:{type:Function},__selectedKeys:{type:Object,computed:"__computeSelectedKeys(itemIdPath, selectedItems)"}}}static get observers(){return["__selectedItemsChanged(itemIdPath, selectedItems, isItemSelectable)"]}_isSelected(e){return this.__selectedKeys.has(this.getItemId(e))}__isItemSelectable(e){return!this.isItemSelectable||!e?!0:this.isItemSelectable(e)}selectItem(e){this._isSelected(e)||(this.selectedItems=[...this.selectedItems,e])}deselectItem(e){this._isSelected(e)&&(this.selectedItems=this.selectedItems.filter(C=>!this._itemsEqual(C,e)))}updated(e){super.updated(e),e.has("isItemSelectable")&&this.dispatchEvent(new CustomEvent("is-item-selectable-changed"))}__selectedItemsChanged(){this._getRenderedRows().forEach(e=>{(e.hasAttribute("selected")!==this._isSelected(e._item)||e.hasAttribute("nonselectable")!==!this.__isItemSelectable(e._item))&&this.__updateRow(e)})}__computeSelectedKeys(e,C){let r=C||[],i=new Set;return r.forEach(V=>{i.add(this.getItemId(V))}),i}};var R4="prepend",P4=H=>class extends H{static get properties(){return{multiSort:{type:Boolean,value:!1},multiSortPriority:{type:String,value:()=>R4},multiSortOnShiftClick:{type:Boolean,value:!1},_sorters:{type:Array,value:()=>[]},_previousSorters:{type:Array,value:()=>[]}}}static setDefaultMultiSortPriority(e){R4=["append","prepend"].includes(e)?e:"prepend"}ready(){super.ready(),this.addEventListener("sorter-changed",this._onSorterChanged)}_onSorterChanged(e){let C=e.target;e.stopPropagation(),C._grid=this,this.__updateSorter(C,e.detail.shiftClick,e.detail.fromSorterClick),this.__applySorters()}__removeSorters(e){e.length!==0&&(this._sorters=this._sorters.filter(C=>!e.includes(C)),this.__applySorters())}__updateSortOrders(){this._sorters.forEach(C=>{C._order=null});let e=this._getActiveSorters();e.length>1&&e.forEach((C,r)=>{C._order=r})}__updateSorter(e,C,r){if(!e.direction&&!this._sorters.includes(e))return;e._order=null;let i=this._sorters.filter(V=>V!==e);this.multiSort&&(!this.multiSortOnShiftClick||!r)||this.multiSortOnShiftClick&&C?this.multiSortPriority==="append"?this._sorters=[...i,e]:this._sorters=[e,...i]:(e.direction||this.multiSortOnShiftClick)&&(this._sorters=e.direction?[e]:[],i.forEach(V=>{V._order=null,V.direction=null}))}__applySorters(){this.__updateSortOrders(),this.dataProvider&&this.isAttached&&JSON.stringify(this._previousSorters)!==JSON.stringify(this._mapSorters())&&this.__debounceClearCache(),this.__a11yUpdateSorters(),this._previousSorters=this._mapSorters()}_getActiveSorters(){return this._sorters.filter(e=>e.direction&&e.isConnected)}_mapSorters(){return this._getActiveSorters().map(e=>({path:e.path,direction:e.direction}))}};var B4=H=>class extends H{static get properties(){return{cellPartNameGenerator:{type:Function,sync:!0}}}static get observers(){return["__cellPartNameGeneratorChanged(cellPartNameGenerator)"]}__cellPartNameGeneratorChanged(){this.generateCellPartNames()}generateCellPartNames(){K(this.$.items,e=>{e.hidden||this._generateCellPartNames(e,this.__getRowModel(e))})}_generateCellPartNames(e,C){M1(e,r=>{if(r.__generatedParts&&r.__generatedParts.forEach(i=>{k(r,i,null)}),this.cellPartNameGenerator&&!e.hasAttribute("loading")){let i=this.cellPartNameGenerator(r._column,C);r.__generatedParts=i&&i.split(" ").filter(V=>V.length>0),r.__generatedParts&&r.__generatedParts.forEach(V=>{k(r,V,!0)})}})}};var F4=H=>class extends m4(h4(x4(S4(d4(E4(T4(P4(w4(y4(l4(Z4(u4(v4(_4(f4(B4(Q1(b4(H))))))))))))))))))){static get observers(){return["_columnTreeChanged(_columnTree)","_flatSizeChanged(_flatSize, __virtualizer, _hasData, _columnTree)"]}static get properties(){return{_safari:{type:Boolean,value:C2},_ios:{type:Boolean,value:S2},_firefox:{type:Boolean,value:j7},_android:{type:Boolean,value:Q3},_touchDevice:{type:Boolean,value:r2},allRowsVisible:{type:Boolean,value:!1,reflectToAttribute:!0},isAttached:{value:!1},__gridElement:{type:Boolean,value:!0},__hasEmptyStateContent:{type:Boolean,value:!1},__emptyState:{type:Boolean,computed:"__computeEmptyState(_flatSize, __hasEmptyStateContent)"}}}get _firstVisibleIndex(){let t=this.__getFirstVisibleItem();return t?t.index:void 0}get _lastVisibleIndex(){let t=this.__getLastVisibleItem();return t?t.index:void 0}connectedCallback(){super.connectedCallback(),this.isAttached=!0,this.__virtualizer.hostConnected()}disconnectedCallback(){super.disconnectedCallback(),this.isAttached=!1,this._hideTooltip(!0)}__getFirstVisibleItem(){return this._getRenderedRows().find(t=>this._isInViewport(t))}__getLastVisibleItem(){return this._getRenderedRows().reverse().find(t=>this._isInViewport(t))}_isInViewport(t){let e=this.$.table.getBoundingClientRect(),C=t.getBoundingClientRect(),r=this.$.header.getBoundingClientRect().height,i=this.$.footer.getBoundingClientRect().height;return C.bottom>e.top+r&&C.top<e.bottom-i}_getRenderedRows(){return Array.from(this.$.items.children).filter(t=>!t.hidden).sort((t,e)=>t.index-e.index)}_getRowContainingNode(t){let e=u3("vaadin-grid-cell-content",t);return e?e.assignedSlot.parentElement.parentElement:void 0}_isItemAssignedToRow(t,e){let C=this.__getRowModel(e);return this.getItemId(t)===this.getItemId(C.item)}ready(){super.ready(),s5(this,""),s5(this.$.scroller,""),this.__virtualizer=new Z5({createElements:t=>this.__createVirtualizerElements(t),updateElement:(t,e)=>{this.__updateVirtualizerElement(t,e)},scrollContainer:this.$.items,scrollTarget:this.$.table,reorderElements:!0,__disableHeightPlaceholder:!0}),this._tooltipController=new N(this),this.addController(this._tooltipController),this._tooltipController.setManual(!0),this.__emptyStateContentObserver=new C1(this.$.emptystateslot,({currentNodes:t})=>{this.$.emptystatecell._content=t[0],this.__hasEmptyStateContent=!!this.$.emptystatecell._content})}updated(t){super.updated(t),t.has("__hostVisible")&&!t.get("__hostVisible")&&(this._resetKeyboardNavigation(),requestAnimationFrame(()=>this.__scrollToPendingIndexes())),(t.has("__headerRect")||t.has("__footerRect")||t.has("__itemsRect"))&&setTimeout(()=>this.__updateMinHeight()),t.has("__tableRect")&&(setTimeout(()=>this.__updateColumnsBodyContentHidden()),this.__updateHorizontalScrollPosition())}__getBodyCellCoordinates(t){if(this.$.items.contains(t)&&t.localName==="td")return{item:t.parentElement._item,column:t._column}}__focusBodyCell({item:t,column:e}){let C=this._getRenderedRows().find(i=>i._item===t),r=C&&[...C.children].find(i=>i._column===e);r&&r.focus()}_focusFirstVisibleRow(){let t=this.__getFirstVisibleItem();this.__rowFocusMode=!0,t.focus()}_flatSizeChanged(t,e,C,r){if(e&&C&&r){let i=this.shadowRoot.activeElement,V=this.__getBodyCellCoordinates(i),L=e.size||0;e.size=t,e.update(L-1,L-1),t<L&&e.update(t-1,t-1),V&&i.parentElement.hidden&&this.__focusBodyCell(V),this._resetKeyboardNavigation()}}__createVirtualizerElements(t){let e=[];for(let C=0;C<t;C++){let r=document.createElement("tr");r.setAttribute("role","row"),r.setAttribute("tabindex","-1"),k(r,"row",!0),k(r,"body-row",!0),this._columnTree&&this.__initRow(r,this._columnTree[this._columnTree.length-1],"body",!1,!0),e.push(r)}return this._columnTree&&this._columnTree[this._columnTree.length-1].forEach(C=>{C.isConnected&&C._cells&&(C._cells=[...C._cells])}),e}_createCell(t,e){let r=`vaadin-grid-cell-content-${this._contentIndex=this._contentIndex+1||0}`,i=document.createElement("vaadin-grid-cell-content");i.setAttribute("slot",r);let V=document.createElement(t);V.id=r.replace("-content-","-"),V.setAttribute("role",t==="td"?"gridcell":"columnheader"),!Q3&&!S2&&(V.addEventListener("mouseenter",o=>{this.$.scroller.hasAttribute("scrolling")||this._showTooltip(o)}),V.addEventListener("mouseleave",()=>{this._hideTooltip()}),V.addEventListener("mousedown",()=>{this._hideTooltip(!0)}));let L=document.createElement("slot");if(L.setAttribute("name",r),e?._focusButtonMode){let o=document.createElement("div");o.setAttribute("role","button"),o.setAttribute("tabindex","-1"),V.appendChild(o),V._focusButton=o,V.focus=function(M){V._focusButton.focus(M)},o.appendChild(L)}else V.setAttribute("tabindex","-1"),V.appendChild(L);return V._content=i,i.addEventListener("mousedown",()=>{if(g2){let o=M=>{let s=i.contains(this.getRootNode().activeElement),n=M.composedPath().includes(i);!s&&n&&V.focus({preventScroll:!0}),document.removeEventListener("mouseup",o,!0)};document.addEventListener("mouseup",o,!0)}else setTimeout(()=>{i.contains(this.getRootNode().activeElement)||V.focus({preventScroll:!0})})}),V}__initRow(t,e,C="body",r=!1,i=!1){let V=document.createDocumentFragment();M1(t,L=>{L._vacant=!0}),t.innerHTML="",C==="body"&&(t.__cells=[],t.__detailsCell=null),e.filter(L=>!L.hidden).toSorted((L,o)=>L._order-o._order).forEach((L,o,M)=>{let s;if(C==="body"){L._cells||(L._cells=[]),s=L._cells.find(d=>d._vacant),s||(s=this._createCell("td",L),L._onCellKeyDown&&s.addEventListener("keydown",L._onCellKeyDown.bind(L)),L._cells.push(s)),k(s,"cell",!0),k(s,"body-cell",!0),s.__parentRow=t,t.__cells.push(s);let n=t===this.$.sizer;if((!L._bodyContentHidden||n)&&t.appendChild(s),n&&(L._sizerCell=s),o===M.length-1&&this.rowDetailsRenderer){this._detailsCells||(this._detailsCells=[]);let d=this._detailsCells.find(p=>p._vacant)||this._createCell("td");this._detailsCells.indexOf(d)===-1&&this._detailsCells.push(d),d._content.parentElement||V.appendChild(d._content),this._configureDetailsCell(d),d.__parentRow=t,t.appendChild(d),t.__detailsCell=d,this.__a11ySetRowDetailsCell(t,d),d._vacant=!1}i||(L._cells=[...L._cells])}else{let n=C==="header"?"th":"td";r||L.localName==="vaadin-grid-column-group"?(s=L[`_${C}Cell`],s||(s=this._createCell(n),L._onCellKeyDown&&s.addEventListener("keydown",L._onCellKeyDown.bind(L))),s._column=L,t.appendChild(s),L[`_${C}Cell`]=s):(L._emptyCells||(L._emptyCells=[]),s=L._emptyCells.find(d=>d._vacant)||this._createCell(n),s._column=L,t.appendChild(s),L._emptyCells.indexOf(s)===-1&&L._emptyCells.push(s)),k(s,"cell",!0),k(s,`${C}-cell`,!0)}s._content.parentElement||V.appendChild(s._content),s._vacant=!1,s._column=L}),C!=="body"&&this.__debounceUpdateHeaderFooterRowVisibility(t),this.appendChild(V),this._frozenCellsChanged(),this._updateFirstAndLastColumnForRow(t)}__debounceUpdateHeaderFooterRowVisibility(t){t.__debounceUpdateHeaderFooterRowVisibility=g.debounce(t.__debounceUpdateHeaderFooterRowVisibility,T,()=>this.__updateHeaderFooterRowVisibility(t))}__updateHeaderFooterRowVisibility(t){if(!t)return;let e=Array.from(t.children).filter(C=>{let r=C._column;if(r._emptyCells&&r._emptyCells.indexOf(C)>-1)return!1;if(t.parentElement===this.$.header){if(r.headerRenderer)return!0;if(r.header===null)return!1;if(r.path||r.header!==void 0)return!0}else if(r.footerRenderer)return!0;return!1});t.hidden!==!e.length&&(t.hidden=!e.length),t.parentElement===this.$.header&&(this.$.table.toggleAttribute("has-header",this.$.header.querySelector("tr:not([hidden])")),this.__updateHeaderFooterRowParts("header")),t.parentElement===this.$.footer&&(this.$.table.toggleAttribute("has-footer",this.$.footer.querySelector("tr:not([hidden])")),this.__updateHeaderFooterRowParts("footer")),this._resetKeyboardNavigation(),this.__a11yUpdateGridSize(this.size,this._columnTree,this.__emptyState)}__updateVirtualizerElement(t,e){this._preventScrollerRotatingCellFocus(t,e),this._columnTree&&(t.index=e,this.__ensureRowItem(t),this.__ensureRowHierarchy(t),this.__updateRow(t))}_columnTreeChanged(t){this._renderColumnTree(t),this.__updateColumnsBodyContentHidden()}__updateRowOrderParts(t){v1(t,{first:t.index===0,last:t.index===this._flatSize-1,odd:t.index%2!==0,even:t.index%2===0})}__updateRowStateParts(t,{item:e,expanded:C,selected:r,detailsOpened:i}){v1(t,{expanded:C,collapsed:this.__isRowExpandable(t),selected:r,nonselectable:this.__isItemSelectable(e)===!1,"details-opened":i})}__computeEmptyState(t,e){return t===0&&e}_renderColumnTree(t){for(K(this.$.items,e=>{this.__initRow(e,t[t.length-1],"body",!1,!0),this.__updateRow(e)});this.$.header.children.length<t.length;){let e=document.createElement("tr");e.setAttribute("role","row"),e.setAttribute("tabindex","-1"),k(e,"row",!0),k(e,"header-row",!0),this.$.header.appendChild(e);let C=document.createElement("tr");C.setAttribute("role","row"),C.setAttribute("tabindex","-1"),k(C,"row",!0),k(C,"footer-row",!0),this.$.footer.appendChild(C)}for(;this.$.header.children.length>t.length;)this.$.header.removeChild(this.$.header.firstElementChild),this.$.footer.removeChild(this.$.footer.firstElementChild);K(this.$.header,(e,C)=>{this.__initRow(e,t[C],"header",C===t.length-1)}),K(this.$.footer,(e,C)=>{this.__initRow(e,t[t.length-1-C],"footer",C===0)}),this.__initRow(this.$.sizer,t[t.length-1]),this.__updateHeaderFooterRowParts("header"),this.__updateHeaderFooterRowParts("footer"),this._resizeHandler(),this._frozenCellsChanged(),this._updateFirstAndLastColumn(),this._resetKeyboardNavigation(),this.__a11yUpdateHeaderRows(),this.__a11yUpdateFooterRows(),this.generateCellPartNames(),this.__updateHeaderAndFooter()}__updateHeaderFooterRowParts(t){let e=[...this.$[t].querySelectorAll("tr:not([hidden])")];[...this.$[t].children].forEach(C=>{k(C,`first-${t}-row`,C===e.at(0)),k(C,`last-${t}-row`,C===e.at(-1)),Y(C).forEach(r=>{k(r,`first-${t}-row-cell`,C===e.at(0)),k(r,`last-${t}-row-cell`,C===e.at(-1))})})}__updateRowLoading(t,e){let C=Y(t);y2(t,"loading",e),Z2(C,"loading-row-cell",e),e&&this._generateCellPartNames(t)}__updateRow(t){this.__a11yUpdateRowRowindex(t),this.__updateRowOrderParts(t);let e=this.__getRowItem(t);if(e)this.__updateRowLoading(t,!1);else{this.__updateRowLoading(t,!0);return}t._item=e;let C=this.__getRowModel(t);this._toggleDetailsCell(t,C.detailsOpened),this.__a11yUpdateRowLevel(t,C.level),this.__a11yUpdateRowSelected(t,C.selected),this.__updateRowStateParts(t,C),this._generateCellPartNames(t,C),this._filterDragAndDrop(t,C),this.__updateDragSourceParts(t,C),K(t,r=>{if(!(r._column&&!r._column.isConnected)&&r._renderer){let i=r._column||this;r._renderer.call(i,r._content,i,C)}}),this._updateDetailsCellHeight(t),this.__a11yUpdateRowExpanded(t,C.expanded)}_resizeHandler(){this._updateDetailsCellHeights(),this.__updateHorizontalScrollPosition()}__getRowModel(t){return{index:t.index,item:t._item,level:this.__getRowLevel(t),expanded:this._isExpanded(t._item),selected:this._isSelected(t._item),hasChildren:this._hasChildren(t._item),detailsOpened:!!this.rowDetailsRenderer&&this._isDetailsOpened(t._item)}}_showTooltip(t){if(this._tooltipController.node?.isConnected){let C=t.target;if(!this.__isCellFullyVisible(C))return;this._tooltipController.setTarget(C),this._tooltipController.setContext(this.getEventContext(t)),this._tooltipController.open({focus:t.type==="focusin",hover:t.type==="mouseenter"})}}__isCellFullyVisible(t){if(t.hasAttribute("frozen")||t.hasAttribute("frozen-to-end"))return!0;let{left:e,right:C}=this.getBoundingClientRect(),r=[...t.parentNode.children].find(L=>L.hasAttribute("last-frozen"));if(r){let L=r.getBoundingClientRect();e=this.__isRTL?e:L.right,C=this.__isRTL?L.left:C}let i=[...t.parentNode.children].find(L=>L.hasAttribute("first-frozen-to-end"));if(i){let L=i.getBoundingClientRect();e=this.__isRTL?L.right:e,C=this.__isRTL?C:L.left}let V=t.getBoundingClientRect();return V.left>=e&&V.right<=C}_hideTooltip(t){this._tooltipController.close(t)}requestContentUpdate(){this.__updateHeaderAndFooter(),this.__updateVisibleRows()}__updateHeaderAndFooter(){(this._columnTree||[]).forEach(t=>{t.forEach(e=>{e._renderHeaderAndFooter&&e._renderHeaderAndFooter()})})}__updateVisibleRows(t,e){this.__virtualizer?.update(t,e)}__updateMinHeight(){let e=this.$.header.clientHeight,C=this.$.footer.clientHeight,r=this.$.table.offsetHeight-this.$.table.clientHeight,i=e+36+C+r;this.__minHeightStyleSheet||(this.__minHeightStyleSheet=new CSSStyleSheet,this.shadowRoot.adoptedStyleSheets.push(this.__minHeightStyleSheet)),this.__minHeightStyleSheet.replaceSync(`:host { --_grid-min-height: ${i}px; }`)}};var a0=class extends F4(P(w(_(O(u))))){static get is(){return"vaadin-grid"}static get styles(){return a4}render(){return a`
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
          aria-label="${X(this.accessibleName)}"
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
    `}};S(a0);var I4=m`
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
`;var $4=H=>class extends H{static get properties(){return{value:{type:Number,observer:"_valueChanged"},min:{type:Number,value:0,observer:"_minChanged"},max:{type:Number,value:1,observer:"_maxChanged"},indeterminate:{type:Boolean,value:!1,reflectToAttribute:!0}}}static get observers(){return["_normalizedValueChanged(value, min, max)"]}ready(){super.ready(),this.setAttribute("role","progressbar")}_normalizedValueChanged(e,C,r){let i=this._normalizeValue(e,C,r);this.style.setProperty("--vaadin-progress-value",i)}_valueChanged(e){this.setAttribute("aria-valuenow",e)}_minChanged(e){this.setAttribute("aria-valuemin",e)}_maxChanged(e){this.setAttribute("aria-valuemax",e)}_normalizeValue(e,C,r){let i;return!e&&e!==0?i=0:C>=r?i=1:(i=(e-C)/(r-C),i=Math.min(Math.max(i,0),1)),i}};var n0=class extends $4(P(w(_(O(u))))){static get is(){return"vaadin-progress-bar"}static get styles(){return I4}render(){return a`
      <div part="bar">
        <div part="value"></div>
      </div>
    `}};S(n0);var J6=m`
  :host {
    --_arrow-size: var(--vaadin-popover-arrow-size, 8px);
    --_arrow-inset: var(--vaadin-popover-arrow-inset, calc(var(--_arrow-size) * 2));
    --_default-offset: 4px;
    --_rtl-multiplier: 1;
    --_border-width: var(--vaadin-popover-border-width, var(--vaadin-overlay-border-width, 1px));
  }

  [part='overlay']:focus-visible {
    outline: var(--vaadin-focus-ring-width) solid var(--vaadin-focus-ring-color);
  }

  :host([dir='rtl']) {
    --_rtl-multiplier: -1;
  }

  :host([modeless][with-backdrop]) [part='backdrop'] {
    pointer-events: none;
  }

  :host([position^='top'][top-aligned]) [part='overlay'],
  :host([position^='bottom'][top-aligned]) [part='overlay'] {
    margin-top: var(--vaadin-popover-offset-top, var(--_default-offset));
  }

  [part='overlay'] {
    position: relative;
    overflow: visible;
    max-height: 100%;
    border: var(--_border-width) solid
      var(--vaadin-popover-border-color, var(--vaadin-overlay-border-color, var(--vaadin-border-color-secondary)));
    color: var(--vaadin-popover-text-color, var(--vaadin-overlay-text-color, var(--vaadin-text-color)));
    background: var(--vaadin-popover-background, var(--vaadin-overlay-background, var(--vaadin-background-color)));
    box-shadow: var(--vaadin-popover-shadow, var(--vaadin-overlay-shadow, 0 8px 24px -4px rgba(0, 0, 0, 0.3)));
    border-radius: var(--vaadin-popover-border-radius, var(--vaadin-overlay-border-radius, var(--vaadin-radius-m)));
  }

  [part='content'] {
    overflow: auto;
    overscroll-behavior: contain;
    box-sizing: border-box;
    max-height: 100%;
    padding: var(--vaadin-popover-padding, var(--vaadin-padding-s));
  }

  :host([theme~='no-padding']) [part='content'] {
    padding: 0 !important;
  }

  /* Increase the area of the popover so the pointer can go from the target directly to it. */
  [part='overlay']::before {
    position: absolute;
    content: '';
    inset-block: calc(var(--vaadin-popover-offset-top, var(--_default-offset)) * -1)
      calc(var(--vaadin-popover-offset-bottom, var(--_default-offset)) * -1);
    inset-inline: calc(var(--vaadin-popover-offset-start, var(--_default-offset)) * -1)
      calc(var(--vaadin-popover-offset-end, var(--_default-offset)) * -1);
    z-index: -1;
    pointer-events: auto;
  }

  :host([position^='top'][bottom-aligned]) [part='overlay'],
  :host([position^='bottom'][bottom-aligned]) [part='overlay'] {
    margin-bottom: var(--vaadin-popover-offset-bottom, var(--_default-offset));
  }

  :host([position^='start'][start-aligned]) [part='overlay'],
  :host([position^='end'][start-aligned]) [part='overlay'] {
    margin-inline-start: var(--vaadin-popover-offset-start, var(--_default-offset));
  }

  :host([position^='start'][end-aligned]) [part='overlay'],
  :host([position^='end'][end-aligned]) [part='overlay'] {
    margin-inline-end: var(--vaadin-popover-offset-end, var(--_default-offset));
  }

  [part='arrow'] {
    display: none;
  }

  :host([theme~='arrow']) {
    --_default-offset: var(--_arrow-size);
  }

  :host([theme~='arrow']) [part='arrow'] {
    display: block;
    position: absolute;
    background: inherit;
    border: inherit;
    border-start-start-radius: var(--vaadin-popover-arrow-border-radius, 0);
    outline: inherit;
    box-shadow: inherit;
    width: var(--_arrow-size);
    height: var(--_arrow-size);
    rotate: 45deg;
    --o: 20px; /* clip-path outset, how far outward it extends to reveal the outline and box shadow */
    --b: var(--_border-width);
    /* We need this elaborate clip-path to allow the arrow bg and border to cover
      the overlay border but prevent the outline and box-shadow from covering it */
    clip-path: polygon(
      calc(var(--o) * -1) calc(var(--o) * -1),
      calc(100% + var(--o) - var(--b)) calc(var(--o) * -1),
      calc(100% - var(--b) * 1.4) 0,
      100% 0,
      calc(100% - var(--b)) var(--b),
      calc(100% - var(--b)) calc(var(--b) + var(--ff, 0px)),
      calc(var(--b) + var(--ff, 0px)) calc(100% - var(--b)),
      calc(var(--b)) calc(100% - var(--b)),
      0 100%,
      0 calc(100% - var(--b) * 1.4),
      calc(var(--o) * -1) calc(100% + var(--o) - var(--b))
    );
  }

  /* Firefox renders a blurry edge for a diagonal clip-path + rotation,
    so we need to extend the clip-path slightly further on the diagonal */
  @supports (-moz-appearance: none) {
    :host([theme~='arrow']) [part='arrow'] {
      --ff: 1px;
    }
  }

  /* bottom / top */
  :host([theme~='arrow']:is([position^='bottom'], [position^='top'])[start-aligned]) [part='arrow'] {
    inset-inline-start: var(--_arrow-inset);
  }

  :host([theme~='arrow']:is([position^='bottom'], [position^='top'])[end-aligned]) [part='arrow'] {
    inset-inline-end: var(--_arrow-inset);
  }

  :host([theme~='arrow']:is([position^='bottom'], [position^='top'])[arrow-centered]) [part='arrow'] {
    inset-inline-start: 50%;
  }

  /* bottom */
  :host([theme~='arrow']:is([position^='bottom'], [position^='top'])[top-aligned]) [part='arrow'] {
    top: 0;
    translate: calc(-50% * var(--_rtl-multiplier)) -50%;
  }

  :host([theme~='arrow']:is([position^='bottom'], [position^='top'])[end-aligned][top-aligned]) [part='arrow'] {
    translate: calc(50% * var(--_rtl-multiplier)) -50%;
  }

  /* top */
  :host([theme~='arrow']:is([position^='bottom'], [position^='top'])[bottom-aligned]) [part='arrow'] {
    bottom: 0;
    rotate: 225deg;
    translate: calc(-50% * var(--_rtl-multiplier)) 50%;
  }

  :host([theme~='arrow']:is([position^='bottom'], [position^='top'])[end-aligned][bottom-aligned]) [part='arrow'] {
    translate: calc(50% * var(--_rtl-multiplier)) 50%;
  }

  /* start / end */
  :host([theme~='arrow']:is([position^='start'], [position^='end'])[top-aligned]) [part='arrow'] {
    rotate: -45deg;
    top: var(--_arrow-inset);
  }

  :host([theme~='arrow']:is([position^='start'], [position^='end'])[bottom-aligned]) [part='arrow'] {
    rotate: -45deg;
    bottom: var(--_arrow-inset);
  }

  :host([theme~='arrow']:is([position='start'], [position='end'])[top-aligned]) [part='arrow'] {
    top: 50%;
  }

  :host([dir='rtl'][theme~='arrow']:is([position^='start'], [position^='end'])) [part='arrow'] {
    scale: -1;
  }

  /* end */
  :host([theme~='arrow']:is([position^='start'], [position^='end'])[start-aligned]) [part='arrow'] {
    inset-inline-start: 0;
    translate: calc(-50% * var(--_rtl-multiplier)) -50%;
  }

  :host([theme~='arrow']:is([position^='start'], [position^='end'])[start-aligned][bottom-aligned]) [part='arrow'] {
    translate: calc(-50% * var(--_rtl-multiplier)) 50%;
  }

  /* start */
  :host([theme~='arrow']:is([position^='start'], [position^='end'])[end-aligned]) [part='arrow'] {
    rotate: 135deg;
    inset-inline-end: 0;
    translate: calc(50% * var(--_rtl-multiplier)) -50%;
  }

  :host([theme~='arrow']:is([position^='start'], [position^='end'])[end-aligned][bottom-aligned]) [part='arrow'] {
    translate: calc(50% * var(--_rtl-multiplier)) 50%;
  }

  @media (forced-colors: active) {
    :host {
      --_border-width: 3px;
    }
  }
`,D4=[B1,J6];var s0={start:"top",end:"bottom"},M0={start:"left",end:"right"},N4=new ResizeObserver(H=>{setTimeout(()=>{H.forEach(t=>{t.target.__overlay&&t.target.__overlay._updatePosition()})})}),R5=H=>class extends H{static get properties(){return{positionTarget:{type:Object,value:null,sync:!0},horizontalAlign:{type:String,value:"start",sync:!0},verticalAlign:{type:String,value:"top",sync:!0},noHorizontalOverlap:{type:Boolean,value:!1,sync:!0},noVerticalOverlap:{type:Boolean,value:!1,sync:!0},requiredVerticalSpace:{type:Number,value:0,sync:!0}}}constructor(){super(),this._hasOverlayPositionMixin=!0,this.__onScroll=this.__onScroll.bind(this),this._updatePosition=this._updatePosition.bind(this)}connectedCallback(){super.connectedCallback(),this.opened&&this.__addUpdatePositionEventListeners()}disconnectedCallback(){super.disconnectedCallback(),this.__removeUpdatePositionEventListeners()}updated(e){if(super.updated(e),e.has("positionTarget")){let r=e.get("positionTarget");this.__oldContentWidth=void 0,this.__oldContentHeight=void 0,(!this.positionTarget&&r||this.positionTarget&&!r&&this.__margins)&&this.__resetPosition()}(e.has("opened")||e.has("positionTarget"))&&this.__updatePositionSettings(this.opened,this.positionTarget),["horizontalAlign","verticalAlign","noHorizontalOverlap","noVerticalOverlap","requiredVerticalSpace"].some(r=>e.has(r))&&this._updatePosition()}__addUpdatePositionEventListeners(){window.visualViewport.addEventListener("resize",this._updatePosition),window.visualViewport.addEventListener("scroll",this.__onScroll,!0),this.__positionTargetAncestorRootNodes=n7(this.positionTarget),this.__positionTargetAncestorRootNodes.forEach(e=>{e.addEventListener("scroll",this.__onScroll,!0)}),this.positionTarget&&(this.__observePositionTargetMove=J7(this.positionTarget,()=>{this._updatePosition()}))}__removeUpdatePositionEventListeners(){window.visualViewport.removeEventListener("resize",this._updatePosition),window.visualViewport.removeEventListener("scroll",this.__onScroll,!0),this.__positionTargetAncestorRootNodes&&(this.__positionTargetAncestorRootNodes.forEach(e=>{e.removeEventListener("scroll",this.__onScroll,!0)}),this.__positionTargetAncestorRootNodes=null),this.__observePositionTargetMove&&(this.__observePositionTargetMove(),this.__observePositionTargetMove=null)}__updatePositionSettings(e,C){if(this.__removeUpdatePositionEventListeners(),C&&(C.__overlay=null,N4.unobserve(C),e&&(this.__addUpdatePositionEventListeners(),C.__overlay=this,N4.observe(C))),e){let r=getComputedStyle(this);this.__margins||(this.__margins={},["top","bottom","left","right"].forEach(i=>{this.__margins[i]=parseInt(r[i],10)})),this._updatePosition(),requestAnimationFrame(()=>this._updatePosition())}}__onScroll(e){e.target instanceof Node&&this._deepContains(e.target)||this._updatePosition()}__resetPosition(){this.__margins=null,Object.assign(this.style,{justifyContent:"",alignItems:"",top:"",bottom:"",left:"",right:""}),z(this,"bottom-aligned",!1),z(this,"top-aligned",!1),z(this,"end-aligned",!1),z(this,"start-aligned",!1)}_updatePosition(){if(!this.positionTarget||!this.opened||!this.__margins)return;let e=this.positionTarget.getBoundingClientRect();if(e.width===0&&e.height===0&&this.opened){this.opened=!1;return}let C=this.__shouldAlignStartVertically(e);this.style.justifyContent=C?"flex-start":"flex-end";let r=this.__isRTL,i=this.__shouldAlignStartHorizontally(e,r),V=!r&&i||r&&!i;this.style.alignItems=V?"flex-start":"flex-end";let L=this.getBoundingClientRect(),o=this.__calculatePositionInOneDimension(e,L,this.noVerticalOverlap,s0,this,C),M=this.__calculatePositionInOneDimension(e,L,this.noHorizontalOverlap,M0,this,i);Object.assign(this.style,o,M),z(this,"bottom-aligned",!C),z(this,"top-aligned",C),z(this,"end-aligned",!V),z(this,"start-aligned",V)}__shouldAlignStartHorizontally(e,C){let r=Math.max(this.__oldContentWidth||0,this.$.overlay.offsetWidth);this.__oldContentWidth=this.$.overlay.offsetWidth;let i=Math.min(window.innerWidth,document.documentElement.clientWidth),V=!C&&this.horizontalAlign==="start"||C&&this.horizontalAlign==="end";return this.__shouldAlignStart(e,r,i,this.__margins,V,this.noHorizontalOverlap,M0)}__shouldAlignStartVertically(e){let C=this.requiredVerticalSpace||Math.max(this.__oldContentHeight||0,this.$.overlay.offsetHeight);this.__oldContentHeight=this.$.overlay.offsetHeight;let r=Math.min(window.innerHeight,document.documentElement.clientHeight),i=this.verticalAlign==="top";return this.__shouldAlignStart(e,C,r,this.__margins,i,this.noVerticalOverlap,s0)}__shouldAlignStart(e,C,r,i,V,L,o){let M=r-e[L?o.end:o.start]-i[o.end],s=e[L?o.start:o.end]-i[o.start],n=V?M:s,p=n>(V?s:M)||n>C;return V===p}__adjustBottomProperty(e,C,r){let i;if(e===C.end){if(C.end===s0.end){let V=Math.min(window.innerHeight,document.documentElement.clientHeight);if(r>V&&this.__oldViewportHeight){let L=this.__oldViewportHeight-V;i=r-L}this.__oldViewportHeight=V}if(C.end===M0.end){let V=Math.min(window.innerWidth,document.documentElement.clientWidth);if(r>V&&this.__oldViewportWidth){let L=this.__oldViewportWidth-V;i=r-L}this.__oldViewportWidth=V}}return i}__calculatePositionInOneDimension(e,C,r,i,V,L){let o=L?i.start:i.end,M=L?i.end:i.start,s=parseFloat(V.style[o]||getComputedStyle(V)[o]),n=this.__adjustBottomProperty(o,i,s),d=C[L?i.start:i.end]-e[r===L?i.end:i.start],p=n?`${n}px`:`${s+d*(L?-1:1)}px`;return{[o]:p,[M]:""}}};var z4=H=>class extends R5(i2(H)){static get properties(){return{position:{type:String,reflectToAttribute:!0}}}_updatePosition(){if(super._updatePosition(),!this.positionTarget||!this.opened)return;this.removeAttribute("arrow-centered");let e=this.positionTarget.getBoundingClientRect(),C=this.$.overlay.getBoundingClientRect(),r=Math.min(window.innerWidth,document.documentElement.clientWidth),i=!1;if(C.left<0?(this.style.left="0px",this.style.right="",i=!0):C.right>r&&(this.style.right="0px",this.style.left="",i=!0),!i&&(this.position==="bottom"||this.position==="top")){let V=e.width/2-C.width/2;if(this.style.left){let L=C.left+V;L>0&&(this.style.left=`${L}px`,this.setAttribute("arrow-centered",""))}if(this.style.right){let L=parseFloat(this.style.right)+V;L>0&&(this.style.right=`${L}px`,this.setAttribute("arrow-centered",""))}}if(this.position==="start"||this.position==="end"){let V=e.height/2-C.height/2;this.style.top=`${C.top+V}px`}}};var l0=class extends z4(F(w(_(O(u))))){static get is(){return"vaadin-popover-overlay"}static get styles(){return D4}static get lumoInjector(){return{...super.lumoInjector,includeBaseStyles:!0}}render(){return a`
      <div id="backdrop" part="backdrop" hidden ?hidden="${!this.withBackdrop}"></div>
      <div part="overlay" id="overlay">
        <div part="arrow"></div>
        <div part="content" id="content"><slot></slot></div>
      </div>
    `}updated(t){super.updated(t),t.has("restoreFocusNode")&&this.opened&&(this.restoreFocusNode&&J(this.restoreFocusNode.focusElement||this.restoreFocusNode)?this.__focusRestorationController.saveFocus():this.restoreFocusNode||(this.__focusRestorationController.focusNode=null))}get _contentRoot(){return this.owner}get _rendererRoot(){return this.owner}get _focusTrapRoot(){return this.owner}_shouldAddGlobalListeners(){return!0}_shouldCloseOnOutsideClick(t){return t.composedPath().includes(this.positionTarget)?!1:super._shouldCloseOnOutsideClick(t)}};S(l0);var P5=class{constructor(t){this.host=t,this.__onKeyDown=this.__onKeyDown.bind(this)}activate(){document.addEventListener("keydown",this.__onKeyDown,!0)}deactivate(){document.removeEventListener("keydown",this.__onKeyDown,!0)}__handleTab(t){let e=this.host,C=this.__getTargetFocusable();if(C&&J(C)){t.preventDefault(),e.noTabFocus?this.__moveLogicalNext(t,C):e.focus();return}let r=this.__getLastPopoverFocusable();if(J(r)){this.__moveLogicalNext(t,e.noTabFocus?C:e);return}let i=c1(),V=this.__getScopeFocusables(),L=V.indexOf(i);L>=0&&V[L+1]===e&&this.__moveLogicalNext(t,i,V)}__handleShiftTab(t){let e=this.host,C=this.__getTargetFocusable();if(C&&J(C)&&e.__shouldRestoreFocus&&(e.__shouldRestoreFocus=!1),J(e)){t.preventDefault(),C.focus();return}let r=c1();if(e.contains(r))return;let i=this.__getScopeFocusables(),V=this.__buildLogicalList(i),L=V.indexOf(r),o=L>0?V[L-1]:null;if(o===e){t.preventDefault(),this.__getLastPopoverFocusable().focus();return}let M=i.indexOf(r);if(M>0&&i[M-1]===e){o?(t.preventDefault(),o.focus()):_2(e)?this.__wrapToLogicalLast(t,V):e.noTabFocus&&t.preventDefault();return}!o&&_2(e)&&this.__wrapToLogicalLast(t,V)}__onKeyDown(t){this.host.modal||t.key==="Tab"&&(t.shiftKey?this.__handleShiftTab(t):this.__handleTab(t))}__getTargetFocusable(){let t=this.host.target;return t?t.focusElement||t:null}__getLastPopoverFocusable(){return f2(this.host._overlayElement.$.content).pop()||this.host}__getScopeFocusables(){let t=this.host,e=_2(t)||document.body;return f2(e).filter(C=>C===t||!t.contains(C))}__buildLogicalList(t=this.__getScopeFocusables()){let e=this.host,C=this.__getTargetFocusable(),r=t.filter(i=>i!==e);if(!e.noTabFocus&&C&&C!==e){let i=r.indexOf(C);i>=0&&r.splice(i+1,0,e)}return r}__moveLogicalNext(t,e,C){let r=this.host,i=this.__buildLogicalList(C),V=i.indexOf(e),L;if(V>=0){let o=V+1;i[o]===r&&(o+=1),L=i[o],!L&&_2(r)&&(L=i[0])}L?(t.preventDefault(),L.focus()):r.noTabFocus&&t.preventDefault()}__wrapToLogicalLast(t,e){let C=e.at(-1);if(!C)return;let r=C===this.host?this.__getLastPopoverFocusable():C;t.preventDefault(),r.focus()}};var W4=H=>class extends H{static get properties(){return{position:{type:String},_position:{type:String,value:"bottom"},__effectivePosition:{type:String,computed:"__computePosition(position, _position)"}}}__computeHorizontalAlign(e){return["top-end","bottom-end","start-top","start","start-bottom"].includes(e)?"end":"start"}__computeNoHorizontalOverlap(e){return["start-top","start","start-bottom","end-top","end","end-bottom"].includes(e)}__computeNoVerticalOverlap(e){return["top-start","top-end","top","bottom-start","bottom","bottom-end"].includes(e)}__computeVerticalAlign(e){return["top-start","top-end","top","start-bottom","end-bottom"].includes(e)?"bottom":"top"}__computePosition(e,C){return e||C}};var U4=H=>class extends H{static get properties(){return{for:{type:String,observer:"__forChanged"},target:{type:Object,sync:!0},__isConnected:{type:Boolean,sync:!0}}}static get observers(){return["__targetOrConnectedChanged(target, __isConnected)"]}connectedCallback(){super.connectedCallback(),this.__isConnected=!0}disconnectedCallback(){super.disconnectedCallback(),this.__isConnected=!1}__forChanged(e){e&&(this.__setTargetByIdDebouncer=g.debounce(this.__setTargetByIdDebouncer,T,()=>this.__setTargetById(e)))}__setTargetById(e){if(!this.isConnected)return;let C=this.getRootNode().getElementById(e);C?this.target=C:console.warn(`No element with id="${e}" set via "for" property found on the page.`)}__targetOrConnectedChanged(e,C){this.__previousTarget&&(this.__previousTarget!==e||!C)&&this._removeTargetListeners(this.__previousTarget),e&&C&&this._addTargetListeners(e),this.__previousTarget=e}_addTargetListeners(e){}_removeTargetListeners(e){}};var o2=500,G4=o2,q4=o2,j4=o2,d0=class{constructor(t){this.host=t}get isClosing(){return this.__closeTimeout!=null}get __focusDelay(){let t=this.host;return t.focusDelay!=null&&t.focusDelay>=0?t.focusDelay:G4}get __hoverDelay(){let t=this.host;return t.hoverDelay!=null&&t.hoverDelay>=0?t.hoverDelay:q4}get __hideDelay(){let t=this.host;return t.hideDelay!=null&&t.hideDelay>=0?t.hideDelay:j4}open(t={immediate:!1}){if(this.isClosing){this.__abortClose();return}let{immediate:e,trigger:C}=t,r=C==="hover"&&this.__hoverDelay>0,i=C==="focus"&&this.__focusDelay>0;!e&&(r||i)?this.__scheduleOpen(C):this.__showPopover()}close(t){this.__openTimeout!=null?this.__abortOpen():t||this.__hideDelay===0?(this.__abortClose(),this.__setOpened(!1)):this.__scheduleClose()}__setOpened(t){this.host.opened=t}__showPopover(){this.__abortClose(),this.__setOpened(!0)}__abortClose(){this.__closeTimeout&&(clearTimeout(this.__closeTimeout),this.__closeTimeout=null)}__abortOpen(){this.__openTimeout&&(clearTimeout(this.__openTimeout),this.__openTimeout=null)}__scheduleClose(){this.__closeTimeout=setTimeout(()=>{this.__closeTimeout=null,this.__setOpened(!1)},this.__hideDelay)}__scheduleOpen(t){this.__abortOpen();let e=t==="focus"?this.__focusDelay:this.__hoverDelay;this.__openTimeout=setTimeout(()=>{this.__openTimeout=null,this.__showPopover()},e)}},B5=H=>g5(H,e=>e.localName!=="vaadin-tooltip-overlay"),F5=H=>J3(H).every(t=>X3(H,t)),p0=class extends W4(U4($1(P(_(u))))){static get is(){return"vaadin-popover"}static get styles(){return m`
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
    `}static get properties(){return{accessibleName:{type:String},accessibleNameRef:{type:String},autofocus:{type:Boolean},height:{type:String},width:{type:String},focusDelay:{type:Number},hideDelay:{type:Number},hoverDelay:{type:Number},opened:{type:Boolean,value:!1,notify:!0,reflectToAttribute:!0,observer:"__openedChanged"},role:{type:String,reflectToAttribute:!0},overlayRole:{type:String},renderer:{type:Object},modal:{type:Boolean,value:!1},noCloseOnOutsideClick:{type:Boolean,value:!1},noCloseOnEsc:{type:Boolean,value:!1},noTabFocus:{type:Boolean,value:!1},trigger:{type:Array,value:()=>["click"]},withBackdrop:{type:Boolean,value:!1},__shouldRestoreFocus:{type:Boolean,value:!1,sync:!0}}}static get observers(){return["__updateAriaAttributes(opened, role, target)"]}static setDefaultFocusDelay(t){G4=t!=null&&t>=0?t:o2}static setDefaultHideDelay(t){j4=t!=null&&t>=0?t:o2}static setDefaultHoverDelay(t){q4=t!=null&&t>=0?t:o2}constructor(){super(),this.__generatedId=`vaadin-popover-${U1()}`,this.__onTargetClick=this.__onTargetClick.bind(this),this.__onTargetFocusIn=this.__onTargetFocusIn.bind(this),this.__onTargetFocusOut=this.__onTargetFocusOut.bind(this),this.__onTargetMouseEnter=this.__onTargetMouseEnter.bind(this),this.__onTargetMouseLeave=this.__onTargetMouseLeave.bind(this),this._openedStateController=new d0(this),this._focusController=new P5(this)}render(){let t=this.__effectivePosition;return a`
      <vaadin-popover-overlay
        id="overlay"
        .renderer="${this.renderer}"
        .owner="${this}"
        theme="${X(this._theme)}"
        .positionTarget="${this.target}"
        .position="${t}"
        .opened="${this.opened}"
        .modeless="${!this.modal}"
        .focusTrap="${this.modal}"
        .withBackdrop="${this.withBackdrop}"
        ?no-horizontal-overlap="${this.__computeNoHorizontalOverlap(t)}"
        ?no-vertical-overlap="${this.__computeNoVerticalOverlap(t)}"
        .horizontalAlign="${this.__computeHorizontalAlign(t)}"
        .verticalAlign="${this.__computeVerticalAlign(t)}"
        @mousedown="${this.__onOverlayMouseDown}"
        @mouseenter="${this.__onOverlayMouseEnter}"
        @mouseleave="${this.__onOverlayMouseLeave}"
        @focusin="${this.__onOverlayFocusIn}"
        @focusout="${this.__onOverlayFocusOut}"
        @opened-changed="${this.__onOpenedChanged}"
        .restoreFocusOnClose="${this.__shouldRestoreFocus}"
        .restoreFocusNode="${this.target}"
        exportparts="backdrop, overlay, content, arrow"
        @vaadin-overlay-escape-press="${this.__onEscapePress}"
        @vaadin-overlay-outside-click="${this.__onOutsideClick}"
        @vaadin-overlay-open="${this.__onOverlayOpened}"
        @vaadin-overlay-closed="${this.__onOverlayClosed}"
      >
        <slot></slot>
      </vaadin-popover-overlay>
    `}requestContentUpdate(){!this.renderer||!this._overlayElement||this._overlayElement.requestContentUpdate()}ready(){super.ready(),this._overlayElement=this.$.overlay,this.setAttribute("tabindex","0"),this.addEventListener("focusin",t=>{this.__onFocusIn(t)}),this.addEventListener("focusout",t=>{this.__onFocusOut(t)}),this.hasAttribute("role")||(this.role="dialog")}willUpdate(t){super.willUpdate(t),t.has("overlayRole")&&(this.role=this.overlayRole)}updated(t){if(super.updated(t),t.has("width")||t.has("height")){let{width:e,height:C}=this;requestAnimationFrame(()=>this.$.overlay.setBounds({width:e,height:C},!1))}t.has("accessibleName")&&(this.accessibleName?this.setAttribute("aria-label",this.accessibleName):this.removeAttribute("aria-label")),t.has("accessibleNameRef")&&(this.accessibleNameRef?this.setAttribute("aria-labelledby",this.accessibleNameRef):this.removeAttribute("aria-labelledby")),t.has("modal")&&(this.modal?this.setAttribute("aria-modal","true"):this.removeAttribute("aria-modal"))}connectedCallback(){super.connectedCallback(),this.id||(this.id=this.__generatedId)}disconnectedCallback(){super.disconnectedCallback(),queueMicrotask(()=>{this.isConnected||this._openedStateController.close(!0)})}_addTargetListeners(t){t.addEventListener("click",this.__onTargetClick),t.addEventListener("mouseenter",this.__onTargetMouseEnter),t.addEventListener("mouseleave",this.__onTargetMouseLeave),t.addEventListener("focusin",this.__onTargetFocusIn),t.addEventListener("focusout",this.__onTargetFocusOut)}_removeTargetListeners(t){t.removeEventListener("click",this.__onTargetClick),t.removeEventListener("mouseenter",this.__onTargetMouseEnter),t.removeEventListener("mouseleave",this.__onTargetMouseLeave),t.removeEventListener("focusin",this.__onTargetFocusIn),t.removeEventListener("focusout",this.__onTargetFocusOut)}__openedChanged(t,e){t?this._focusController.activate():e&&this._focusController.deactivate()}__updateAriaAttributes(t,e,C){if(this.__oldTarget){let r=this.__oldTarget.ariaTarget||this.__oldTarget;r.removeAttribute("aria-haspopup"),r.removeAttribute("aria-expanded"),r.removeAttribute("aria-controls")}if(C){let r=C.ariaTarget||C,i=e==="dialog"||e==="alertdialog";r.setAttribute("aria-haspopup",i?"dialog":"true"),r.setAttribute("aria-expanded",t?"true":"false"),r.setAttribute("aria-controls",this.id),this.__oldTarget=C}}__onTargetClick(){this.__hasTrigger("click")&&(this.opened||(this.__shouldRestoreFocus=!0),this.opened?this._openedStateController.close(!0):this._openedStateController.open({immediate:!0}))}__onTargetFocusIn(){if(this.__focusInside=!0,this.__hasTrigger("focus")){if(this.__hasTrigger("click")&&!Q())return;this.__shouldRestoreFocus||(this.__shouldRestoreFocus=!0,this._openedStateController.open({trigger:"focus"}))}}__onTargetFocusOut(t){this._overlayElement.opened&&!B5(this._overlayElement)&&F5(this._overlayElement)||this.__hasTrigger("focus")&&this.__mouseDownInside||this.contains(t.relatedTarget)||this.__handleFocusout()}__onTargetMouseEnter(){this.__hoverInside=!0,this.__hasTrigger("hover")&&!this.opened&&(this.modal&&(this.target.style.pointerEvents="auto"),this._openedStateController.open({trigger:"hover"}))}__onTargetMouseLeave(t){this.contains(t.relatedTarget)||this._overlayElement.opened&&!B5(this._overlayElement)&&F5(this._overlayElement)||this.__handleMouseLeave()}__onFocusIn(){this.__focusInside=!0,(this.__hasTrigger("focus")||this.__hasTrigger("click"))&&(this.__shouldRestoreFocus=!0)}__onFocusOut(t){!B5(this._overlayElement)&&F5(this._overlayElement)||this.__hasTrigger("focus")&&this.__mouseDownInside||t.relatedTarget===this.target||this.contains(t.relatedTarget)||this.__handleFocusout()}__onOverlayMouseDown(){this.__hasTrigger("focus")&&(this.__mouseDownInside=!0,document.addEventListener("mouseup",()=>{this.__mouseDownInside=!1},{once:!0}))}__onOverlayMouseEnter(){this.__hoverInside=!0,this.__hasTrigger("hover")&&this._openedStateController.isClosing&&this._openedStateController.open({immediate:!0})}__onOverlayMouseLeave(t){t.relatedTarget!==this.target&&(!B5(this._overlayElement)&&F5(this._overlayElement)||this.__handleMouseLeave())}__handleFocusout(){this.__focusInside=!1,!(this.__hasTrigger("hover")&&this.__hoverInside)&&this.__hasTrigger("focus")&&(Q()&&(this.__shouldRestoreFocus=!1),this._openedStateController.close(!0))}__handleMouseLeave(){this.__hoverInside=!1,!(this.__hasTrigger("focus")&&this.__focusInside)&&this.__hasTrigger("hover")&&this._openedStateController.close()}__onOpenedChanged(t){this.opened=t.detail.value}__onOverlayOpened(){this.autofocus&&!this.modal&&this.focus()}__onOverlayClosed(){this.__shouldRestoreFocus&&setTimeout(()=>{this.__shouldRestoreFocus=!1}),this.modal&&this.target&&this.target.style.pointerEvents&&(this.target.style.pointerEvents=""),this.dispatchEvent(new CustomEvent("closed"))}__onEscapePress(t){this.noCloseOnEsc&&t.preventDefault()}__onOutsideClick(t){this.noCloseOnOutsideClick&&t.preventDefault()}__hasTrigger(t){return Array.isArray(this.trigger)&&this.trigger.includes(t)}};S(p0);var K4=m`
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
`;var c0=class extends w(F(_(O(u)))){static get is(){return"vaadin-input-container"}static get styles(){return K4}static get properties(){return{disabled:{type:Boolean,reflectToAttribute:!0},readonly:{type:Boolean,reflectToAttribute:!0},invalid:{type:Boolean,reflectToAttribute:!0}}}render(){return a`
      <slot name="prefix"></slot>
      <slot></slot>
      <slot name="suffix"></slot>
    `}ready(){super.ready(),this.addEventListener("pointerdown",t=>{t.target===this&&t.preventDefault()}),this.addEventListener("click",t=>{t.target===this&&this.shadowRoot.querySelector("slot:not([name])").assignedNodes({flatten:!0}).forEach(e=>e.focus&&e.focus())})}};S(c0);var Q4=m`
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
`;var J4=H=>class extends j1(K1(H)){static get properties(){return{_hasVaadinItemMixin:{value:!0},selected:{type:Boolean,value:!1,reflectToAttribute:!0,observer:"_selectedChanged",sync:!0},_value:String}}get _activeKeys(){return["Enter"," "]}get value(){return this._value??this.textContent.trim()}set value(e){this._value=e}ready(){super.ready();let e=this.getAttribute("value");e!==null&&(this.value=e),this.__shouldAllowFocusWhenDisabled()&&this.style.setProperty("--_vaadin-item-disabled-pointer-events","auto")}focus(e){this.disabled&&!this.__shouldAllowFocusWhenDisabled()||super.focus(e)}_shouldSetActive(e){return!this.disabled&&!(e.type==="keydown"&&e.defaultPrevented)}_selectedChanged(e){this.setAttribute("aria-selected",e)}_disabledChanged(e){super._disabledChanged(e),e&&(this.selected=!1,this.__shouldAllowFocusWhenDisabled()||this.blur())}_onKeyDown(e){super._onKeyDown(e),this._activeKeys.includes(e.key)&&!e.defaultPrevented&&(e.preventDefault(),this.click())}__shouldAllowFocusWhenDisabled(){return!1}};var A0=class extends J4(w(F(_(O(u))))){static get is(){return"vaadin-select-item"}static get styles(){return Q4}static get properties(){return{role:{type:String,value:"option",reflectToAttribute:!0}}}render(){return a`
      <span part="checkmark" aria-hidden="true"></span>
      <div part="content">
        <slot></slot>
      </div>
    `}};S(A0);var X4=H=>class extends i1(H){get focused(){return(this._getItems()||[]).find(J)}get _vertical(){return!0}get _tabNavigation(){return!1}focus(e){let C=this._getFocusableIndex();C>=0&&this._focus(C,e)}_getFocusableIndex(){let e=this._getItems();return Array.isArray(e)?this._getAvailableIndex(e,0,null,C=>!s1(C)):-1}_getItems(){return Array.from(this.children)}_onKeyDown(e){if(super._onKeyDown(e),e.metaKey||e.ctrlKey)return;let{key:C,shiftKey:r}=e,i=this._getItems()||[],V=i.indexOf(this.focused),L,o,s=!this._vertical&&this.getAttribute("dir")==="rtl"?-1:1;this.__isPrevKeyPressed(C,r)?(o=-s,L=V-s):this.__isNextKeyPressed(C,r)?(o=s,L=V+s):C==="Home"?(o=1,L=0):C==="End"&&(o=-1,L=i.length-1),L=this._getAvailableIndex(i,L,o,n=>!s1(n)),!(this._tabNavigation&&C==="Tab"&&(L>V&&e.shiftKey||L<V&&!e.shiftKey||L===V))&&L>=0&&(e.preventDefault(),this._focus(L,{focusVisible:!0,preventScroll:!0},!0))}__isPrevKeyPressed(e,C){return this._vertical?e==="ArrowUp":e==="ArrowLeft"||this._tabNavigation&&e==="Tab"&&C}__isNextKeyPressed(e,C){return this._vertical?e==="ArrowDown":e==="ArrowRight"||this._tabNavigation&&e==="Tab"&&!C}_focus(e,C,r=!1){let i=this._getItems();this._focusItem(i[e],C,r)}_focusItem(e,C){e&&e.focus(C)}_getAvailableIndex(e,C,r,i){let V=e.length,L=C;for(let o=0;typeof L=="number"&&o<V;o+=1,L+=r||1){L<0?L=V-1:L>=V&&(L=0);let M=e[L];if(this._isItemFocusable(M)&&this.__isMatchingItem(M,i))return L}return-1}__isMatchingItem(e,C){return typeof C=="function"?C(e):!0}_isItemFocusable(e){return!e.hasAttribute("disabled")}};var Y4=H=>class extends X4(H){static get properties(){return{disabled:{type:Boolean,value:!1,reflectToAttribute:!0},selected:{type:Number,reflectToAttribute:!0,notify:!0,sync:!0},orientation:{type:String,reflectToAttribute:!0,value:""},items:{type:Array,readOnly:!0,notify:!0},_searchBuf:{type:String,value:""}}}static get observers(){return["_enhanceItems(items, orientation, selected, disabled)"]}get _isRTL(){return!this._vertical&&this.getAttribute("dir")==="rtl"}get _scrollerElement(){return console.warn(`Please implement the '_scrollerElement' property in <${this.localName}>`),this}get _vertical(){return this.orientation!=="horizontal"}focus(e){this._observer&&this._observer.flush();let C=Array.isArray(this.items)?this.items:[],r=this._getAvailableIndex(C,0,null,i=>i.tabIndex===0&&!s1(i));r>=0?this._focus(r,e):super.focus(e)}ready(){super.ready(),this.addEventListener("click",C=>this._onClick(C));let e=this.shadowRoot.querySelector("slot:not([name])");this._observer=new C1(e,()=>{this._setItems(this._filterItems([...this.children]))})}_getItems(){return this.items}_enhanceItems(e,C,r,i){if(!i&&e){this.setAttribute("aria-orientation",C||"vertical"),e.forEach(L=>{C?L.setAttribute("orientation",C):L.removeAttribute("orientation")}),this._setFocusable(r<0||!r?0:r);let V=e[r];e.forEach(L=>{L.selected=L===V}),V&&!V.disabled&&this._scrollToItem(r)}}_filterItems(e){return e.filter(C=>C._hasVaadinItemMixin)}_onClick(e){if(e.metaKey||e.shiftKey||e.ctrlKey||e.defaultPrevented)return;let C=this._filterItems(e.composedPath())[0],r;C&&!C.disabled&&(r=this.items.indexOf(C))>=0&&(this.selected=r)}_searchKey(e,C){this._searchReset=g.debounce(this._searchReset,D.after(500),()=>{this._searchBuf=""}),this._searchBuf+=C.toLowerCase(),this.items.some(i=>this.__isMatchingKey(i))||(this._searchBuf=C.toLowerCase());let r=this._searchBuf.length===1?e+1:e;return this._getAvailableIndex(this.items,r,1,i=>this.__isMatchingKey(i)&&getComputedStyle(i).display!=="none")}__isMatchingKey(e){return e.textContent.replace(/[^\p{L}\p{Nd}]/gu,"").toLowerCase().startsWith(this._searchBuf)}_onKeyDown(e){if(e.metaKey||e.ctrlKey)return;let C=e.key,r=this.items.indexOf(this.focused);if(/[\p{L}\p{Nd}]/u.test(C)&&C.length===1){let i=this._searchKey(r,C);i>=0&&this._focus(i);return}super._onKeyDown(e)}_setFocusable(e){e=this._getAvailableIndex(this.items,e,1);let C=this.items[e];this.items.forEach(r=>{r.tabIndex=r===C?0:-1})}_focus(e,C){this.items.forEach((r,i)=>{r.focused=i===e}),this._setFocusable(e),this._scrollToItem(e),super._focus(e,C??{preventScroll:!0})}_scrollToItem(e){let C=this._getItems()[e];C&&C.scrollIntoView({block:"nearest",inline:"nearest"})}_scroll(e){if(this._vertical)this._scrollerElement.scrollTop+=e;else{let C=this.getAttribute("dir")||"ltr",r=E5(this._scrollerElement,C)+e;O4(this._scrollerElement,C,r)}}_isItemFocusable(e){return e.disabled&&e.__shouldAllowFocusWhenDisabled?e.__shouldAllowFocusWhenDisabled():super._isItemFocusable(e)}};var e9=m`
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
`;var h0=class extends Y4(w(F(_(O(u))))){static get is(){return"vaadin-select-list-box"}static get styles(){return e9}static get properties(){return{orientation:{readOnly:!0}}}get _scrollerElement(){return this.shadowRoot.querySelector('[part="items"]')}render(){return a`
      <div part="items">
        <slot></slot>
      </div>
    `}ready(){super.ready(),this.setAttribute("role","listbox")}};S(h0);var t9=m`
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
`;var C9=H=>class extends R5(i2(F(H))){static get observers(){return["_updateOverlayWidth(opened, positionTarget)"]}ready(){super.ready(),this.restoreFocusOnClose=!0}get _contentRoot(){return this._rendererRoot}get _rendererRoot(){if(!this.__savedRoot){let e=document.createElement("div");e.setAttribute("slot","overlay"),this.owner.appendChild(e),this.__savedRoot=e}return this.__savedRoot}_shouldCloseOnOutsideClick(e){return!0}_mouseDownListener(e){super._mouseDownListener(e),e.preventDefault()}_getMenuElement(){return Array.from(this._rendererRoot.children).find(e=>e.localName!=="style")}_updateOverlayWidth(e,C){e&&C&&this.style.setProperty("--_vaadin-select-overlay-default-width",`${C.offsetWidth}px`)}requestContentUpdate(){if(super.requestContentUpdate(),this.owner){let e=this._getMenuElement();this.owner._assignMenuElement(e)}}};var m0=class extends C9(w(_(O(u)))){static get is(){return"vaadin-select-overlay"}static get styles(){return[B1,t9]}render(){return a`
      <div id="backdrop" part="backdrop" ?hidden="${!this.withBackdrop}"></div>
      <div part="overlay" id="overlay">
        <div part="content" id="content">
          <slot></slot>
        </div>
      </div>
    `}updated(t){super.updated(t),t.has("renderer")&&this.requestContentUpdate()}};S(m0);var r9=m`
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
`;var u0=class extends J1(w(_(O(u)))){static get is(){return"vaadin-select-value-button"}static get styles(){return r9}render(){return a`
      <div class="vaadin-button-container">
        <span part="label">
          <slot></slot>
        </span>
      </div>
    `}};S(u0);var H9=m`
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
`;var a2=[M5,H9];var i9=m`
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
`;var I5=class{constructor(t,e){this.query=t,this.callback=e,this._boundQueryHandler=this._queryHandler.bind(this)}hostConnected(){this._removeListener(),this._mediaQuery=window.matchMedia(this.query),this._addListener(),this._queryHandler(this._mediaQuery)}hostDisconnected(){this._removeListener()}_addListener(){this._mediaQuery&&this._mediaQuery.addListener(this._boundQueryHandler)}_removeListener(){this._mediaQuery&&this._mediaQuery.removeListener(this._boundQueryHandler),this._mediaQuery=null}_queryHandler(t){typeof this.callback=="function"&&this.callback(t.matches)}};var $5=class extends I{constructor(t){super(t,"value","vaadin-select-value-button",{initializer:(e,C)=>{C._setFocusElement(e),C.ariaTarget=e,C.stateTarget=e,e.setAttribute("aria-haspopup","listbox")}})}};var V9=H=>class extends A1(h1(i1(e2(H)))){static get properties(){return{items:{type:Array,observer:"__itemsChanged"},opened:{type:Boolean,value:!1,notify:!0,observer:"_openedChanged",reflectToAttribute:!0,sync:!0},renderer:{type:Object},value:{type:String,value:"",notify:!0,observer:"_valueChanged",sync:!0},name:{type:String},placeholder:{type:String},readonly:{type:Boolean,value:!1,reflectToAttribute:!0},noVerticalOverlap:{type:Boolean,value:!1},_phone:Boolean,_phoneMediaQuery:{value:"(max-width: 450px), (max-height: 450px)"},_inputContainer:Object,_items:Object}}static get delegateAttrs(){return[...super.delegateAttrs,"invalid"]}static get observers(){return["_updateAriaExpanded(opened, focusElement)","_updateSelectedItem(value, _items, placeholder, focusElement)"]}constructor(){super(),this._itemId=`value-${this.localName}-${U1()}`,this._srLabelController=new Y1(this),this._srLabelController.slotName="sr-label"}disconnectedCallback(){super.disconnectedCallback(),this.opened=!1}ready(){super.ready(),this._inputContainer=this.shadowRoot.querySelector('[part~="input-field"]'),this._overlayElement=this.$.overlay,this._valueButtonController=new $5(this),this.addController(this._valueButtonController),this.addController(this._srLabelController),this.addController(new I5(this._phoneMediaQuery,e=>{this._phone=e})),this._tooltipController=new N(this),this._tooltipController.setPosition("top"),this._tooltipController.setAriaTarget(this.focusElement),this.addController(this._tooltipController)}updated(e){super.updated(e),e.has("_phone")&&this.toggleAttribute("phone",this._phone)}requestContentUpdate(){this._overlayElement&&this._overlayElement.requestContentUpdate()}_requiredChanged(e){super._requiredChanged(e),e===!1&&this._requestValidation()}__itemsChanged(e,C){(e||C)&&this.requestContentUpdate()}_assignMenuElement(e){e&&e!==this.__lastMenuElement&&(this._menuElement=e,this.__initMenuItems(e),e.addEventListener("items-changed",()=>{this.__initMenuItems(e)}),e.addEventListener("selected-changed",()=>this.__updateValueButton()),e.addEventListener("keydown",C=>this._onKeyDownInside(C),!0),e.addEventListener("click",C=>{let r=C.composedPath().find(i=>i._hasVaadinItemMixin);this.__dispatchChangePending=r?.value!==void 0&&r.value!==this.value,this.opened=!1},!0),this.__lastMenuElement=e),this._menuElement&&this._menuElement.items&&this._updateSelectedItem(this.value,this._menuElement.items)}__initMenuItems(e){e.items&&(this._items=e.items)}_valueChanged(e,C){this.toggleAttribute("has-value",!!e),C!==void 0&&!this.__dispatchChangePending&&this._requestValidation()}_onClick(e){this.disabled||(e.preventDefault(),this.opened=!this.readonly)}_onEscape(e){this.opened&&(e.stopPropagation(),this.opened=!1)}_onToggleMouseDown(e){e.preventDefault(),this.opened||this.focusElement.focus()}_onKeyDown(e){if(super._onKeyDown(e),!(e.altKey||e.shiftKey||e.ctrlKey||e.metaKey)&&e.target===this.focusElement&&!this.readonly&&!this.disabled&&!this.opened){if(/^(Enter|SpaceBar|\s|ArrowDown|Down|ArrowUp|Up)$/u.test(e.key))e.preventDefault(),this.opened=!0;else if(/[\p{L}\p{Nd}]/u.test(e.key)&&e.key.length===1){let r=this._menuElement.selected??-1,i=this._menuElement._searchKey(r,e.key);i>=0&&(this.__dispatchChangePending=!0,this._updateAriaLive(!0),this._menuElement.selected=i)}}}_onKeyDownInside(e){e.key==="Tab"&&(this.focusElement.setAttribute("tabindex","-1"),this._overlayElement.restoreFocusOnClose=!1,this.opened=!1,setTimeout(()=>{this.focusElement.setAttribute("tabindex","0"),this._overlayElement.restoreFocusOnClose=!0}))}_openedChanged(e,C){if(e){if(this.disabled||this.readonly){this.opened=!1;return}this._updateAriaLive(!1);let r=this.hasAttribute("focus-ring");this._openedWithFocusRing=r,r&&this.removeAttribute("focus-ring")}else C&&(this._openedWithFocusRing&&this.setAttribute("focus-ring",""),!this.__dispatchChangePending&&!this._keyboardActive&&this._requestValidation())}_updateAriaExpanded(e,C){C&&C.setAttribute("aria-expanded",e?"true":"false")}_updateAriaLive(e){this.focusElement&&(e?this.focusElement.setAttribute("aria-live","polite"):this.focusElement.removeAttribute("aria-live"))}__attachSelectedItem(e){let C,r=e.getAttribute("label");r?C=this.__createItemElement({label:r}):C=e.cloneNode(!0),C._sourceItem=e,this.__appendValueItemElement(C,this.focusElement),C.selected=!0}__createItemElement(e){let C=document.createElement(e.component||"vaadin-select-item");return e.label&&(C.textContent=e.label),e.value&&(C.value=e.value),e.disabled&&(C.disabled=e.disabled),e.className&&(C.className=e.className),C}__appendValueItemElement(e,C){C.appendChild(e),e.removeAttribute("tabindex"),e.removeAttribute("aria-selected"),e.removeAttribute("role"),e.removeAttribute("focused"),e.removeAttribute("focus-ring"),e.removeAttribute("active"),e.setAttribute("id",this._itemId)}_accessibleNameChanged(e){this._srLabelController.setLabel(e),this._setCustomAriaLabelledBy(e?this._srLabelController.defaultId:null)}_accessibleNameRefChanged(e){this._setCustomAriaLabelledBy(e)}_setCustomAriaLabelledBy(e){let C=this._getLabelIdWithItemId(e);this._fieldAriaController.setLabelId(C,!0)}_getLabelIdWithItemId(e){let r=(this._items?this._items[this._menuElement.selected]:!1)||this.placeholder?this._itemId:"";return e?`${e} ${r}`.trim():null}__updateValueButton(){let e=this.focusElement;if(!e)return;e.innerHTML="";let C=this._items?this._items[this._menuElement.selected]:void 0;if(e.removeAttribute("placeholder"),this._hasContent(C))this.__attachSelectedItem(C);else if(this.placeholder){let i=this.__createItemElement({label:this.placeholder});this.__appendValueItemElement(i,e),e.setAttribute("placeholder","")}!this._valueChanging&&C&&(this._selectedChanging=!0,this.value=C.value||"",this.__dispatchChangePending&&this.__dispatchChange(),delete this._selectedChanging);let r=C||this.placeholder?{newId:this._itemId}:{oldId:this._itemId};m1(e,"aria-labelledby",r),(this.accessibleName||this.accessibleNameRef)&&this._setCustomAriaLabelledBy(this.accessibleNameRef||this._srLabelController.defaultId)}_hasContent(e){if(!e)return!1;let C=!!(e.hasAttribute("label")?e.getAttribute("label"):e.textContent.trim()),r=e.childElementCount>0;return C||r}_updateSelectedItem(e,C,r){if(C){let i=e==null?e:e.toString();this._menuElement.selected=C.reduce((V,L,o)=>V===void 0&&L.value===i?o:V,void 0),this._selectedChanging||(this._valueChanging=!0,this.__updateValueButton(),delete this._valueChanging)}else r&&this.__updateValueButton()}_shouldRemoveFocus(e){return!this.contains(e.relatedTarget)}_setFocused(e){super._setFocused(e),!e&&document.hasFocus()&&this._requestValidation()}checkValidity(){return!this.required||this.readonly||!!this.value}__defaultRenderer(e,C){if(!this.items||this.items.length===0){e.textContent="";return}let r=e.firstElementChild;r||(r=document.createElement("vaadin-select-list-box"),e.appendChild(r)),r.textContent="",this.items.forEach(i=>{r.appendChild(this.__createItemElement(i))})}__dispatchChange(){this._requestValidation(),this.dispatchEvent(new CustomEvent("change",{bubbles:!0})),this.__dispatchChangePending=!1}};var v0=class extends V9(P(w(_(O(u))))){static get is(){return"vaadin-select"}static get styles(){return[a2,r5,i9]}render(){return a`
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
          theme="${X(this._theme)}"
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
        theme="${X(this._theme)}"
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
    `}_onOpenedChanged(t){this.opened=t.detail.value}_onOverlayOpen(){this._menuElement&&this._menuElement.focus({focusVisible:Q()})}};S(v0);var L9=H=>class extends X1(i1(H)){static get properties(){return{clearButtonVisible:{type:Boolean,reflectToAttribute:!0,value:!1}}}get clearElement(){return console.warn(`Please implement the 'clearElement' property in <${this.localName}>`),null}ready(){super.ready(),this.clearElement&&(this.clearElement.addEventListener("mousedown",e=>this._onClearButtonMouseDown(e)),this.clearElement.addEventListener("click",e=>this._onClearButtonClick(e)))}_onClearButtonClick(e){e.preventDefault(),this._onClearAction()}_onClearButtonMouseDown(e){this._shouldKeepFocusOnClearMousedown()&&e.preventDefault(),r2||this.inputElement.focus()}_onEscape(e){super._onEscape(e),this.clearButtonVisible&&this.value&&!this.readonly&&(e.stopPropagation(),this._onClearAction())}_onClearAction(){this._inputElementValue="",this.inputElement.dispatchEvent(new Event("input",{bubbles:!0,composed:!0})),this.inputElement.dispatchEvent(new Event("change",{bubbles:!0}))}_shouldKeepFocusOnClearMousedown(){return J(this.inputElement)}};var X6=H=>class extends h1(h5(X1(H))){static get constraints(){return["required"]}static get delegateAttrs(){return[...super.delegateAttrs,"required"]}ready(){super.ready(),this._createConstraintsObserver()}checkValidity(){return this.inputElement&&this._hasValidConstraints(this.constructor.constraints.map(e=>this[e]))?this.inputElement.checkValidity():!this.invalid}_hasValidConstraints(e){return e.some(C=>this.__isValidConstraint(C))}_createConstraintsObserver(){this._createMethodObserver(`_constraintsChanged(stateTarget, ${this.constructor.constraints.join(", ")})`)}_constraintsChanged(e,...C){if(!e)return;let r=this._hasValidConstraints(C),i=this.__previousHasConstraints&&!r;(this._hasValue||this.invalid)&&r?this._requestValidation():i&&!this.manualValidation&&this._setInvalid(!1),this.__previousHasConstraints=r}_onChange(e){e.stopPropagation(),this._requestValidation(),this.dispatchEvent(new CustomEvent("change",{detail:{sourceEvent:e},bubbles:e.bubbles,cancelable:e.cancelable}))}__isValidConstraint(e){return!!e||e===0}},o9=R(X6);var a9=H=>class extends l5(A1(o9(e2(L9(i1(H)))))){static get properties(){return{allowedCharPattern:{type:String,observer:"_allowedCharPatternChanged"},autoselect:{type:Boolean,value:!1},name:{type:String,reflectToAttribute:!0},placeholder:{type:String,reflectToAttribute:!0},readonly:{type:Boolean,value:!1,reflectToAttribute:!0},title:{type:String,reflectToAttribute:!0}}}static get delegateAttrs(){return[...super.delegateAttrs,"name","type","placeholder","readonly","invalid","title"]}constructor(){super(),this._boundOnPaste=this._onPaste.bind(this),this._boundOnDrop=this._onDrop.bind(this),this._boundOnBeforeInput=this._onBeforeInput.bind(this)}get slotStyles(){let e=this.localName;return[`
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
        `]}_onFocus(e){super._onFocus(e),this.autoselect&&this.inputElement&&this.inputElement.select()}_addInputListeners(e){super._addInputListeners(e),e.addEventListener("paste",this._boundOnPaste),e.addEventListener("drop",this._boundOnDrop),e.addEventListener("beforeinput",this._boundOnBeforeInput)}_removeInputListeners(e){super._removeInputListeners(e),e.removeEventListener("paste",this._boundOnPaste),e.removeEventListener("drop",this._boundOnDrop),e.removeEventListener("beforeinput",this._boundOnBeforeInput)}_onKeyDown(e){super._onKeyDown(e),this.allowedCharPattern&&!this.__shouldAcceptKey(e)&&e.target===this.inputElement&&(e.preventDefault(),this._markInputPrevented())}_markInputPrevented(){this.setAttribute("input-prevented",""),this._preventInputDebouncer=g.debounce(this._preventInputDebouncer,D.after(200),()=>{this.removeAttribute("input-prevented")})}__shouldAcceptKey(e){return e.metaKey||e.ctrlKey||!e.key||e.key.length!==1||this.__allowedCharRegExp.test(e.key)}_onPaste(e){if(this.allowedCharPattern){let C=e.clipboardData.getData("text");this.__allowedTextRegExp.test(C)||(e.preventDefault(),this._markInputPrevented())}}_onDrop(e){if(this.allowedCharPattern){let C=e.dataTransfer.getData("text");this.__allowedTextRegExp.test(C)||(e.preventDefault(),this._markInputPrevented())}}_onBeforeInput(e){this.allowedCharPattern&&e.data&&!this.__allowedTextRegExp.test(e.data)&&(e.preventDefault(),this._markInputPrevented())}_allowedCharPatternChanged(e){if(e)try{this.__allowedCharRegExp=new RegExp(`^${e}$`,"u"),this.__allowedTextRegExp=new RegExp(`^${e}*$`,"u")}catch(C){console.error(C)}}};var D5=H=>class extends a9(H){static get properties(){return{autocomplete:{type:String},autocorrect:{type:String,reflectToAttribute:!0},autocapitalize:{type:String,reflectToAttribute:!0}}}static get delegateAttrs(){return[...super.delegateAttrs,"autocapitalize","autocomplete","autocorrect"]}_inputElementChanged(e){super._inputElementChanged(e),e&&(e.value&&e.value!==this.value&&(console.warn(`Please define value on the <${this.localName}> component!`),e.value=""),this.value&&(e.value=this.value))}_setFocused(e){super._setFocused(e),!e&&document.hasFocus()&&this._requestValidation()}_onInput(e){super._onInput(e),this.invalid&&this._requestValidation()}_valueChanged(e,C){super._valueChanged(e,C),C!==void 0&&this.invalid&&this._requestValidation()}};var n9=H=>class extends D5(H){static get properties(){return{maxlength:{type:Number},minlength:{type:Number},pattern:{type:String}}}static get delegateAttrs(){return[...super.delegateAttrs,"maxlength","minlength","pattern"]}static get constraints(){return[...super.constraints,"maxlength","minlength","pattern"]}constructor(){super(),this._setType("text")}get clearElement(){return this.$.clearButton}ready(){super.ready(),this.addController(new t2(this,e=>{this._setInputElement(e),this._setFocusElement(e),this.stateTarget=e,this.ariaTarget=e})),this.addController(new u1(this.inputElement,this._labelController))}};var x0=class extends n9(w(P(_(O(u))))){static get is(){return"vaadin-text-field"}static get styles(){return[a2]}render(){return a`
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
          theme="${X(this._theme)}"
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
    `}ready(){super.ready(),this._tooltipController=new N(this),this._tooltipController.setPosition("top"),this._tooltipController.setAriaTarget(this.inputElement),this.addController(this._tooltipController)}_renderSuffix(){return a`
      <slot name="suffix" slot="suffix"></slot>
      <div id="clearButton" part="field-button clear-button" slot="suffix" aria-hidden="true"></div>
    `}};S(x0);var s9=m`
  :host {
    height: auto;
  }

  [part='input-field'] {
    overflow: auto;
    scroll-padding: var(
      --vaadin-input-field-padding,
      var(--vaadin-padding-block-container) var(--vaadin-padding-inline-container)
    );
  }

  ::slotted(textarea) {
    resize: none;
    white-space: pre-wrap;
  }

  [part='input-field'] ::slotted(:not(textarea)),
  [part~='clear-button'] {
    align-self: flex-start;
    position: sticky;
    top: 0;
  }

  [part~='clear-button'] {
    top: min(0px, (24px - 1lh) / -2);
  }

  /* Workaround https://bugzilla.mozilla.org/show_bug.cgi?id=1739079 */
  :host([disabled]) ::slotted(textarea) {
    user-select: none;
  }
`;var N5=new ResizeObserver(H=>{setTimeout(()=>{H.forEach(t=>{t.target.isConnected&&(t.target.resizables?t.target.resizables.forEach(e=>{e._onResize(t.contentRect)}):t.target._onResize(t.contentRect))})})}),Y6=H=>class extends H{get _observeParent(){return!1}connectedCallback(){if(super.connectedCallback(),N5.observe(this),this._observeParent){let e=this.parentNode instanceof ShadowRoot?this.parentNode.host:this.parentNode;e.resizables||(e.resizables=new Set,N5.observe(e)),e.resizables.add(this),this.__parent=e}}disconnectedCallback(){super.disconnectedCallback(),N5.unobserve(this);let e=this.__parent;if(this._observeParent&&e){let C=e.resizables;C&&(C.delete(this),C.size===0&&N5.unobserve(e)),this.__parent=null}}_onResize(e){}},M9=R(Y6);var z5=class extends I{constructor(t,e){super(t,"textarea","textarea",{initializer:(C,r)=>{let i=r.getAttribute("value");i&&(C.value=i);let V=r.getAttribute("name");V&&C.setAttribute("name",V),C.id=this.defaultId,typeof e=="function"&&e(C)},useUniqueId:!0})}};var l9=H=>class extends M9(D5(H)){static get properties(){return{maxlength:{type:Number},minlength:{type:Number},pattern:{type:String},minRows:{type:Number,value:2,observer:"__minRowsChanged"},maxRows:{type:Number}}}static get delegateAttrs(){return[...super.delegateAttrs,"maxlength","minlength","pattern"]}static get constraints(){return[...super.constraints,"maxlength","minlength","pattern"]}static get observers(){return["__updateMinHeight(minRows, inputElement)","__updateMaxHeight(maxRows, inputElement, _inputField)"]}get clearElement(){return this.$.clearButton}_onResize(){this._updateHeight(),this.__scrollPositionUpdated()}_onScroll(){this.__scrollPositionUpdated()}ready(){super.ready(),this.__textAreaController=new z5(this,e=>{this._setInputElement(e),this._setFocusElement(e),this.stateTarget=e,this.ariaTarget=e}),this.addController(this.__textAreaController),this.addController(new u1(this.inputElement,this._labelController)),this._inputField=this.shadowRoot.querySelector("[part=input-field]"),this._inputField.addEventListener("wheel",e=>{let C=this._inputField.scrollTop;this._inputField.scrollTop+=e.deltaY,C!==this._inputField.scrollTop&&(e.preventDefault(),this.__scrollPositionUpdated())}),this._updateHeight(),this.__scrollPositionUpdated()}__scrollPositionUpdated(){this._inputField.style.setProperty("--_text-area-vertical-scroll-position","0px"),this._inputField.style.setProperty("--_text-area-vertical-scroll-position",`${this._inputField.scrollTop}px`)}_valueChanged(e,C){super._valueChanged(e,C),this._updateHeight()}_updateHeight(){let e=this.inputElement,C=this._inputField;if(!e||!C)return;let r=C.scrollTop,i=parseFloat(e.style.height),V=this.value?this.value.length:0;if(this._oldValueLength>=V){let o=getComputedStyle(C).height,M=getComputedStyle(e).width;C.style.height=o,e.style.maxWidth=M,e.style.alignSelf="flex-start",e.style.height="auto"}this._oldValueLength=V;let L=e.scrollHeight;Math.abs(L-i)<=1?e.style.height=`${i}px`:L>e.clientHeight&&(e.style.height=`${L}px`),e.style.removeProperty("max-width"),e.style.removeProperty("align-self"),C.style.removeProperty("height"),C.scrollTop=r,this.__updateMaxHeight(this.maxRows)}__updateMinHeight(e){this.inputElement&&this.inputElement===this.__textAreaController.defaultNode&&(this.inputElement.rows=Math.max(e,1))}__updateMaxHeight(e){if(!(!this._inputField||!this.inputElement))if(e){let C=getComputedStyle(this.inputElement),r=getComputedStyle(this._inputField),V=parseFloat(C.lineHeight)*e,L=parseFloat(C.paddingTop)+parseFloat(C.paddingBottom)+parseFloat(C.marginTop)+parseFloat(C.marginBottom)+parseFloat(r.borderTopWidth)+parseFloat(r.borderBottomWidth)+parseFloat(r.paddingTop)+parseFloat(r.paddingBottom),o=Math.ceil(V+L);this._inputField.style.setProperty("max-height",`${o}px`)}else this._inputField.style.removeProperty("max-height")}__minRowsChanged(e){e<1&&console.warn("<vaadin-text-area> minRows must be at least 1.")}scrollToStart(){this._inputField.scrollTop=0}scrollToEnd(){this._inputField.scrollTop=this._inputField.scrollHeight}checkValidity(){if(!super.checkValidity())return!1;if(!this.pattern||!this.inputElement.value)return!0;try{let e=this.inputElement.value.match(this.pattern);return e?e[0]===e.input:!1}catch{return!0}}};var f0=class extends l9(w(P(_(O(u))))){static get is(){return"vaadin-text-area"}static get styles(){return[a2,s9]}render(){return a`
      <div class="vaadin-text-area-container">
        <div part="label">
          <slot name="label"></slot>
          <span part="required-indicator" aria-hidden="true" @click="${this.focus}"></span>
        </div>

        <vaadin-input-container
          part="input-field"
          .readonly="${this.readonly}"
          .disabled="${this.disabled}"
          .invalid="${this.invalid}"
          theme="${X(this._theme)}"
          @scroll="${this._onScroll}"
        >
          <slot name="prefix" slot="prefix"></slot>
          <slot name="textarea"></slot>
          <slot name="suffix" slot="suffix"></slot>
          <div id="clearButton" part="field-button clear-button" slot="suffix" aria-hidden="true"></div>
        </vaadin-input-container>

        <div part="helper-text">
          <slot name="helper"></slot>
        </div>

        <div part="error-message">
          <slot name="error-message"></slot>
        </div>

        <slot name="tooltip"></slot>
      </div>
    `}ready(){super.ready(),this._tooltipController=new N(this),this._tooltipController.setPosition("top"),this._tooltipController.setAriaTarget(this.inputElement),this.addController(this._tooltipController)}};S(f0);var h={},d9={expand:"button.expand_diff",collapse:"button.collapse_diff",expandAll:"button.expand_all",collapseAll:"button.collapse_all",selectAll:"button.select_all",selectNone:"button.select_none",wrapLines:"button.wrap_lines",unwrapLines:"button.unwrap_lines",wrapAllLines:"button.wrap_all_lines",unwrapAllLines:"button.unwrap_all_lines",changeList:"heading.change_list",deletedDevicesPreview:"heading.deleted_devices_preview",retainedDevicesPreview:"heading.retained_devices_preview",gitAccess:"heading.git_access",applyPreview:"heading.git_to_ha",savePreview:"heading.ha_to_git",apply:"action.apply",deleteRetainedDevices:"action.delete_retained_devices",removeDeletedEntries:"action.remove_deleted_entries",revertDeletedDevices:"action.revert_changes",save:"action.save",useGitVersion:"action.use_git_version",useHaVersion:"action.use_ha_version",retryApply:"action.retry_apply",acknowledgeBackup:"action.acknowledge_backup",backupRequired:"message.backup_required",confirmDeletedDevicesDelete:"confirm.deleted_devices_delete",confirmRetainedDevicesDelete:"confirm.retained_devices_delete",reloadHaOps:"action.reload_ha_ops",acknowledgeRisksContinue:"action.acknowledge_risks_continue",versionMismatchTitle:"heading.version_mismatch",versionMismatchWarning:"warning.version_mismatch",includeFile:"label.include_preview_file",area:"label.area",id:"label.id",entityId:"label.entity_id",generatedAt:"label.generated_at",identifiers:"label.identifiers",name:"label.name",manufacturerModel:"label.manufacturer_model",originalName:"label.original_name",originalDeviceClass:"label.original_device_class",retainedDiscoveryTopics:"label.retained_discovery_topics",source:"label.source",deleteLabel:"label.delete",commitSubject:"label.commit_subject",versionChoice:"label.preview_version_choice",loadingDiff:"message.loading_diff",loadingPreviewDiff:"message.loading_preview_diff",unavailableDiff:"text.diff_detail_unavailable",noDeletedDevices:"text.no_deleted_devices",noRetainedDevices:"text.no_retained_devices",retainedPreviewNotice:"notice.retained_devices_preview",retainedDeleteNotice:"notice.retained_devices_delete",deletedDevicesLabel:"label.deleted_devices",deletedEntitiesLabel:"label.deleted_entities",deletedDevicesAndEntitiesLabel:"label.deleted_devices_and_entities",activeEntitiesLabel:"label.active_entities",entitiesToRemoveLabel:"label.entities_to_remove",entitiesRemovedLabel:"label.entities_removed",deletedDevicesPendingNotice:"notice.deleted_devices_pending",pendingDeletedDevicesMessage:"message.pending_deleted_devices",pendingDeletedDevicesRemoved:"text.cleanup_removed",pendingDeletedDevicesTitle:"heading.pending_deleted_devices_diff",pendingDiffUnavailable:"error.pending_diff_unavailable",advancedRawDiff:"heading.advanced_raw_diff",registryChanges:"heading.registry_changes",registryAdded:"text.registry_added",registryRemoved:"text.registry_removed",registryChanged:"text.registry_changed",registryFields:"text.registry_fields",registryReview:"text.registry_review",rawDiffLoadsOnExpand:"text.raw_diff_loads_on_expand",deletedDeviceGroupActiveCount:"text.deleted_device_group_active_count",deletedDeviceGroupRemoveCount:"text.deleted_device_group_remove_count",deletedDeviceGroupEntryCount:"text.deleted_device_group_entry_count",deletedDeviceGroupRemovedEntryCount:"text.deleted_device_group_removed_entry_count",deviceEntryLabel:"label.device_entry",deviceEntriesLabel:"label.device_entries",entityEntryLabel:"label.entity_entry",entityEntriesLabel:"label.entity_entries",proposedRemovalRawDiff:"heading.proposed_removal_raw_diff",deletedDevicePreviousZigbee2mqttApp:"text.deleted_device_previous_zigbee2mqtt_app",conflictDiffTitle:"title.conflict_diff",statusDone:"status.done",statusPendingDecision:"status.pending_decision",confirm:"action.confirm",confirmChanges:"action.confirm_changes"},b=(H,t={})=>{let e=h.catalog?.[H]||H;for(let[C,r]of Object.entries(t))e=e.replaceAll(`{${C}}`,String(r));return e},p9=new Set(["native_inspect_save","native_inspect_apply","native_rollback_apply","native_leave_apply","native_verify_apply","native_reboot_host","native_stop_storage_core","native_start_storage_core"]),c9=new Set(["native_prepare","native_confirm_selection","native_preview","native_review_save","native_save","native_inspect_save","native_history","native_history_diff","native_review_restore","native_review_apply","native_apply","native_inspect_apply","native_rollback_apply","native_leave_apply","native_verify_apply","native_reboot_host","native_stop_storage_core","native_start_storage_core","disk_usage","deleted_devices_preview","retained_devices_preview","retained_devices_delete","select_retained_device","deleted_devices_delete","deleted_devices_confirm","deleted_devices_revert"]),e8=new Set(["deleted_devices_confirm","deleted_devices_revert"]);function f1(H){let t=String(H||"").trim();return!!t&&t!=="unknown"}function t8(H,t){let e=H.currentTarget,C=e.checked;return e.checked=!!t,C}function v9(H){return H.startsWith("@@")?"hunk":H.startsWith("+++")||H.startsWith("---")?"meta":H.startsWith("+")?"add":H.startsWith("-")?"del":H.startsWith("diff --git")?"meta":"ctx"}function C8(H,t){let e=0,C=Math.min(H.length,t.length);for(;e<C&&H[e]===t[e];)e+=1;let r=0,i=Math.min(H.length,t.length)-e;for(;r<i&&H[H.length-r-1]===t[t.length-r-1];)r+=1;return[[e,H.length-r],[e,t.length-r]]}var x9=/\\(?:U[0-9A-Fa-f]{8}|u[0-9A-Fa-f]{4})/g;function r8(H){let t=Number.parseInt(H.slice(2),16);if(t>=55296&&t<=57343)return null;try{return String.fromCodePoint(t)}catch{return null}}function H8(H,t){let[e,C]=t;for(let r of H.matchAll(x9))r.index<C&&e<r.index+r[0].length&&(e=Math.min(e,r.index),C=Math.max(C,r.index+r[0].length));return[e,C]}function E2(H){let t=[],e=0;for(let C of H.matchAll(x9)){C.index>e&&t.push(H.slice(e,C.index));let r=r8(C[0]);t.push(r?a`<span class="unicode-escape" title=${r} data-unicode-char=${r}>${C[0]}</span>`:C[0]),e=C.index+C[0].length}return e<H.length&&t.push(H.slice(e)),t}function i8(H,t){let[e,C]=H8(H,t);return e>=C?E2(H):[...E2(H.slice(0,e)),a`<span class="diff-changed">${E2(H.slice(e,C))}</span>`,...E2(H.slice(C))]}function O2(H,t=null){let e=v9(H),C={add:"diff-add",del:"diff-del",hunk:"diff-hunk",meta:"diff-file",ctx:"diff-context"}[e],r=t&&(e==="add"||e==="del")?[H.slice(0,1),...i8(H.slice(1),t)]:E2(H||" ");return a`<span class=${`line ${e} diff-line ${C}`}>${r}</span>`}function V8(H){let t=String(H||"").split(`
`),e=[],C=0;for(;C<t.length;){let r=[],i=[],V=C;for(;V<t.length&&t[V].startsWith("-")&&!t[V].startsWith("---");)r.push(t[V]),V+=1;for(;V<t.length&&t[V].startsWith("+")&&!t[V].startsWith("+++");)i.push(t[V]),V+=1;if(r.length||i.length){let L=Math.min(r.length,i.length);for(let o=0;o<L;o+=1){let[M,s]=C8(r[o].slice(1),i[o].slice(1));e.push(O2(r[o],M)),e.push(O2(i[o],s))}for(let o of r.slice(L))e.push(O2(o));for(let o of i.slice(L))e.push(O2(o));C=V}else e.push(O2(t[C])),C+=1}return e}function L8(H){let t={add:"diff-add",del:"diff-del",hunk:"diff-hunk",meta:"diff-file",ctx:"diff-context"};return(String(H||"").match(/[^\n]*\n|[^\n]+$/g)||[]).map(e=>a`<span class=${`raw-line ${t[v9(e)]}`}>${e}</span>`)}function o8(){if(globalThis.crypto?.randomUUID)return globalThis.crypto.randomUUID();let H=new Uint8Array(16);if(globalThis.crypto?.getRandomValues)globalThis.crypto.getRandomValues(H);else for(let e=0;e<H.length;e+=1)H[e]=Math.floor(Math.random()*256);H[6]=H[6]&15|64,H[8]=H[8]&63|128;let t=Array.from(H,e=>e.toString(16).padStart(2,"0")).join("");return`${t.slice(0,8)}-${t.slice(8,12)}-${t.slice(12,16)}-${t.slice(16,20)}-${t.slice(20)}`}function U(){let H=new URL(window.location.href);if(!H.pathname.endsWith("/")){let t=H.pathname.lastIndexOf("/"),e=H.pathname.slice(t+1);H.pathname=e&&!e.includes(".")?`${H.pathname}/`:H.pathname.slice(0,t+1)}return H}function a8(){let H=new URL("ws",U());return H.protocol=window.location.protocol==="https:"?"wss:":"ws:",H.href}var S0=class extends u{static properties={severity:{type:String,reflect:!0},label:{type:String},accessibleLabel:{type:String,attribute:"accessible-label"}};static styles=m`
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
  `;constructor(){super(),this.severity="idle",this.label="",this.accessibleLabel=""}get badgeTheme(){return this.severity==="error"?"error":["warning","pending","pending decision","interrupted","transport"].includes(this.severity)?"warning":["running","conflicts","version","neutral"].includes(this.severity)?"":"success"}render(){return a`<vaadin-badge theme=${this.badgeTheme} aria-label=${this.accessibleLabel||l}>${this.label}</vaadin-badge>`}};customElements.define("ha-ops-status-badge",S0);var _0=class extends u{static properties={lineAction:{type:String},plainReport:{type:String},clearedPlainReports:{attribute:!1},actionEvents:{attribute:!1},historyEvicted:{type:Number},stdoutDropped:{type:Number},displayEpoch:{type:Number},lines:{type:Array},previewLog:{type:Boolean},status:{type:String},operation:{type:Object},journal:{type:Array},applyOutcome:{attribute:!1},lineContext:{type:String},writeWarnings:{attribute:!1},connection:{type:String},csrf:{type:String},supervisorLines:{state:!0},logNotice:{state:!0},logsEnabled:{state:!0},logLoading:{state:!0}};static styles=m`
    :host { display: contents; }
    pre { box-sizing: border-box; min-height:160px; height: 100%; margin: 0; overflow: auto; white-space: pre-wrap; overflow-wrap:anywhere; }
  `;constructor(){super(),this.lines=[],this.actionEvents=[],this.historyEvicted=0,this.status="idle",this.supervisorLines=[],this.logNotice="",this.logsEnabled=!1,this.logLoading=!1,this.logEpoch=0,this.seenLogIds=new Set,this.logEntries=[],this.seenEntries=new Set,this.historicalWarnings=new Set}appendEntry(t){if(this.seenEntries.has(t.key)||this.suppressedEntries?.has(t.key))return;this.seenEntries.add(t.key);let e=t.beforeEvent?this.logEntries.findIndex(C=>C.actionEvent===t.beforeEvent):-1;e>=0?this.logEntries.splice(e,0,t):this.logEntries.push(t)}willUpdate(){this.lastDisplayEpoch!==void 0&&this.displayEpoch!==void 0&&this.lastDisplayEpoch!==this.displayEpoch&&(this.lines?.length&&(this.clearedPlainKeys=new Set(this.lines.map((L,o)=>JSON.stringify(["plain",this.lineContext,o,L])).slice(-256))),this.clearedActionSequence=Math.max(this.clearedActionSequence||0,...(this.actionEvents||[]).map(L=>Number.isSafeInteger(L.sequence)?L.sequence:0)),this.clearedActionIds=new Set((this.actionEvents||[]).map(L=>L.event_id).slice(-256)),this.clearedJournalOwner=this.operation?.operation_id||this.applyOutcome?.command_id,this.clearedJournalAt=(this.journal||[]).reduce((L,o)=>o.at>L?o.at:L,this.clearedJournalOwner===this.previousClearedOwner&&this.clearedJournalAt||""),this.clearedJournalBoundary=new Set((this.journal||[]).filter(L=>L.at===this.clearedJournalAt).map(L=>JSON.stringify(["phase",this.clearedJournalOwner,L.at,L.phase])).slice(-256)),this.clearedWarningIds=new Set((this.writeWarnings||[]).map(L=>L.operation_id).slice(-256)),this.previousClearedOwner=this.clearedJournalOwner,this.clearedOutcomeKey=JSON.stringify(["outcome",this.applyOutcome?.command_id,this.applyOutcome?.message]),this.suppressedEntries=new Set(this.seenEntries),this.logEntries=[],this.seenEntries=new Set),this.lastDisplayEpoch=this.displayEpoch;let t=new Set((this.actionEvents||[]).filter(L=>["succeeded","failed","degraded","unknown","refused","awaiting_confirmation"].includes(L.outcome)).map(L=>L.action));if(this.logEntries=this.logEntries.filter(L=>L.plain&&L.lineStatus==="running"&&t.has(L.lineAction)?(this.seenEntries.delete(L.key),!1):!0),Array.isArray(this.actionEvents)){let L=new Set(this.actionEvents.map(o=>o.event_id));this.logEntries=this.logEntries.filter(o=>o.actionEvent&&!L.has(o.actionEvent)?(this.seenEntries.delete(o.key),!1):!0);for(let o of this.actionEvents)typeof o.event_id=="string"&&typeof o.message=="string"&&!this.clearedActionIds?.has(o.event_id)&&!(Number.isSafeInteger(o.sequence)&&o.sequence<=this.clearedActionSequence)&&this.appendEntry({key:JSON.stringify(["action",o.event_id]),actionEvent:o.event_id,text:o.message})}(this.previewLog||this.previousPreviewLog)&&(this.logEntries=this.logEntries.filter(L=>L.preview||this.previewLog&&L.plain?(this.seenEntries.delete(L.key),!1):!0)),this.previousPreviewLog=this.previewLog;let e=this.writeWarnings||[];!this.writeBaselineSeen&&Array.isArray(this.writeWarnings)&&(this.historicalWarnings=new Set(e.filter(L=>!L.active).map(L=>L.operation_id)),this.writeBaselineSeen=!0);let C=this.operation?.operation_id||this.applyOutcome?.command_id,r=(this.journal||[]).map(L=>({key:JSON.stringify(["phase",C,L.at,L.phase]),at:L.at,text:`${L.at} Apply: ${L.phase.replaceAll("_"," ")}`}));for(let L of e)!this.historicalWarnings.has(L.operation_id)&&!this.clearedWarningIds?.has(L.operation_id)&&r.push({key:JSON.stringify(["write",L.operation_id]),at:L.at,warning:L});r.sort((L,o)=>L.at.localeCompare(o.at));for(let L of r)L.key.startsWith('["phase"')&&C===this.clearedJournalOwner&&(L.at<this.clearedJournalAt||L.at===this.clearedJournalAt&&this.clearedJournalBoundary?.has(L.key))||this.appendEntry(L);let i=this.applyOutcome;i?.message&&JSON.stringify(["outcome",i.command_id,i.message])!==this.clearedOutcomeKey&&this.appendEntry({key:JSON.stringify(["outcome",i.command_id,i.message]),text:i.message});let V=[...this.actionEvents||[]].reverse().find(L=>L.action===this.lineAction&&["succeeded","failed","degraded","unknown","refused","awaiting_confirmation"].includes(L.outcome));for(let[L,o]of this.lines.entries())o&&!(this.plainReport&&this.clearedPlainReports?.includes(this.plainReport))&&!(!this.plainReport&&this.clearedPlainKeys?.has(JSON.stringify(["plain",this.lineContext,L,o])))&&!(this.status==="running"&&t.has(this.lineAction))&&!(this.actionEvents||[]).some(M=>M.feedback?.message===o)&&this.appendEntry({lineAction:this.lineAction,lineStatus:this.status,beforeEvent:V?.event_id,key:JSON.stringify(["plain",this.lineContext,L,o]),text:o,plain:!0,preview:!!this.previewLog})}writeWarning(t){let e=t.policy==="restore"?"restore the selected files in":"apply the reviewed changes to";return a`<span data-testid="native-live-write-warning" data-operation-id=${t.operation_id}>${t.at} HA Ops is about to ${e} your live Home Assistant configuration. These changes may interrupt access. If you lose access, see <a href="https://www.home-assistant.io/docs/locked_out/" target="_blank" rel="noopener noreferrer">I’m locked out!</a></span>`}render(){return a`${this.operation?a`<vaadin-button theme="secondary" data-testid="load-supervisor-logs" ?disabled=${!["connected","http"].includes(this.connection)||this.logLoading} @click=${()=>this.toggleRelevantLogs()}>${this.logsEnabled?"Stop refreshing Supervisor Logs":"Load relevant Supervisor Logs"}</vaadin-button>`:l}
      ${this.logNotice?a`<p role="status">${this.logNotice}</p>`:l}
      ${this.historyEvicted?a`<p role="status">Bounded action history: ${this.historyEvicted} earlier events omitted.</p>`:l}
      ${this.stdoutDropped?a`<p role="status">External log output: ${this.stdoutDropped} events omitted because the bounded output queue was full. Stored action history remains available.</p>`:l}
      <pre data-testid="operation-log" aria-label="Operation log">${this.logEntries.map((t,e)=>a`${e?`
`:""}${t.warning?this.writeWarning(t.warning):t.text}`)}</pre>`}stopRelevantLogs(){this.logsEnabled=!1,this.logEpoch++,clearTimeout(this.logTimer),this.logController?.abort(),this.logController=null,this.logLoading=!1}disconnectedCallback(){this.stopRelevantLogs(),super.disconnectedCallback?.()}toggleRelevantLogs(){if(!(!this.operation||!["connected","http"].includes(this.connection)||this.logLoading)){if(this.logsEnabled){this.stopRelevantLogs();return}this.logsEnabled=!0,this.fetchRelevantLogs(!0)}}async fetchRelevantLogs(t=!1){if(!this.logsEnabled||this.logLoading||!this.operation||!["connected","http"].includes(this.connection))return;let e=this.operation.operation_id,C=this.logEpoch;this.logLoading=!0;let r=new AbortController;this.logController=r;let i=setTimeout(()=>r.abort(),12e3);try{let V=await fetch(new URL("native-apply-logs",U()),{method:"POST",headers:{"Content-Type":"application/json",...t?{"X-HA-Ops-User-Action":"manual"}:{},...window.haOpsDirect?{"X-CSRF-Token":this.csrf||""}:{}},body:JSON.stringify({operation_id:e}),signal:r.signal}),L=await V.json();if(C!==this.logEpoch||e!==this.operation?.operation_id||!this.logsEnabled||!["connected","http"].includes(this.connection))return;if([401,403].includes(V.status)){this.stopRelevantLogs(),this.logNotice="Supervisor log refresh stopped. Reopen protected authorization before loading logs again.";return}if(!V.ok||!L.ok)throw Error("Relevant timestamped Supervisor logs are unavailable.");for(let s of L.lines||[])this.seenLogIds.has(s.id)||(this.seenLogIds.add(s.id),this.appendEntry({key:JSON.stringify(["supervisor",e,s.id]),text:String(s.text),supervisor:!0}));let o=this.logEntries.filter(s=>s.supervisor).slice(-500);for(;o.map(s=>s.text).join(`
`).length>65536;)o.shift();let M=new Set(o);this.logEntries=this.logEntries.filter(s=>!s.supervisor||M.has(s)?!0:(this.seenEntries.delete(s.key),!1)),this.supervisorLines=o.map(s=>s.text),this.seenLogIds.size>2e3?(this.seenLogIds=new Set((L.lines||[]).map(s=>s.id)),this.logNotice="Bounded display history; earlier entries may be omitted."):this.logNotice=[L.interval,L.warning].filter(Boolean).join(" ")}catch{C===this.logEpoch&&this.logsEnabled&&(this.logNotice="Relevant timestamped Supervisor logs are unavailable; local progress is preserved.")}finally{clearTimeout(i),C===this.logEpoch&&(this.logLoading=!1,this.logController=null,this.logsEnabled&&(this.logTimer=setTimeout(()=>this.fetchRelevantLogs(),5e3)))}}firstUpdated(){let t=this.renderRoot.querySelector("pre"),e=null;try{e=JSON.parse(sessionStorage.getItem("haOpsLogScrollState")||"null")}catch{}requestAnimationFrame(()=>{t.scrollTop=e?.sticky===!1?Math.min(e.scrollTop||0,t.scrollHeight-t.clientHeight):t.scrollHeight}),t.addEventListener("scroll",()=>{let C=t.scrollHeight-t.scrollTop-t.clientHeight<=4;sessionStorage.setItem("haOpsLogScrollState",JSON.stringify({sticky:C,scrollTop:t.scrollTop}))},{passive:!0})}updated(t){t?.has("operation")&&t.get("operation")?.operation_id!==this.operation?.operation_id&&(this.stopRelevantLogs(),this.supervisorLines=[],this.seenLogIds=new Set,this.logNotice=""),(!this.operation||!["connected","http"].includes(this.connection))&&this.stopRelevantLogs();let e=this.renderRoot.querySelector("pre"),C=null;try{C=JSON.parse(sessionStorage.getItem("haOpsLogScrollState")||"null")}catch{}(!C||C.sticky!==!1)&&requestAnimationFrame(()=>{e.scrollTop=e.scrollHeight})}};customElements.define("ha-ops-log",_0);function n8(H,t){let e=new Set(["accepted","running","failed_unknown"]);return Object.values(H.command_records||{}).some(C=>t.includes(C.command)&&e.has(C.status))}function A9(H,t,e=null){let C=c=>typeof c=="string"&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(c),r=H?.command_records||{},i=H?.active_operation?.command==="native_apply"?H.active_operation.command_id:t?.apply_operation?.operation_id,V=i||t?.apply_status?.command_id;if(e&&V&&V!==e.ownerId)return null;let L=e?.ownerId||i||t?.apply_status?.command_id;if(!C(L))return null;let o=e?.id;if(!o){let c=Object.entries(r).filter(([x,f])=>C(x)&&f?.command_id===x&&f.command==="native_rollback_apply"&&f.recovery_owner===L&&Number.isFinite(Date.parse(f.accepted_at)));c.sort(([x,f],[y,Z])=>Date.parse(Z.accepted_at)-Date.parse(f.accepted_at)||y.localeCompare(x)),o=c[0]?.[0]}if(!C(o))return null;let M=(c,x,f=!1)=>({commandId:o,ownerId:L,kind:c,message:x,settled:f,revision:H?.state_revision}),s=()=>M("unknown","Roll Back outcome is unconfirmed. Checking the stored outcome; the request is not repeated."),n=r[o],d=r[L];if(!n||n.command_id!==o||n.command!=="native_rollback_apply"||n.recovery_owner!==L||!d||d.command_id!==L||d.command!=="native_apply")return s();let p=t?.apply_operation,A=p?.storage_rollback_receipt;return p?.operation_id===L&&p?.phase==="recovery_required"&&p?.write_phase==="storage_rolled_back"&&p?.storage_rollback_command_id===o&&Number.isInteger(p?.storage_rollback_generation)&&n.generation===p.storage_rollback_generation&&A?.core==="stopped"&&/^[a-f0-9]{64}$/.test(A?.seal||"")&&Number.isInteger(A?.entries)&&A.entries>=0&&Number.isInteger(A?.bytes)&&A.bytes>=0?M("completed","Whole .storage Roll Back completed exactly. Core was left stopped; Start Core requires a separate confirmation.",!0):["accepted","running"].includes(n.status)?M("running","Roll Back is running. Checking the stored outcome; the request is not repeated."):n.status!=="terminal"||typeof n.result?.ok!="boolean"||typeof n.result.message!="string"||!n.result.message.trim()?s():n.result.ok===!1?n.result.original_resolution_durable===!0?d.status!=="terminal"||d.result?.ok!==!0||typeof d.result.message!="string"||!d.result.message.trim()?s():M("interrupted",`${n.result.message} Stored Apply outcome: ${d.result.message}`,!0):M("failed",n.result.message,!0):d.status!=="terminal"||d.result?.ok!==!0||typeof d.result.message!="string"||!d.result.message.trim()?s():M("completed",d.result.message,!0)}function h9(H,t="last_deleted_devices"){let e=Number(H[`${t}_device_count`]||0),C=Number(H[`${t}_entity_count`]||0);return e&&C?h.deletedDevicesAndEntitiesLabel:C?h.deletedEntitiesLabel:h.deletedDevicesLabel}function m9(H){return!!(H.deleted_devices_pending_confirmation&&H.deleted_devices_rollback_path)||(H.deleted_devices_pending_diff="",H.deleted_devices_pending_diff_error=""),H}function s8(H){if(!H?.length)return a`<p>${h.noDeletedDevices}</p>`;let t={area:["area",h.area,V=>V.area||""],id:["id",h.id,V=>V.id||""],"entity-id":["entity-id",h.entityId,V=>V.entity_id||""],name:["name",h.name,V=>V.recovered_name||""],device:["device","Manufacturer and Model",V=>{let L=[V.recovered_model,V.recovered_model_id].filter(Boolean).join(" / ");return[V.recovered_manufacturer,L].filter(Boolean).join(`
`)}],identifiers:["identifiers",h.identifiers,V=>(V.recovered_identifiers||[]).slice(0,3).map(L=>Array.isArray(L)?L.join(":"):String(L)).join(", ")],"original-name":["original-name",h.originalName,V=>V.original_name||""],source:["source",h.source,V=>[String(V.source_commit||"").slice(0,12),V.source_path].filter(Boolean).join(" ")]},e=["id","original-name","area","device"],C=["identifiers","name","entity-id","source"],r=(V,L)=>V.map(o=>{let[M,s]=t[o];return a`<div class=${`deleted-device-header-cell deleted-device-cell-${L} deleted-device-col-${o}`}>${s}</div>`}),i=(V,L,o)=>V.map(M=>{let[s,n,d]=t[M],p=String(d(L));return a`<div class=${`deleted-device-cell deleted-device-cell-${o} deleted-device-cell-${M} deleted-device-col-${M}`}>
          ${["id","entity-id","identifiers","source"].includes(M)?a`<code>${p}</code>`:p}
        </div>`});return a`
    <div class="table-scroll">
      <div class="deleted-devices-table">
        <div class="deleted-device-header">
          ${r(e,"primary")}
          ${r(C,"secondary")}
        </div>
        ${H.map(V=>a`<div class="deleted-device-row">
          ${i(e,V,"primary")}
          ${i(C,V,"secondary")}
        </div>`)}
      </div>
    </div>
  `}function M8(H){return H?.entity_id||H?.name||H?.id||""}function k2(H,t,e){let C=H==="device"?t===1?h.deviceEntryLabel||"device entry":h.deviceEntriesLabel||"device entries":t===1?h.entityEntryLabel||"entity entry":h.entityEntriesLabel||"entity entries";return(e?h.deletedDeviceGroupRemovedEntryCount||"{count} {entries} removed":h.deletedDeviceGroupEntryCount||"{count} {entries} to remove").replace("{count}",String(t)).replace("{entries}",C)}function Z0(H,t=""){return a`<svg class="deleted-tree-icon" data-removal-icon=${t||l} aria-hidden="true" focusable="false" viewBox="0 0 24 24"><path d=${H}></path></svg>`}function g0(H,t,e=!1){return t?.length?a`<li class="deleted-tree-node deleted-entity-group"><div class="deleted-tree-group-label">${H}</div>
    <ul class="deleted-tree-children deleted-entity-list">${t.map(C=>a`<li class="deleted-tree-node deleted-entity-leaf">
    ${e?Z0(d3,"entity"):l}<span>${M8(C)}
      ${C.association?.kind==="inferred_name"?a`<small class="deleted-entity-association">Matched by device name</small>`:l}
      ${C.association?.kind==="inferred_config_entry_identifier"?a`<small class="deleted-entity-association">Matched by config entry and identifier</small>`:l}
      ${C.association?.kind==="zigbee_ieee"?a`<small class="deleted-entity-association">Matched by Zigbee IEEE identity</small>`:l}
    </span></li>`)}</ul></li>`:l}function u9(H,t=!1){if(!H||typeof H!="object")return a`<p>${h.noDeletedDevices}</p>`;let e=H.device_groups||[],C=H.orphan_entity_groups||[];return!e.length&&!C.length?a`<p>${h.noDeletedDevices}</p>`:a`
    <div class="deleted-devices-tree">
      ${(H.warnings||[]).map(r=>a`<p class="action-hint">${r.startsWith("Native registry history source:")?"Some device names come from Git history; only marked registry entries are removed.":r}</p>`)}
      <vaadin-details class="deleted-devices-root" opened>
        <vaadin-details-summary slot="summary"><span class="deleted-tree-root-icon">${Z0(t7)}</span><span class="deleted-tree-root-label">Deleted registry entries
          <span class="deleted-device-summary-meta">${[Number.isInteger(H.counts?.deleted_devices)&&H.counts.deleted_devices>0?k2("device",H.counts.deleted_devices,t):"",Number.isInteger(H.counts?.deleted_entities)?k2("entity",H.counts.deleted_entities,t):""].filter(Boolean).join(", ")}</span></span></vaadin-details-summary>
      <ul class="deleted-tree-children deleted-device-branches">
      ${e.map(r=>{let i=r.device||{},V=r.counts||{},L=[i.manufacturer,i.model,i.model_id].filter(Boolean).join(" / "),o=[i.label||i.id||h.deletedDevicesLabel,L,i.area].filter(Boolean).join(" \xB7 "),M=Number(V.deleted_entities||0),s=Number(V.active_entities||0),n=Number.isInteger(V.deleted_devices)&&V.deleted_devices>=0,d=[];n&&V.deleted_devices>0&&d.push(k2("device",V.deleted_devices,t)),(M>0||!n)&&d.push(k2("entity",M,t)),s>0&&d.push((h.deletedDeviceGroupActiveCount||"{active} active entities").replace("{active}",String(s)));let p=d.join(", "),A=!!(i.source_commit||i.source_path),c=(i.identifiers||[]).slice(0,3).map(B=>Array.isArray(B)?B.join(":"):String(B)).join(", "),x=/^(?:[0-9A-F]{2}:){5}[0-9A-F]{2}$/.test(i.bluetooth_address||"")?`Bluetooth ${i.bluetooth_address}`:/^[0-9A-F]{2}:[0-9A-F]{2}$/.test(i.bluetooth_suffix||"")?`Bluetooth \u2026${i.bluetooth_suffix}`:"",f=r.presentation_reason||{},y=!!(r.deleted_entities?.length||r.active_entities?.length),Z=a`
          ${n&&V.deleted_devices>0?Z0(d3,"device"):l}
          <div class="deleted-device-summary-row">
            <span class="deleted-device-summary-left">
              <span class="deleted-device-summary-main">${o}</span>
              ${r.kind==="current_device"?a`<span class="deleted-device-kind">Current device (kept)</span>`:r.kind==="synthetic_group"?a`<span class="deleted-device-kind">Probable group</span>`:l}
              <span class="deleted-device-summary-meta">${p}</span>
              ${A?a`<small class="deleted-device-kind">Name from Git history; not an additional removal</small>`:l}
              ${n&&V.deleted_devices>0&&i.id?a`<small class="deleted-device-kind">Device ID in raw diff: <code>${i.id}</code></small>`:l}
            </span>
            ${c||x?a`<code class="deleted-device-summary-identifier">${[c,x].filter(Boolean).join(" \xB7 ")}</code>`:l}
          </div>`,E=a`
          ${f.kind==="previous_zigbee2mqtt_app"?a`<p class="action-hint">${(h.deletedDevicePreviousZigbee2mqttApp||"Historical presentation only: these entities are associated with previous Zigbee2MQTT App/Supervisor slug {old_slug}; current App slug is {current_slug}.").replace("{old_slug}",f.old_slug||"").replace("{current_slug}",f.current_slug||"")}</p>`:l}`,G=a`<ul class="deleted-tree-children deleted-device-children">
          ${g0(t?h.entitiesRemovedLabel||"Entity entries removed":h.entitiesToRemoveLabel||"Entities to remove",r.deleted_entities||[],!0)}
          ${g0(`${h.activeEntitiesLabel||"Active entities"} (kept)`,r.active_entities||[])}
        </ul>`;return a`
          <li class="deleted-tree-node deleted-device-node">${y?a`<vaadin-details class="deleted-device-group" opened>
            <vaadin-details-summary slot="summary">${Z}</vaadin-details-summary>
            ${G}${E}
          </vaadin-details>`:a`<div class="deleted-device-leaf">${Z}</div>
            ${f.kind==="previous_zigbee2mqtt_app"?a`<div class="deleted-device-leaf-meta">${E}</div>`:l}`}</li>
        `})}
      ${C.map(r=>{let i=a`<span class="deleted-device-summary-main">${r.label||h.deletedEntitiesLabel}</span>
          <span class="deleted-device-summary-meta">${k2("entity",Number(r.counts?.deleted_entities??r.deleted_entities?.length??0),t)}</span>`;return a`<li class="deleted-tree-node deleted-device-node">${r.deleted_entities?.length?a`<vaadin-details class="deleted-device-group orphan-entities" opened>
          <vaadin-details-summary slot="summary">${i}</vaadin-details-summary>
          <ul class="deleted-tree-children deleted-device-children">${g0(t?h.entitiesRemovedLabel||"Entity entries removed":h.entitiesToRemoveLabel||"Entities to remove",r.deleted_entities,!0)}</ul>
        </vaadin-details>`:a`<div class="deleted-orphan-leaf">${i}</div>`}</li>`})}
      </ul></vaadin-details>
    </div>
  `}var W5=class extends u{static properties={opened:{type:Boolean},diff:{type:String},diffState:{type:String}};static styles=m`
    :host { display: block; min-width: 0; max-width: 100%; margin-top: .85rem; }
    vaadin-details { border: 1px solid var(--ha-ops-border, #d0d7de); border-radius: 8px; overflow: hidden; min-width: 0; max-width: 100%; }
    vaadin-details::part(content) { min-width: 0; max-width: 100%; overflow: hidden; }
    vaadin-details-summary { width: 100%; }
    pre { box-sizing: border-box; width: 100%; max-width: 100%; min-width: 0; margin: 0; padding: .75rem; overflow-x: auto; overflow-y: auto; white-space: pre-wrap; overflow-wrap: anywhere; border-top: 1px solid var(--ha-ops-border, #d0d7de); background: var(--ha-ops-code-bg, #f6f8fa); }
    .raw-line { white-space: pre-wrap; }
    .line { display: block; min-width: 0; white-space: pre-wrap; overflow-wrap: anywhere; color: var(--ha-ops-code-text, #24292f); }
    .diff-add { color: var(--ha-ops-diff-add-text, #116329); background: var(--ha-ops-diff-add-bg, #dafbe1); }
    .diff-del { color: var(--ha-ops-diff-del-text, #82071e); background: var(--ha-ops-diff-del-bg, #ffebe9); }
    .diff-hunk { color: var(--ha-ops-diff-hunk-text, #0550ae); background: var(--ha-ops-diff-hunk-bg, #ddf4ff); }
    .diff-file, .diff-context { background: transparent; }
    [role="status"] { padding: .75rem; color: var(--ha-ops-muted-text, #57606a); }
  `;constructor(){super(),this.opened=!1,this.diff="",this.diffState="idle"}render(){return a`
      <vaadin-details .opened=${this.opened} @opened-changed=${this.onOpenedChanged}>
        <vaadin-details-summary slot="summary">${this.rawDiffLabel||h.advancedRawDiff||"Advanced raw diff"}</vaadin-details-summary>
        ${this.diffState==="loaded"?a`<pre aria-label=${this.rawDiffLabel||h.conflictDiffTitle||"Conflict diff"}>${this.preserveRaw===!0?L8(this.diff):V8(this.diff)}</pre>`:a`<div role="status">${this.diffState==="error"?this.diff:h.rawDiffLoadsOnExpand||"Raw registry diff loads only when this section is expanded."}</div>`}
      </vaadin-details>
    `}async onOpenedChanged(t){let e=!!t.detail.value;if(this.opened=e,!(!e||this.diffState==="loaded"||this.diffState==="loading")){this.diffState="loading";try{let C=await fetch("pending-deleted-devices-diff-get"),r=await C.json();if(!C.ok||!r.ok)throw new Error(r.message||"Raw diff unavailable");this.diff=r.diff||"",this.diffState="loaded"}catch(C){this.diff=C.message,this.diffState="error"}}}};customElements.define("ha-ops-pending-raw-diff",W5);var y0=class extends W5{static properties={identity:{type:String}};get rawDiffLabel(){return h.proposedRemovalRawDiff||"Proposed removal raw diff"}constructor(){super(),this.identity="",this.preserveRaw=!0}resetDiff(){this.controller?.abort(),this.controller=null,this.opened=!1,this.diff="",this.diffState="idle"}willUpdate(t){t.has("identity")&&this.resetDiff()}disconnectedCallback(){this.resetDiff(),super.disconnectedCallback()}render(){return a`<p>Proposed removal detail: exact deleted arrays become empty. Whole-file serialization-only formatting is omitted.</p>${super.render()}`}async onOpenedChanged(t){if(this.opened=!!t.detail.value,!this.opened||["loaded","loading"].includes(this.diffState)||!this.identity)return;let e=this.identity,C=new AbortController;this.controller=C,this.diffState="loading";let r=()=>this.identity===e&&this.controller===C&&this.isConnected!==!1,i=setTimeout(()=>C.abort(),12e3);try{let[V,L,o]=JSON.parse(e),M=new URLSearchParams({fingerprint:V,generated_at:L,owner:o}),s=await fetch("deleted-devices-preview-diff-get?"+M,{cache:"no-store",signal:C.signal}),n=await s.json();if(!r())return;if(!s.ok||n.ok!==!0)throw Error(n.message||"Proposed diff unavailable. Run Check again.");if(JSON.stringify([n.fingerprint,n.generated_at,n.owner])!==e||typeof n.diff!="string")throw Error("Preview changed. Run Check again.");if(new TextEncoder().encode(n.diff).byteLength>8*1024*1024)throw Error("Proposed diff is too large to display completely.");this.diff=n.diff||"No deleted entries to remove.",this.diffState="loaded"}catch(V){r()&&(this.diff=C.signal.aborted?"Proposed diff request timed out. Reopen to retry.":V.message,this.diffState="error")}finally{clearTimeout(i)}}};customElements.define("ha-ops-proposed-raw-diff",y0);function l8(H,t,e){return H?.length?a`
    <div class="table-scroll">
      <table class="retained-devices-table">
        <colgroup><col class="checkbox-col"><col><col><col><col></colgroup>
        <thead><tr>
          <th class="checkbox-col" aria-label=${h.deleteLabel}></th>
          <th>${h.identifiers}</th>
          <th>${h.name}</th>
          <th>${h.manufacturerModel}</th>
          <th>${h.retainedDiscoveryTopics}</th>
        </tr></thead>
        <tbody>
          ${H.map(C=>a`<tr>
            <td class="checkbox-col">
              <vaadin-checkbox aria-label=${`${h.deleteLabel} ${C.name||C.identity||""}`}
                .checked=${!!C.selected} ?disabled=${t}
                @change=${r=>{let i=t8(r,C.selected);e(C.identity,i)}}></vaadin-checkbox>
            </td>
            <td><code>${String(C.identifiers||"")}</code></td>
            <td>${C.name||""}</td>
            <td>${[C.manufacturer,C.model].filter(Boolean).join(" | ")}</td>
            <td><pre>${(C.retained_topics||[]).join(`
`)}</pre></td>
          </tr>`)}
        </tbody>
      </table>
    </div>
  `:a`<p>${h.noRetainedDevices}</p>`}var b0=class H extends u{static properties={localSelectionRevision:{state:!0},localSelectionError:{state:!0},previewEvidence:{attribute:!1},selectionResetState:{state:!0},selectionResetError:{state:!0},encryptionAcknowledgedIntent:{state:!0},encryptionFeedback:{state:!0},encryptionManagementError:{state:!0},encryptionIntentUncertain:{state:!0},discardConfirmation:{state:!0},guardDiscard:{attribute:!1},encryptionPaste:{state:!0},encryptionFileName:{state:!0},encryptionLoad:{state:!0},encryptionError:{state:!0},encryptionNotice:{state:!0},encryptionForm:{state:!0},encryptionValidation:{state:!0},encryptionHelpOpen:{state:!0},encryptionHelpState:{state:!0},encryptionHelpText:{state:!0},encryptionKeyBusy:{state:!0},encryptionStatus:{state:!0},encryptionImport:{state:!0},encryptionConfirm:{state:!0},encryptionExport:{state:!0},nativeWrap:{state:!0},collapsedDirectories:{state:!0},copyStatus:{state:!0},refreshState:{attribute:!1},rollbackReceipt:{attribute:!1},recoveryConfirm:{state:!0},recoveryTick:{state:!0},history:{state:!0},historyDiff:{state:!0},historySelected:{state:!0},applyReview:{state:!0},applyConfirmOpen:{state:!0},applyAck:{state:!0},applyParentsAck:{state:!0},applyBackupAck:{state:!0},applyMessage:{state:!0},saveReview:{state:!0},saveSubject:{state:!0},parentsAck:{state:!0},saveConfirmOpen:{state:!0},saveMessage:{state:!0},config:{type:Object},blocked:{type:Boolean},connection:{type:String},backendVersion:{type:String},selectedFiles:{state:!0},runCommand:{},mode:{type:String},scopeDirty:{type:Boolean},draftChanged:{attribute:!1},treeErrors:{state:!0},treeBranches:{state:!0},treeExpanded:{state:!0},treeInventory:{state:!0},treeRefreshing:{state:!0},openFiles:{state:!0},fileDetails:{state:!0},unwrappedFiles:{state:!0},draft:{state:!0},dirty:{state:!0},result:{state:!0,noAccessor:!0},error:{state:!0},pending:{state:!0},confirmOpen:{state:!0}};static styles=m`
    :host { display:block; margin: 16px 0; padding: 20px; border:1px solid var(--ha-border, #d7dce0); border-radius:12px; background:var(--ha-card-bg, white); color:var(--ha-text, #111827); overflow-wrap:anywhere;
      --vaadin-text-color: var(--ha-text, #111827); --vaadin-text-color-secondary: var(--ha-muted, #56616b);
      --vaadin-background-color: var(--ha-card-bg, white); --vaadin-background-container: var(--ha-card-bg, white);
      --vaadin-border-color: var(--ha-border, #d7dce0); --vaadin-border-color-secondary: var(--ha-border, #d7dce0);
    }
    :host([mode="structure"]) { padding:0; border:0; border-radius:0; background:transparent; }
    .configuration-card { min-width:0; padding:20px; border:1px solid var(--ha-border, #d7dce0); border-radius:12px; background:var(--ha-card-bg, white); }
    .configuration-card + .configuration-card { margin-top:16px; }
    h2 { margin-top:0; } code, pre { overflow-wrap:anywhere; } pre { white-space:pre-wrap; background:var(--ha-code-bg, #f4f6f8); color:var(--ha-text, #111827); padding:12px; overflow:auto; max-height:480px; }
    :host([mode="changes"]:not([shown])) { display:none; }
    .candidate-title{display:flex;align-items:baseline;gap:20px}.candidate-file{border-bottom:1px solid var(--ha-border,#d7dce0);min-width:0}.candidate-heading{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:4px 8px;min-width:0}.candidate-identity{display:flex;align-items:center;gap:8px;min-height:44px;min-width:200px;flex:1}.candidate-heading svg{width:20px;height:20px;fill:currentColor;flex:none}.candidate-name{font:16px/24px system-ui;user-select:text;overflow-wrap:anywhere;min-width:80px;flex:1}.new-file-label{display:inline-flex;align-items:center;gap:4px;white-space:nowrap}.candidate-tools{margin-left:auto;display:inline-flex;align-items:baseline;gap:8px;flex:none}.candidate-disclosure{width:24px;min-width:24px;height:32px;padding:0}.candidate-select::part(label){position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
    .file-row { border-top:1px solid var(--ha-border, #d7dce0); min-width:0; padding-block:4px; }
    .file-row-header, .change-columns { display:grid; grid-template-columns:minmax(0,3fr) minmax(0,2fr); gap:12px; align-items:center; }
    .change-columns { font-weight:600; padding-block:8px; }
    .file-row[hidden] { display:none; }
    .tree-name { display:flex; align-items:center; min-width:0; gap:2px; padding-inline-start:min(calc(var(--path-depth, 0) * 12px), 48px); }
    .path-cell { display:grid; grid-template-columns:28px 24px 28px minmax(0,1fr); align-items:center; min-width:0; gap:2px; padding-inline-start:min(calc(var(--path-depth, 0) * 12px), 48px); }
    .checkbox-space { width:24px; }
    .directory-properties { padding-block:2px; }
    .directory-properties .row-metadata { grid-column:4; }
    /* Keep Vaadin's native marker size and contain its enlarged input target. */
    vaadin-checkbox:not([has-label]) { margin:0; width:1lh; height:1lh; min-height:0; --vaadin-checkbox-gap:0; overflow:clip; }
    vaadin-checkbox:not([has-label])[focus-ring]::part(checkbox) { outline-offset:-2px; }
    .save-footer, .review-actions { display:flex; flex-wrap:wrap; align-items:center; gap:12px; margin-block:16px; }
    .selection-action { display:flex; flex-direction:column; align-items:flex-start; gap:4px; }
    .review-actions { flex-direction:column; align-items:flex-start; gap:4px; }
    .save-footer .selection-action { margin-inline-start:auto; }
    .save-footer > [data-testid="native-selected-count"] { flex-basis:100%; }
    .save-footer label { flex:none; }
    .save-footer vaadin-text-field { flex:1 1 24rem; width:auto; min-width:min(100%,24rem); }
    [data-testid="native-selected-count"] { white-space:nowrap; }
    .file-detail { background:var(--ha-code-bg, #f4f6f8); padding:8px 12px 12px; }
    .file-detail pre { margin:0; padding:8px 0 0; }
    .file-detail .patch-heading { justify-content:flex-end; }
    .path-copy, .tree-disclosure { flex:none; width:28px; min-width:28px; height:32px; margin:0; padding:0; }
    .path-copy svg, .tree-disclosure svg { display:block; width:20px; height:20px; fill:currentColor; }
    .copy-status code { user-select:text; white-space:pre-wrap; overflow-wrap:anywhere; }
    .file-details { min-width:0; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .file-details > * { display:inline; }
    .file-integration-label { font-weight:600; }
    .file-disclosure { flex:none; width:28px; min-width:28px; height:32px; margin:0; padding:0; }
    .file-disclosure svg { display:block; width:24px; height:24px; fill:currentColor; }
    .file-disclosure-space { flex:none; width:28px; height:32px; }
    .file-content { min-width:0; }
    .file-path, .tree-basename { display:block; min-width:0; flex:1 1 auto; user-select:text; cursor:text; white-space:pre; overflow:hidden; text-overflow:ellipsis; }
    .file-row.ineligible { color:var(--ha-muted, #56616b); }
    .file-ineligible-reason { color:var(--ha-muted, #56616b); }
    .file-row vaadin-checkbox[disabled]::part(checkbox) { background:#e9ecef; border-color:#ced4da; }
    .file-row vaadin-details { min-width:0; }
    .file-row vaadin-details-summary { overflow-wrap:anywhere; }
    .file-kind { color:var(--ha-muted, #56616b); }
    .file-detail.unwrap pre { white-space:pre; overflow-wrap:normal; }
    vaadin-grid { display:block; min-width:0; width:100%; }
    .tree-icon { width:20px; height:20px; margin-inline-end:5px; vertical-align:middle; fill:currentColor; }
    .tree-reason { overflow-wrap:anywhere; white-space:normal; }
    .folder-selection-lists, .folder-selection-content { min-width:0; max-width:100%; }
    .folder-path { display:block; white-space:pre-wrap; overflow-wrap:anywhere; font-family:ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; margin-block:4px; }
    .tree-selection-footer { margin:0; padding:16px; border:1px solid var(--ha-border,#d7dce0); border-top:0; border-radius:0 0 8px 8px; background:color-mix(in srgb,black 6%,var(--ha-card-bg,white)); min-width:0; }
    .selection-actions { display:flex; flex-wrap:wrap; gap:8px; align-items:center; justify-content:flex-end; margin-top:12px; }
    .tree-selection-footer h3 { margin-top:0; }
    .tree-selection-footer .folder-selection-lists { display:grid; grid-template-columns:minmax(0,1fr); gap:12px; }
    .tree-selection-footer p { overflow-wrap:anywhere; }
    .source-policy-help { color:var(--ha-muted, #56616b); }
    vaadin-confirm-dialog.folder-selection-dialog { --vaadin-confirm-dialog-min-width:0; --vaadin-confirm-dialog-max-width:42rem; }
    vaadin-confirm-dialog.folder-selection-dialog::part(overlay) { max-height:calc(100vh - 32px); max-height:calc(100dvh - 32px); max-width:calc(100vw - 32px); overflow:hidden; }
    vaadin-confirm-dialog.folder-selection-dialog::part(content) { min-height:0; flex:1 1 auto; overflow-y:auto; overscroll-behavior:contain; }
    vaadin-confirm-dialog.folder-selection-dialog::part(header), vaadin-confirm-dialog.folder-selection-dialog::part(footer) { flex:none; }

    .row-metadata { font-size:0.85em; overflow-wrap:anywhere; }
    .patch-heading { display:flex; align-items:center; gap:12px; font-weight:600; }
    .raw-file-patch { min-width:0; max-height:32rem; overflow:auto; white-space:pre-wrap; scrollbar-color:#748394 #e3e8ed; scrollbar-width:auto; }
    .unwrap .raw-file-patch { white-space:pre; }
    .raw-file-patch::-webkit-scrollbar { width:12px; height:12px; }
    .raw-file-patch::-webkit-scrollbar-thumb { background:#748394; border:2px solid #e3e8ed; border-radius:6px; }
    .raw-file-patch::-webkit-scrollbar-track { background:#e3e8ed; }
    .patch-line { display:block; min-height:1.3em; }
    .patch-line.added { background:#e6f4e9; color:#174b2b; }
    .patch-line.removed { background:#fce8e8; color:#6f2020; }
    .patch-line.hunk { background:#e7eff9; color:#244569; }
    .patch-line.header { color:#536273; font-weight:600; }
    .patch-line ins { background:#acf0b8; text-decoration:underline; font-weight:600; }
    .patch-line del { background:#ffbaba; text-decoration:line-through; font-weight:600; }
    @media(max-width:600px) { .file-row-header, .change-columns { gap:8px; } .path-cell, .tree-name { padding-inline-start:min(calc(var(--path-depth, 0) * 6px), 12px); } }
    .intraline .added { background:color-mix(in srgb, var(--ha-success, #43a047) 25%, transparent); text-decoration:underline; }
    .intraline .removed { background:color-mix(in srgb, var(--ha-error, #db4437) 22%, transparent); text-decoration:line-through; }
    .fragment-key { font-size:.9em; } .hunk-label { display:block; color:var(--ha-muted, #56616b); }
    .actions { display:flex; flex-wrap:wrap; gap:8px; margin:12px 0; } .folder { margin:8px 0; } .children { margin-left:20px; }
    .error { color:#a52222; } .muted { color:var(--ha-muted, #56616b); } dl { margin:8px 0; }

    .encryption-section { margin:0; } .encryption-content { padding-inline-start:0; } .encryption-heading { display:flex;align-items:center;gap:8px; } .encryption-heading h2 { margin:0; } .encryption-help-icon { width:20px;height:20px;fill:currentColor; } .encryption-publication-dialog::part(overlay) { width:min(1280px,90vw); max-width:90vw; display:flex; flex-direction:column; overflow:hidden; } .encryption-publication-dialog::part(header), .encryption-publication-dialog::part(footer) { flex:none; } .encryption-publication-dialog::part(content) { flex:1; min-height:0; overflow:auto; } .encryption-publication-review { width:100%; min-width:0; overflow-wrap:anywhere; } .encryption-publication-review li + li { margin-block-start:1lh; } .encryption-checkbox-reason { display:inline-flex; align-items:center; } .encryption-checkbox-reason:focus-visible { outline:2px solid var(--ha-primary,#039be5); outline-offset:2px; } .encryption-checkbox-reason vaadin-checkbox[disabled]::part(checkbox) { background:#e5e7eb; border-color:#d1d5db; color:#6b7280; } .encryption-reason-popover::part(content) { max-width:min(24rem,calc(100vw - 32px)); padding:8px 12px; overflow-wrap:anywhere; } .encryption-key-id { overflow-wrap:anywhere; min-width:0; } .encryption-key-row { display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1fr); align-items:center; gap:16px; } .encryption-key-row .actions { align-items:center; } @media(max-width:600px) { .encryption-key-row { grid-template-columns:minmax(0,1fr); gap:0; } } .encryption-help-popover::part(overlay) { border:1px solid var(--ha-border, #d7dce0); border-radius:8px; background:var(--ha-card-bg, white); color:var(--ha-text, #111827); box-shadow:0 4px 18px #0003; max-width:calc(100vw - 24px); max-height:calc(100dvh - 24px); overflow:hidden; } .encryption-help-popover::part(content) { display:flex; flex-direction:column; padding:0; overflow:hidden; } .encryption-help-panel { display:flex; flex-direction:column; flex:1; min-height:0; max-height:min(640px, calc(100dvh - 48px)); min-width:0; background:color-mix(in srgb, var(--ha-info, #039be5) 4%, var(--ha-card-bg, white)); } .encryption-help-header { display:flex; align-items:center; justify-content:space-between; gap:12px; padding:12px 16px; border-bottom:1px solid var(--ha-border, #d7dce0); flex:none; } .encryption-help-header h2 { font-size:1.1rem; margin:0; } .encryption-help-body { padding:0 16px 12px; overflow-y:auto; overscroll-behavior:contain; min-height:0; } .encryption-help-body h3 { font-size:1rem; margin-bottom:.4rem; } .encryption-help-body p { line-height:1.5; } .encryption-content vaadin-text-area { width:100%; }
    .storage-user-check { margin:16px 0;padding:16px;border:2px solid #c2410c;border-radius:8px;background:#ffedd5;color:#7c2d12; }
    .storage-user-check h3 { margin-top:0; }
`;constructor(){super(),this.history=null,this.historyDiff=null,this.historySelected=new Set,this.config={},this.draft={include:[],exclude:[]},this.dirty=!1,this.result=null,this.error="",this.pending=!1,this.confirmOpen=!1,this.displayEpoch=0,this.nativeDrafts=new Map,this.nativeWrap=!0,this.applyReview=null,this.applyConfirmOpen=!1,this.applyAck=!1,this.applyParentsAck=!1,this.applyBackupAck=!1,this.applyMessage="",this.saveReview=null,this.saveSubject="Save selected Home Assistant changes",this.parentsAck=!1,this.cancelSaveConfirmation(),this.saveMessage="",this.mode="changes",this.discardConfirmation=null,this.encryptionPaste="",this.encryptionFileName="",this.encryptionLoad="idle",this.encryptionError="",this.encryptionNotice="",this.encryptionForm=!1,this.encryptionValidation=null,this.encryptionHelpOpen=!1,this.encryptionHelpState="idle",this.encryptionHelpText="",this.encryptionManagementError="",this.encryptionIntentUncertain=!1,this.encryptionAcknowledgedIntent=null,this.encryptionEpoch=0,this.encryptionInputEpoch=0,this.encryptionHelpEpoch=0,this.encryptionKeyBusy=!1,this.encryptionOwner=null,this.encryptionRequests=new Set,this.encryptionStatus=null,this.encryptionImport="",this.encryptionConfirm=null,this.encryptedPaths=new Set,this.localSelectionRevision=0,this.localSelectionError="",this.localPlaintext=new Set,this.localEncryption=new Map,this.scopeDirty=!1,this.selectionResetState="idle",this.selectionResetError="",this.treeErrors=new Map,this.treeEpoch=0,this.treeQueue=Promise.resolve(),H.diffRegionSequence=(H.diffRegionSequence||0)+1,this.diffRegionPrefix=`native-diff-${H.diffRegionSequence}`,this.nativeReadStatuses=new WeakMap,this.treeBranches=new Map,this.treeExpanded=new Set,this.treeInventory=null,this.treeRefreshing=!1,this.treeExtents=new Map}get result(){return this._result}set result(t){let e=this._result;if(e!==t)for(let C of this.renderRoot?.querySelectorAll?.("ha-ops-cm6-prototype")||[])this.cancelFile(C.snapshot.path);e!==t&&this.cancelDiscardConfirmation(),this._result=t;for(let C of t?.patches||[])(C.encrypted||C.intended_encrypt||C.path==="homeassistant/.storage/core.config_entries")&&this.encryptedPaths?.add(C.path);if(e!==t){this.applyReview=null,this.applyConfirmOpen=!1,this.saveReview=null,this.cancelSaveConfirmation();for(let C of this.fileDetails?.values()||[])C.request?.controller?.abort();this.collapsedDirectories=new Set,this.copySequence=(this.copySequence||0)+1,this.copyStatus=null,this.selectedFiles=new Set,this.openFiles=new Set,this.fileDetails=new Map,this.unwrappedFiles=new Set,this.detailQueue=Promise.resolve(),this.publishEncryptionRows(t),this.requestUpdate?.("result",e)}}invalidateReview(){this.displayEpoch++,this.applyAck=!1,this.applyParentsAck=!1,this.applyBackupAck=!1,this.parentsAck=!1,this.applyReview=null,this.applyConfirmOpen=!1,this.saveReview=null,this.cancelSaveConfirmation()}invalidateResult(){this.cancelDiscardConfirmation();for(let t of this.renderRoot?.querySelectorAll?.("ha-ops-cm6-prototype")||[])this.cancelFile(t.snapshot.path);this.history=null,this.historyDiff=null,this.historySelected=new Set,this.applyAck=!1,this.applyParentsAck=!1,this.applyBackupAck=!1,this.applyReview=null,this.applyConfirmOpen=!1,this.result=null,this.saveReview=null,this.cancelSaveConfirmation(),this.selectedFiles=new Set,this.displayEpoch++}connectedCallback(){super.connectedCallback?.(),this.encryptionLocked=t=>{let e=t?.detail?.retainStatus?{status:this.encryptionStatus,load:this.encryptionLoad}:null,C=!!(t?.detail?.selectionChanged&&t.detail.origin===this&&t.detail.preserveForm);this.resetEncryptionContext(C),this.invalidateEncryptedViews(C),e&&(this.encryptionStatus=e.status,this.encryptionLoad=e.load),t?.detail?.selectionChanged||(this.encryptionLoad="error",this.encryptionError="Encryption authorization unavailable. Reopen Home Assistant or retry loading keys.")},this.encryptionStateChanged=t=>this.syncEncryptionRows(t.detail.rows,t.detail.source,t.detail.complete),globalThis.addEventListener?.("ha-ops-encryption-state",this.encryptionStateChanged),globalThis.addEventListener?.("ha-ops-encryption-lock",this.encryptionLocked),this.beforeNativeUnload=t=>{this.clearEncryptionInput(),this.warnNativeUnload(t)},globalThis.addEventListener?.("beforeunload",this.beforeNativeUnload),this.invalidateResult(),this.recoveryTimer=setInterval(()=>{this.recoveryTick=performance.now(),this.config?.apply_operation?.lifecycle&&this.refreshRecoveryStatus()},1e3)}invalidateEncryptedViews(t=!1){this.invalidateResult();for(let e of this.nativeDrafts.keys())try{this.encryptedPaths.has(JSON.parse(e)[1])&&this.nativeDrafts.delete(e)}catch{}t||this.clearEncryptionInput(),this.encryptionConfirm=null,this.resetTreeReads(),this.treeBranches=new Map([...this.treeBranches].map(([e,C])=>[e,{...C,items:C.items.map(r=>r.encrypted?{...r,decrypted:!1}:r)}]))}syncEncryptionRows(t,e,C=!1){if(!Array.isArray(t)||this.config?.source&&e!==this.config.source)return;let r=new Map(t.filter(i=>i&&typeof i.path=="string").map(i=>[i.path,i]));this.treeBranches=new Map([...this.treeBranches].map(([i,V])=>[i,{...V,items:V.items.map(L=>{let o=r.get(L.path)||(C&&L.kind==="file"?{}:null);return o?{...L,encrypted:!!o.encrypted,decrypted:!!o.decrypted,intended_encrypt:!!o.intended_encrypt,encryption_pending:!!o.encryption_pending,...Object.hasOwn(o,"encryption_eligible")?{encryption_eligible:o.encryption_eligible,encryption_reason:o.encryption_reason,encryption_code:o.encryption_code,tracking_eligible:o.encryption_eligible,tracking_reason:o.encryption_reason,tracking_refused:["ignored","unsafe","kind"].includes(o.encryption_code),ignored:o.ignored===!0,ignore_source:o.ignored===!0?o.ignore_source:null,ignore_code:o.ignore_code,ignore_reason:o.ignore_reason}:{}}:L})}]))}publishEncryptionRows(t){if(!Array.isArray(t?.patches))return;let e=t.patches.filter(C=>C.encrypted||C.intended_encrypt||C.encryption_pending).map(C=>({path:C.path,encrypted:C.encrypted,decrypted:C.decrypted,intended_encrypt:C.intended_encrypt,encryption_pending:C.encryption_pending}));e.length&&(this.syncEncryptionRows(e,t.source),globalThis.dispatchEvent&&globalThis.dispatchEvent(new CustomEvent("ha-ops-encryption-state",{detail:{source:t.source,rows:e}})))}async refreshRecoveryStatus(){if(!(this.recoveryRefreshing||!["connected","http"].includes(this.connection))&&!(this.lastRecoveryRefresh&&performance.now()-this.lastRecoveryRefresh<3e3)){this.lastRecoveryRefresh=performance.now(),this.recoveryRefreshing=!0;try{await this.refreshState?.()}finally{this.recoveryRefreshing=!1}}}recoveryRemaining(t){let e=t?.recovery_status?.remaining??300;return Math.max(0,e-Math.floor(Math.max(0,performance.now()-(this.recoveryReceived||performance.now()))/1e3))}recoveryDeadline(t){let e=new Date(t?.lifecycle?.deadline*1e3);return Number.isFinite(e.getTime())?e.toISOString():"unavailable"}disconnectedCallback(){this.resetEncryptionContext(),globalThis.removeEventListener?.("ha-ops-encryption-lock",this.encryptionLocked),globalThis.removeEventListener?.("ha-ops-encryption-state",this.encryptionStateChanged),this.invalidateEncryptedViews(),globalThis.removeEventListener?.("beforeunload",this.beforeNativeUnload),this.recoveryAction=null,this.storageConfirmation=null,this.storageLifecycleConfirmation=null,clearInterval(this.recoveryTimer),this.recoveryConfirm=null,this.invalidateResult(),this.resetTreeReads(),super.disconnectedCallback?.()}fileChoiceBlocked(){return this.blocked||this.pending||!["connected","http"].includes(this.connection)||!this.result}toggleFile(t,e,C){let r=this.result?.patches?.some(V=>V.path===t&&V.eligible!==!1);if(!r&&this.selectedFiles.has(t)&&(this.selectedFiles=new Set([...this.selectedFiles].filter(V=>V!==t))),this.fileChoiceBlocked()||!r){C&&(C.checked=this.selectedFiles.has(t));return}let i=new Set(this.selectedFiles);e?i.add(t):i.delete(t),this.selectedFiles=i,this.invalidateReview(),C&&(C.checked=i.has(t))}rowMetadataText(t){return!["file","directory"].includes(t?.before?.kind)||t.before.kind!==t?.after?.kind?"":[["uid","UID"],["gid","GID"],["mode","Mode"]].filter(([e])=>{let C=r=>e==="mode"?typeof r=="string"&&/^[0-7]{4}$/.test(r):Number.isSafeInteger(r)&&r>=0;return C(t.before[e])&&C(t.after[e])&&t.before[e]!==t.after[e]}).map(([e,C])=>`${C} ${t.before[e]} \u2192 ${t.after[e]}`).join(" \u2022 ")}fileRegionId(t){return`${this.diffRegionPrefix}-${Array.from(t,e=>e.codePointAt(0).toString(16)).join("-")}`}contentCapable(t){return t?.eligible!==!1&&t?.entry_kind!=="directory"&&t?.kind!=="metadata"}fileLabel(t){return/^homeassistant\/\.storage\/ble_esl\.[A-Z0-9]{26}\.images$/.test(t)?"BLE ESL images":""}freshFilePreview(t,e){if(!(this.result!==t||this.displayEpoch!==e||this.fileChoiceBlocked()||this.isConnected===!1))return this.act("native_preview",{direction:t.intent})}changeTreeRows(){let t=new Map;for(let r of this.result?.patches||[]){let i=t,V="",L=r.path.split("/");L.forEach((o,M)=>{V=M?`${V}/${o}`:o;let s=i.get(o);s||(s={path:V,name:o,depth:M,children:new Map,patch:null},i.set(o,s)),M===L.length-1&&(s.patch=r),i=s.children})}let e=[],C=(r,i=!1)=>{for(let V of r.values())e.push({...V,hidden:i}),C(V.children,i||this.collapsedDirectories.has(V.path))};return C(t),e}toggleChangeDirectory(t){let e=new Set(this.collapsedDirectories);e.has(t)?e.delete(t):e.add(t),this.collapsedDirectories=e}async copyPath(t){let e=this.copySequence=(this.copySequence||0)+1;this.copyStatus={path:t,state:"pending"};try{if(typeof globalThis.navigator?.clipboard?.writeText!="function")throw new Error("Clipboard unavailable");await globalThis.navigator.clipboard.writeText(t),e===this.copySequence&&this.isConnected!==!1&&(this.copyStatus={path:t,state:"success"})}catch{e===this.copySequence&&this.isConnected!==!1&&(this.copyStatus={path:t,state:"failure"})}}copyStatusTemplate(){let t=this.copyStatus;return a`<div class="copy-status" role="status" aria-live="polite" aria-atomic="true">${t?t.state==="pending"?a`Copying full path…`:t.state==="success"?a`Path copied.`:a`Could not copy. Select and copy the full path manually: <code>${t.path}</code>`:l}</div>`}fileRows(){return(this.result?.patches||[]).map(t=>{let{path:e,eligible:C=!0,reason:r="",entry_kind:i="file"}=t,V=this.fileDetails.get(e),L=this.selectedFiles.has(e),o=this.openFiles.has(e),M=this.contentCapable(t),s=i==="directory";return a`<section class="candidate-file" data-file-path=${e}>
        <div class="candidate-heading"><div class="candidate-identity">
          <vaadin-checkbox class="candidate-select" label=${`Select ${e}`} .checked=${p2(L)} ?disabled=${this.fileChoiceBlocked()||!C} @change=${n=>this.toggleFile(e,n.target.checked,n.target)}></vaadin-checkbox>
          <vaadin-button class="candidate-disclosure" theme="icon tertiary" aria-label=${`${o?"Collapse":"Expand"} ${e}`} aria-expanded=${String(o)} aria-controls=${this.fileRegionId(e)} ?disabled=${!M||this.fileChoiceBlocked()} @click=${()=>this.expandFile(e,!o)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d=${o?a3:n3}></path></svg></vaadin-button>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d=${s?M3:t.kind==="added"?i7:["modified","metadata"].includes(t.kind)?C7:s3}></path></svg><span class="candidate-name" title=${e}>${e}</span>${t.encrypted?this.encryptionIcon(t):l}${!s&&t.kind==="added"?a`<span class="new-file-label"><svg viewBox="0 0 24 24" aria-hidden="true"><path d=${V7}></path></svg>New file</span>`:l}
        </div>${M?a`<div class="candidate-tools"><vaadin-checkbox label="Wrap Lines" .checked=${this.nativeWrap} @checked-changed=${n=>{this.nativeWrap=n.detail.value;for(let d of this.renderRoot.querySelectorAll("ha-ops-cm6-prototype"))d.setWrap(this.nativeWrap)}}></vaadin-checkbox><vaadin-button theme="secondary" ?disabled=${!o||this.fileChoiceBlocked()} @click=${()=>V?.snapshot?this.nativeEditor(e)?.reloadFile():this.loadFile(e,!0)}>Reload File</vaadin-button></div>`:l}</div>
        ${C?l:a`<p>${r}</p>`}${this.rowMetadataText(t.metadata)?a`<p>${this.rowMetadataText(t.metadata)}</p>`:l}
        ${o&&M?a`<div class="file-content" id=${this.fileRegionId(e)} role="region" aria-label=${`Diff for ${e}`}>${V?.snapshot?this.nativeEditorTemplate(e,V):V?.file?a`${this.nativeDrafts.has(this.nativeDraftKey(e))?a`<p role="alert">Cached Result preserved. This file cannot use whole-file fallback; unselect it or reopen a compatible Preview.</p>`:l}<p>Whole-file selection: ${V.cm6Reason||"CM6 is unavailable for this file."}</p>${this.fileDetailTemplate(V.file)}`:V?.error?a`<p role="alert">${V.error}</p><vaadin-button theme="secondary" @click=${()=>this.loadFile(e,!0)}>Retry file</vaadin-button>`:a`<p role="status">Loading file…</p>`}</div>`:l}
      </section>`})}warnNativeUnload(t){([...this.renderRoot?.querySelectorAll?.("ha-ops-cm6-prototype")||[]].some(r=>r.session?.dirty)||[...this.nativeDrafts.values()].some(r=>r.session?.dirty))&&(t.preventDefault(),t.returnValue="")}nativeDraftKey(t,e=this.result?.intent){return JSON.stringify([e,t])}nativeDirection(){return this.result?.intent==="save"?"ha-to-git":"git-to-ha"}nativeEditor(t){return[...this.renderRoot?.querySelectorAll?.("ha-ops-cm6-prototype")||[]].find(e=>e.snapshot?.path===t)}closeOtherNativeEditors(t){let e=[];for(let C of this.renderRoot?.querySelectorAll?.("ha-ops-cm6-prototype")||[])C.snapshot.path!==t&&(this.cancelFile(C.snapshot.path),e.push(C.snapshot.path));e.length&&(this.openFiles=new Set([...this.openFiles].filter(C=>!e.includes(C))))}nativeEditorTemplate(t,e){return a`      <ha-ops-cm6-prototype .base=${U()} .snapshot=${e.snapshot} .fileMode=${!0}
        .direction=${this.nativeDirection()} .restored=${this.nativeDrafts.get(this.nativeDraftKey(t))} .wrapLines=${this.nativeWrap}
        .nativeRead=${async C=>{let r=new URL("native-reload-file",U());r.search=new URLSearchParams({ticket:this.result.ticket,direction:this.result.intent,path:t});let i=await fetch(r,{signal:C,cache:"no-store"}),V=await i.json();if(!i.ok||!V.ok||!V.snapshot)throw Error(V.message||V.cm6_reason||"File reload unavailable");if(V.snapshot.path!==t||V.snapshot.ticket!==this.result.ticket||V.snapshot.direction!==this.result.intent)throw Error("Reload does not match this file and direction.");let{validateNativeSnapshot:L}=await import(new URL("assets/cm6-prototype.js",U()).href);return L(V.snapshot,this.nativeDirection()),V.snapshot}} @result-mutated=${C=>this.nativeResultMutated(t,C)} @native-file-loaded=${C=>this.nativeSnapshotLoaded(t,C.detail)} @candidate-changed=${()=>this.nativeCandidateChanged()}></ha-ops-cm6-prototype>`}nativeResultMutated(t,e){let C=e.detail,r=this.nativeEditor(t),i=r?.session;!C||!i||e.target!==r||C.actor!==r||r.isConnected===!1||C.session!==i||C.revision!==i.revision||C.path!==t||C.identity!==i.snapshot.identity||i.snapshot.ticket!==this.result?.ticket||C.direction!==this.nativeDirection()||i.direction!==this.nativeDirection()||this.fileChoiceBlocked()||!["include","include-all","change"].includes(C.intent)||!this.result.patches.some(V=>V.path===t&&V.eligible!==!1)||(this.nativeMutationRevisions||=new WeakMap,!((this.nativeMutationRevisions.get(i)??-1)>=C.revision)&&(this.nativeMutationRevisions.set(i,C.revision),i.dirty?(C.intent==="include"||C.intent==="include-all")&&this.toggleFile(t,!0):this.toggleFile(t,!1)))}nativeSnapshotLoaded(t,e){let C=this.fileDetails.get(t);!C||e.path!==t||e.ticket!==this.result?.ticket||e.direction!==this.result?.intent||(this.fileDetails=new Map(this.fileDetails).set(t,{...C,snapshot:e}),this.nativeCandidateChanged())}nativeCandidateChanged(){for(let t of this.renderRoot?.querySelectorAll?.("ha-ops-cm6-prototype")||[])t.session&&this.nativeDrafts.delete(this.nativeDraftKey(t.snapshot.path));this.invalidateReview()}captureCandidates(){let t=[];for(let C of this.selectedFiles){let r=this.fileDetails.get(C),i=this.nativeDrafts.get(this.nativeDraftKey(C));if(i?.session&&!r?.snapshot)throw Error(`Cached Result for ${C} cannot use whole-file fallback. Unselect it or reopen a compatible Preview; the draft is preserved.`);if(r?.snapshot){let V=this.nativeEditor(C),L=V?.session||i?.session;if(L&&L.direction!==this.nativeDirection())throw Error("Result direction does not match the current Changes direction. Reopen this file.");if(V?.session)t.push(V.captureCandidate());else if(i?.candidate&&i.candidate.identity===r.snapshot.identity)t.push(i.candidate);else throw Error("Open the selected file and wait for Result before continuing.")}else if(this.result?.patches.some(V=>V.path===C&&["modified","added"].includes(V.kind)&&(/^homeassistant\/.*\.(yaml|yml|json)$/.test(C)||C.startsWith("homeassistant/.storage/")))&&!r?.file)throw Error("Open the selected file and wait for its content eligibility.")}if(t.reduce((C,r)=>C+new TextEncoder().encode(r.result).length,0)>64*1024*1024)throw Error("Selected Results exceed the 64MiB native review budget; choose fewer files.");return t}candidateSelectionIdentity(){try{return JSON.stringify([[...this.selectedFiles].sort(),this.captureCandidates()])}catch{return null}}patchPresentation(t){let e=-1;for(let n=0;n<5e3&&(e=t.patch.indexOf(`
`,e+1),!(e<0));n++)if(n===4999)return{lines:[],eof:[],highlighted:!1,raw:t.patch,limited:!0};let C=(t.patch||"").split(`
`);C.at(-1)===""&&C.pop();let r=new Map;if(t.patch.length<=256*1024&&t.intraline?.status==="available")for(let n of t.intraline.hunks){let d=[],p=[],A=[],c=[],x=!1,f=!1;for(let y of n.runs)y.kind==="newline"?(x&&d.push(A),f&&p.push(c),A=[],c=[],x=f=!1):(y.kind!=="added"&&(A.push(y),x=!0),y.kind!=="removed"&&(c.push(y),f=!0));r.set(n.label,{old:d,next:p,oi:0,ni:0})}let i=null,V=null,L=null,o=!1,M=new Set,s=[];for(let n of C){let d=/^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@(?: .*)?$/.exec(n);if(d){i=r.get(n),V=[Number(d[2]??1),Number(d[4]??1)],L=null,s.push({text:n,kind:"hunk"});continue}if(n==="\\ No newline at end of file"&&V&&L){(L==="-"||L===" ")&&M.add("Before"),(L==="+"||L===" ")&&M.add("After"),L=null;continue}let p=n[0];if(V&&V.some(A=>A>0)&&[" ","+","-"].includes(p)){let A=p!=="+",c=p!=="-";A&&V[0]--,c&&V[1]--,V.some(f=>f<0)&&(V=null,i=null);let x;if(i){let f=A?i.old[i.oi++]:null,y=c?i.next[i.ni++]:null,Z=E=>E&&E.map(G=>G.text).join("")===n.slice(1);(!A||Z(f))&&(!c||Z(y))?x=p===" "?void 0:p==="-"?f:y:i=null}x?.some(f=>f.kind!=="context")&&(o=!0),s.push({text:n,kind:p==="+"?"added":p==="-"?"removed":"context",runs:x}),L=V?p:null}else s.push({text:n,kind:"header"}),L=null,V=null,i=null}return{lines:s,eof:[...M],highlighted:o}}fileDetailTemplate(t){let e=this.unwrappedFiles.has(t.path),C=this.patchPresentation(t),r=C.eof.length===2?"The old and new versions have no final newline.":C.eof.includes("Before")?"The old version has no final newline.":"The new version has no final newline.";return a`<div class=${e?"file-detail unwrap":"file-detail"}>
      <div class="patch-heading"><vaadin-button theme="secondary small" @click=${()=>this.wrapFile(t.path,e)}>${e?"Wrap Lines":"Unwrap Lines"}</vaadin-button></div>
      ${t.patch&&!C.highlighted?a`<p class="muted">${C.limited?"Detailed highlighting is unavailable for this many lines; the exact Git patch is shown as plain text.":t.patch.length>256*1024?"Detailed highlighting is unavailable for this large change.":"Detailed highlighting is unavailable for this change; line colors show the Git patch."}</p>`:l}
      ${C.eof.length?a`<p class="eof-note">${r}</p>`:l}
      <pre class="raw-file-patch" tabindex="0" aria-label="Git patch, scroll horizontally and vertically"><code>${C.raw||(C.lines.length?C.lines.map(i=>a`<span class=${`patch-line ${i.kind}`} aria-label=${i.kind==="added"?"Added line":i.kind==="removed"?"Removed line":l}>${i.runs?a`${i.text[0]}${i.runs.map(V=>V.kind==="added"?a`<ins>${V.text}</ins>`:V.kind==="removed"?a`<del>${V.text}</del>`:V.text)}`:i.text||" "}</span>`):"No content patch.")}</code></pre>
    </div>`}encryptedEditor(t){return this.encryptedPaths.has(t)||this.fileDetails.get(t)?.encrypted||this.result?.patches?.some(e=>e.path===t&&e.encrypted)}editorGuardToken(t){let e=t.session,C=e?.resetToken?.()||{};return{actor:t,session:e,revision:e?.revision,identity:C.identity??t.snapshot?.identity,latest:C.latest??e?.latestSnapshot?.identity,direction:e?.direction??t.direction,generation:t.generation}}encryptedEditorTokens(t){let e=t&&new Set(t);return[...this.renderRoot?.querySelectorAll?.("ha-ops-cm6-prototype")||[]].filter(C=>(!e||e.has(C.snapshot?.path))&&this.encryptedEditor(C.snapshot?.path)).map(C=>this.editorGuardToken(C))}editorGuardCurrent(t){let e=this.nativeEditor(t.actor.snapshot?.path),C=this.editorGuardToken(t.actor);return e===t.actor&&["session","revision","identity","latest","direction","generation"].every(r=>C[r]===t[r])}discardStateIdentity(){return JSON.stringify([[...this.openFiles].sort(),[...this.selectedFiles].sort(),this.draft,this.config?.selection,this.config?.source,this.config?.prepared,this.config?.confirmed,this.config?.error,this.backendVersion,this.connection])}requestVoluntaryDiscard(t,e,C,r=()=>!0){if(this.discardConfirmation||!r())return!1;let i=this.encryptedEditorTokens(e).filter(L=>L.session?.dirty||L.session?.conflict);if(!i.length)return C();let V=globalThis.document?.activeElement;for(;V?.shadowRoot?.activeElement;)V=V.shadowRoot.activeElement;return new Promise(L=>{this.discardConfirmation={descriptor:Object.freeze({...t}),actors:i,perform:C,valid:r,resolve:L,focus:V,result:this.result,ticket:this.result?.ticket,intent:this.result?.intent,source:this.config?.source,epoch:this.displayEpoch,auth:this.encryptionEpoch,state:this.discardStateIdentity()}})}discardConfirmationCurrent(t){return!!t&&t===this.discardConfirmation&&this.isConnected!==!1&&!this.pending&&!this.blocked&&(!this.scopeDirty||t.descriptor?.kind==="selection-reset")&&t.result===this.result&&t.ticket===this.result?.ticket&&t.intent===this.result?.intent&&t.epoch===this.displayEpoch&&t.auth===this.encryptionEpoch&&t.source===this.config?.source&&t.state===this.discardStateIdentity()&&t.valid()&&t.actors.every(e=>this.editorGuardCurrent(e))}cancelDiscardConfirmation(t=this.discardConfirmation){if(!t||t!==this.discardConfirmation)return;this.discardConfirmation=null;let e=t.focus;t.actors=[],t.perform=null,t.valid=null,t.focus=null,t.resolve(!1),e?.focus?.()}confirmDiscardTransition(t){if(!this.discardConfirmationCurrent(t)){t===this.discardConfirmation&&(this.cancelDiscardConfirmation(t),this.error="Result or action changed. Choose the action again.");return}this.discardConfirmation=null;let e=new Set(t.actors.map(r=>r.actor.snapshot.path)),C=t.perform;t.actors=[],t.perform=null,t.valid=null,t.focus=null;for(let r of e)this.cancelFile(r);this.selectedFiles=new Set([...this.selectedFiles].filter(r=>!e.has(r))),this.invalidateReview();try{t.resolve(C())}catch(r){this.error=r.message,t.resolve(!1)}}discardTemplate(){let t=this.discardConfirmation;return t?V3([t],e=>e,e=>a`<vaadin-confirm-dialog header="Discard Edited Encrypted Results?" .opened=${!0}
      confirm-theme="warning" cancel-theme="secondary" reject-theme="secondary" confirm-text="Discard Changes" cancel-text="Cancel" cancel-button-visible
      @confirm=${()=>this.confirmDiscardTransition(e)} @cancel=${()=>this.cancelDiscardConfirmation(e)} @closed=${()=>this.cancelDiscardConfirmation(e)}>
      The edited encrypted Results and their Undo and Redo history will be discarded. These files will be unselected. Cancel keeps your current work.
    </vaadin-confirm-dialog>`):l}guardVoluntaryAction(t,e,C=()=>!0){return this.guardDiscard?this.guardDiscard(t,e,C):this.requestVoluntaryDiscard(t,null,e,C)}expandFile(t,e,C=!1){if(!this.result||this.openFiles.has(t)===e||!this.result.patches.some(i=>i.path===t&&this.contentCapable(i)))return;if(!C){let i=this.result,V=this.discardStateIdentity();return this.requestVoluntaryDiscard({kind:"file",path:t,open:e},e?[...this.openFiles].filter(L=>L!==t):[t],()=>this.expandFile(t,e,!0),()=>this.result===i&&V===this.discardStateIdentity())}if(e)for(let i of[...this.openFiles])i!==t&&(this.cancelFile(i),this.openFiles.delete(i));let r=new Set(this.openFiles);e?r.add(t):r.delete(t),this.openFiles=r,e?this.loadFile(t):this.cancelFile(t)}expandAllFiles(t,e=!1){if(!this.result||this.fileChoiceBlocked())return;if(!e){let r=this.result,i=this.discardStateIdentity();return this.requestVoluntaryDiscard({kind:"bulk-files",open:t},null,()=>this.expandAllFiles(t,!0),()=>this.result===r&&i===this.discardStateIdentity())}this.collapsedDirectories=new Set(t?[]:this.changeTreeRows().filter(r=>r.children.size>0||!r.patch||r.patch.entry_kind==="directory").map(r=>r.path));let C=this.result.patches.filter(r=>this.contentCapable(r)).map(r=>r.path);if(this.openFiles=new Set(t?C:[]),t)for(let r of C)this.loadFile(r);else for(let r of C)this.cancelFile(r)}selectAllFiles(t){this.fileChoiceBlocked()||(this.selectedFiles=new Set(t?this.result.patches.filter(e=>e.eligible!==!1).map(e=>e.path):[]),this.applyReview=null,this.applyConfirmOpen=!1,this.saveReview=null,this.cancelSaveConfirmation())}wrapFile(t,e){let C=new Set(this.unwrappedFiles);e?C.delete(t):C.add(t),this.unwrappedFiles=C}cancelFile(t){let e=this.nativeEditor(t),C=this.fileDetails.get(t);if(this.encryptedPaths.has(t)||C?.encrypted||this.result?.patches?.some(V=>V.path===t&&V.encrypted)){C?.request?.controller?.abort(),e?.remove();let V=new Map(this.fileDetails);V.delete(t),this.fileDetails=V;for(let L of this.nativeDrafts.keys())try{JSON.parse(L)[1]===t&&this.nativeDrafts.delete(L)}catch{}this.displayEpoch++;return}if(C?.snapshot&&e?.session){let V;try{V=e.captureCandidate()}catch{}let L=e.suspend();L.candidate=V,this.nativeDrafts.set(this.nativeDraftKey(t),L),e.remove();return}if(C?.snapshot)return;this.fileDetails.get(t)?.request?.controller?.abort();let i=new Map(this.fileDetails);i.delete(t),this.fileDetails=i}responseObject(t){return t!==null&&typeof t=="object"&&!Array.isArray(t)&&[Object.prototype,null].includes(Object.getPrototypeOf(t))}safeResponseMessage(t){if(typeof t!="string")return"";let e=t.replace(/[\u0000-\u001f\u007f]/g," ").trim();return/https?:\/\/|[?&](?:access_token|token|key|authorization|auth|code)=|bearer\s|<!|<\/?[a-z][^>]*>|^[{[]/i.test(e)?"":e.slice(0,512)}invalidNativeResponse(t,e){return`Invalid ${t} response${e?` (HTTP ${e})`:""}. ${t==="folder"?"Retry loading this branch.":"Retry this file."}`}async readNativeJson(t,e,C,r="legacy"){let{signal:i}=e;if(i.aborted)throw Error(C);let V,L=new Promise((M,s)=>{V=()=>s(Error(C))});i.addEventListener("abort",V,{once:!0});let o=setTimeout(()=>e.abort(),12e3);try{let M=(async()=>{let s,n=r==="folder"?"Retry loading this branch.":"Retry this file.";try{s=await fetch(t,{cache:"no-store",signal:i})}catch(x){throw r!=="diff"?x:Error(i.aborted?C:`No response from the server. ${n}`)}if([401,403].includes(s.status)&&globalThis.dispatchEvent?.(new CustomEvent("ha-ops-encryption-lock")),r!=="diff"){let x=await s.json();if(!s.ok||!x.ok)throw Error(x.message||C);return x}let d=Number.isInteger(s.status)&&s.status>=100&&s.status<=599?s.status:null,p=d?`HTTP ${d}: `:"",A=s.headers?.get?.("content-type")?.split(";")[0].trim().toLowerCase();if(A&&A!=="application/json"&&!/^application\/[a-z0-9.+-]+\+json$/.test(A))throw Error(`${p}The server returned a non-JSON response. ${n}`);let c;try{c=await s.json()}catch{throw Error(i.aborted?C:s.ok?this.invalidNativeResponse(r,d):`${p}The server returned invalid JSON. ${n}`)}if(!this.responseObject(c)||typeof c.ok!="boolean")throw Error(this.invalidNativeResponse(r,d));if(!s.ok||c.ok!==!0){let x=Error(p+(this.safeResponseMessage(c.message)||`The server refused the request. ${n}`));throw x.stale=d===409&&c.message==="Preview is stale; run a fresh Preview.",x}return this.nativeReadStatuses.set(c,d),c})();return await Promise.race([M,L])}finally{clearTimeout(o),i.removeEventListener("abort",V)}}validateFileResponse(t){let e=t.file,C=()=>{throw Error(this.invalidNativeResponse("diff",this.nativeReadStatuses.get(t)))},r=L=>L==null||this.responseObject(L)&&Number.isSafeInteger(L.uid)&&L.uid>=0&&Number.isSafeInteger(L.gid)&&L.gid>=0&&typeof L.mode=="string"&&/^[0-7]{4}$/.test(L.mode),i=L=>this.responseObject(L)&&r(L.before)&&r(L.after);(!this.responseObject(e)||typeof e.patch!="string"||!i(e.metadata)||!Array.isArray(e.parents)||!e.parents.every(L=>i(L)&&typeof L.path=="string"))&&C();let V=e.intraline;return V!==void 0&&(!this.responseObject(V)||!["available","unavailable","unchanged"].includes(V.status)||V.status==="available"&&(!Array.isArray(V.hunks)||!V.hunks.every(L=>this.responseObject(L)&&typeof L.label=="string"&&Array.isArray(L.runs)&&L.runs.every(o=>this.responseObject(o)&&["context","added","removed","newline"].includes(o.kind)&&typeof o.text=="string"))))?{...e,intraline:{status:"unavailable",reason:"Optional intraline response was invalid; inspect the raw Git patch.",hunks:[]}}:V&&typeof V.reason!="string"?{...e,intraline:{...V,reason:"Inspect the raw Git patch."}}:e}nativeFileModule(){return import(new URL("assets/cm6-prototype.js",U()).href)}loadFile(t,e=!1,C=!1){let r=this.result,i=this.fileDetails.get(t);if(!r?.ticket||!r.patches.some(M=>M.path===t&&this.contentCapable(M))||i&&(!e||!i.error))return;if(!C&&this.encryptedEditorTokens().some(M=>M.actor.snapshot?.path!==t&&(M.session?.dirty||M.session?.conflict))){let M=this.discardStateIdentity();return this.requestVoluntaryDiscard({kind:"load-file",path:t},[...this.openFiles].filter(s=>s!==t),()=>this.loadFile(t,e,!0),()=>this.result===r&&M===this.discardStateIdentity())}let V={},L=()=>!this.encryptedEditorTokens().some(M=>M.actor.snapshot?.path!==t&&(M.session?.dirty||M.session?.conflict));this.fileDetails=new Map(this.fileDetails).set(t,{request:V});let o=()=>this.result===r&&this.openFiles.has(t)&&this.fileDetails.get(t)?.request===V;this.detailQueue=this.detailQueue.then(async()=>{if(!o()||!this.openFiles.has(t))return;V.controller=new AbortController;let M=new URL("native-preview-file",U());M.search=new URLSearchParams({ticket:r.ticket,direction:r.intent,path:t});let s;try{let n=await this.readNativeJson(M,V.controller,"Diff request timed out. Retry this file.","diff");if(!o())return;if(n.ticket!==r.ticket||n.intent!==r.intent||this.responseObject(n.file)&&n.file.path!==t)throw Object.assign(Error("The diff no longer matches this Preview. Run a fresh Preview."),{stale:!0});if(n.snapshot){if(n.snapshot.capability!=="cm6-native-v1"||n.snapshot.path!==t||typeof n.snapshot.identity!="string"||typeof n.snapshot.H!="string"||typeof n.snapshot.G!="string")throw Error("Invalid full file snapshot");let{validateNativeSnapshot:d}=await this.nativeFileModule();if(d(n.snapshot,r.intent==="save"?"ha-to-git":"git-to-ha"),!o())return;if(!L())throw Error("An edited encrypted Result is open. Choose this file again to review discarding it.");this.closeOtherNativeEditors(t)}if(!L())throw Error("An edited encrypted Result is open. Choose this file again to review discarding it.");s={file:this.validateFileResponse(n),snapshot:n.snapshot,cm6Reason:n.cm6_reason}}catch(n){s={error:n.message,stale:n.stale===!0}}o()&&this.cacheFileDetail(t,s)})}cacheFileDetail(t,e,C=64*1024*1024){let r=new Map(this.fileDetails);if(e.file){let i=new TextEncoder().encode(JSON.stringify(e.file)).byteLength;if(i>C)e={error:"Diff exceeds the display budget. Review fewer files."};else{let V=[...r].reduce((L,[o,M])=>L+(o===t?0:M.bytes||0),0);for(let[L,o]of r){if(V+i<=C)break;L!==t&&o.file&&(V-=o.bytes||0,r.set(L,{error:"Diff was evicted from the display cache. Retry this file."}))}e={...e,bytes:i}}}this.fileDetails=r.set(t,e)}updated(t){if(this.discardConfirmation&&!this.discardConfirmationCurrent(this.discardConfirmation)&&(this.cancelDiscardConfirmation(),this.error="Result or action changed. Choose the action again."),t.has("connection")&&!["connected","http"].includes(this.connection)&&(this.resetEncryptionContext(),this.invalidateEncryptedViews()),t.has("mode")&&this.mode!=="structure"&&this.resetEncryptionContext(),this.result&&(t.has("selectedFiles")||t.has("result"))){let e=new Set(this.result.patches.filter(r=>r.eligible!==!1).map(r=>r.path)),C=new Set([...this.selectedFiles].filter(r=>e.has(r)));C.size!==this.selectedFiles.size&&(this.selectedFiles=C)}if(this.mode==="changes"&&this.toggleAttribute?.("shown",!!(this.result||this.error||this.pending||this.config?.apply_operation||this.config?.save_operation||this.applyMessage||this.saveMessage||this.rollbackReceipt)),t.has("scopeDirty")&&this.scopeDirty&&this.invalidateResult(),t.has("rollbackReceipt")&&this.showRollbackReceipt(),t.has("backendVersion")&&t.get("backendVersion")!==this.backendVersion&&(this.resetEncryptionContext(),this.invalidateEncryptedViews()),this.saveConfirmation&&!this.currentSaveConfirmation(this.saveConfirmation)&&this.cancelSaveConfirmation(),t.has("blocked")&&this.blocked&&(this.confirmOpen=!1,this.cancelSaveConfirmation(),this.applyConfirmOpen=!1),t.has("config")&&this.config){(this.storageLifecycleConfirmation||["native_stop_storage_core","native_start_storage_core"].includes(this.recoveryConfirm))&&!this.storageLifecycleConfirmationCurrent()&&(this.storageLifecycleConfirmation=null,["native_stop_storage_core","native_start_storage_core"].includes(this.recoveryConfirm)&&(this.recoveryConfirm=null)),this.storageConfirmation&&!this.storageConfirmationCurrent()&&(this.storageConfirmation=null,this.recoveryConfirm==="native_leave_apply"&&(this.recoveryConfirm=null)),this.recoveryReceived=performance.now(),t.get("config")?.apply_operation?.operation_id!==this.config.apply_operation?.operation_id&&(this.recoveryConfirm=null),!this.config.apply_operation&&this.config.apply_status&&!this.rollbackReceipt&&(this.applyMessage=this.config.apply_status.message?`Recorded Apply outcome: ${this.config.apply_status.message}`:""),t.get("config")?.save_operation&&!this.config.save_operation&&this.config.save_status&&(this.error=this.config.save_status.ok?"":this.config.save_status.message||"",this.saveMessage=this.config.save_status.ok&&this.config.save_status.message||"");let e=JSON.stringify([this.config.confirmed,this.config.prepared,this.config.error]);e!==this.readinessKey&&(this.readinessKey=e,this.invalidateResult());let C=JSON.stringify(this.config.selection);C!==this.selectionKey&&(this.selectionKey=C,!this.dirty&&!(this.localSelectionEnabled()&&this.localSelectionBaseline)&&(this.draft=structuredClone(this.config.selection||{include:[],exclude:[]}),this.setDraftDirty(!1)),this.invalidateResult()),this.source!==this.config.source&&(this.source=this.config.source,this.resetEncryptionContext(),this.invalidateEncryptedViews())}t.has("connection")&&!["connected","http"].includes(this.connection)&&(this.invalidateEncryptedViews(),this.confirmOpen=!1),this.mode==="structure"&&["connected","http"].includes(this.connection)&&this.encryptionLoad==="idle"&&!this.blocked&&!this.pending&&!this.encryptionOwner&&this.encryptionAction("status"),this.mode==="structure"&&["connected","http"].includes(this.connection)&&!["idle","loading"].includes(this.encryptionLoad)&&!this.encryptionOwner&&!this.treeBranches.has("")&&this.loadBranch("")}visibleTreeRows(){if(this.localSelectionEnabled()&&this.localTreeCache?.branches===this.treeBranches&&this.localTreeCache.expanded===this.treeExpanded)return this.localTreeCache.rows;let t=[],e=(C,r)=>{let i=this.treeBranches.get(C);if(i){for(let V of i.items)t.push({...V,level:r}),this.treeExpanded.has(V.path)&&e(V.path,r+1);(i.loading||i.error||i.pages*50<i.size)&&t.push({path:`@more:${C}`,branch:C,kind:"continuation",level:r,name:i.error?"Retry loading":i.loading?"Loading\u2026":"Load more",loading:i.loading,error:i.error,refreshFailed:i.refreshFailed})}};return e("",0),this.localTreeCache={branches:this.treeBranches,expanded:this.treeExpanded,rows:t},t}loadBranch(t,e=!1,C=!1){let r=this.treeBranches.get(t);if(r?.loading||r&&!e&&!r.error&&!r.stale&&!C)return r?.promise||Promise.resolve();if(e&&r&&!r.error&&r.pages*50>=r.size)return Promise.resolve();let i=this.treeEpoch,V={...r||{items:[],size:1,pages:0},loading:!0,error:null,request:{}},L=C||!!(r?.refreshFailed||r?.stale),o=L?0:V.pages;this.treeBranches=new Map(this.treeBranches).set(t,V);let M=()=>i===this.treeEpoch&&this.treeBranches.get(t)?.request===V.request,s=this.treeQueue.catch(()=>{}).then(async()=>{if(this.encryptionOwner&&await this.encryptionOwner.finished,!M())return;let n=new AbortController;this.treeRead=n;try{let d=new URL("native-tree",U());t&&d.searchParams.set("path",t),d.searchParams.set("page",String(o)),d.searchParams.set("page_size","50");let p=await this.readNativeJson(d,n,"Folder request timed out. Retry loading this branch.");if(!M())return;if(!Array.isArray(p.items)||!Number.isInteger(p.size)||p.size<0||p.items.length>50||p.items.length>Math.max(0,p.size-o*50)||o*50<p.size&&!p.items.length||p.path!==t||p.page!==o||p.page_size!==50||p.items.some(c=>!c||typeof c.path!="string"||typeof c.name!="string"||!["file","directory","symlink","special"].includes(c.kind)||(t?c.path.slice(0,c.path.lastIndexOf("/"))!==t:!(c.path==="homeassistant"||/^addon_configs\/[^/]+$/.test(c.path)))))throw Error("Invalid folder page. Retry loading this branch.");!t&&o===0&&(this.treeInventory=p.inventory||{complete:!1});let A=new Map((L?[]:V.items).map(c=>[c.path,c]));for(let c of p.items)A.set(c.path,c),(c.encrypted||c.intended_encrypt||c.path==="homeassistant/.storage/core.config_entries")&&this.encryptedPaths.add(c.path);this.treeBranches=new Map(this.treeBranches).set(t,{...V,items:[...A.values()],size:p.size,pages:o+1,loading:!1,error:null,refreshFailed:!1,stale:!1})}catch(d){M()&&(this.treeBranches=new Map(this.treeBranches).set(t,{...V,items:V.items.map(p=>this.staleSizeRow(p)),loading:!1,error:d.message,refreshFailed:L}))}finally{M()&&this.treeRead===n&&(this.treeRead=null)}});return V.promise=s,this.treeQueue=s,s}toggleTree(t,e){this.treeExpanded=new Set(this.treeExpanded),e?(this.treeExpanded.add(t),this.restoreTreeBranch(t)):this.treeExpanded.delete(t)}async restoreTreeBranch(t,e=!1,C=!0){let r=this.treeEpoch,i=this.treeBranches.get(t),V=e||i?.stale||i?.refreshFailed;for(await this.loadBranch(t,!1,e);r===this.treeEpoch&&(t===""||this.treeExpanded.has(t))&&this.treeBranches.get(t)?.pages<(this.treeExtents.get(t)||1)&&!this.treeBranches.get(t)?.error&&this.treeBranches.get(t)?.pages*50<this.treeBranches.get(t)?.size;)await this.loadBranch(t,!0);if(r!==this.treeEpoch)return;let L=this.treeBranches.get(t);if(L?.error&&V&&i?.items.length&&(this.treeBranches=new Map(this.treeBranches).set(t,{...i,loading:!1,error:L.error,stale:!0,refreshFailed:!0,items:i.items.map(o=>this.staleTreeRow(o))})),L&&!L.error&&!L.stale&&L.pages*50>=L.size&&this.pruneTreeBranch(t,L),!(!C||!this.treeExpanded.has(t)||L?.error))for(let o of this.treeBranches.get(t)?.items||[])o.hasChildren&&this.treeExpanded.has(o.path)&&await this.restoreTreeBranch(o.path)}pruneTreeBranch(t,e){let C=new Set(e.items.filter(i=>i.hasChildren).map(i=>i.path)),r=new Set([...this.treeExpanded,...this.treeExtents.keys(),...this.treeBranches.keys()]);for(let i of r)if(!(!i||(i==="homeassistant"||/^addon_configs\/[^/]+$/.test(i)?"":i.slice(0,i.lastIndexOf("/")))!==t||C.has(i))){this.treeExpanded=new Set([...this.treeExpanded].filter(L=>L!==i&&!L.startsWith(i+"/")));for(let L of this.treeExtents.keys())(L===i||L.startsWith(i+"/"))&&this.treeExtents.delete(L);this.treeBranches=new Map([...this.treeBranches].filter(([L])=>L!==i&&!L.startsWith(i+"/")))}}treeFocus(){let t=globalThis.document?.activeElement;for(;t?.shadowRoot?.activeElement;)t=t.shadowRoot.activeElement;return t}async refreshTree(){if(this.treeRefreshing)return;let t=new Set(this.treeExpanded),e=new Set(t),C=new Map(this.treeExtents);for(let[n,d]of this.treeBranches)C.set(n,Math.max(C.get(n)||1,d.pages));let r=this.treeFocus(),i=r;for(;i&&!i.dataset?.treeFocus;)i=i.parentElement||i.getRootNode?.().host;let V=i?{path:i.dataset.treeFocusPath??i.dataset.treePath,control:i.dataset.treeFocus}:null,L=!1,o=n=>{n.composedPath?.()[0]!==r&&(L=!0)};globalThis.document?.addEventListener("focusin",o),this.resetTreeReads();let M=this.treeEpoch;this.treeRefreshing=!0,this.treeBranches=new Map([...this.treeBranches].map(([n,d])=>[n,{...d,stale:!0,items:d.items.map(p=>this.staleTreeRow(p))}])),this.treeInventory={complete:!1},this.treeExtents=C;let s=n=>this.restoreTreeBranch(n,!0,!1);try{await s(""),this.treeBranches.get("")?.error&&(this.treeInventory={complete:!1});for(let n of[...e].sort((d,p)=>d.split("/").length-p.split("/").length)){if(M!==this.treeEpoch)return;if(this.treeBranches.get("")?.error)break;let d=n.split("/");if(d.slice(0,-1).some((A,c)=>!(c===0&&A==="addon_configs")&&!e.has(d.slice(0,c+1).join("/")))||!e.has(n)||[...this.treeBranches].some(([A,c])=>A&&n.startsWith(A+"/")&&c.error))continue;[...this.treeBranches.values()].flatMap(A=>A.items).find(A=>A.path===n)?.hasChildren&&await s(n)}if(M!==this.treeEpoch)return;for(let n of t)this.treeExpanded.has(n)||e.delete(n);for(let n of this.treeExpanded)t.has(n)||e.add(n);if(this.treeExpanded=e,await this.updateComplete,this.renderRoot?.querySelector("vaadin-grid")?.requestContentUpdate(),await new Promise(n=>(globalThis.requestAnimationFrame||(d=>d()))(n)),V&&!L){let n=V.path,d=[...this.renderRoot?.querySelectorAll("[data-tree-focus]")||[]].filter(A=>(!A.getClientRects||A.getClientRects().length>0)&&!A.closest?.("[hidden]")&&(!globalThis.getComputedStyle||globalThis.getComputedStyle(A).visibility!=="hidden")),p;for(;typeof n=="string"&&!p;)p=d.find(A=>(A.dataset.treeFocusPath??A.dataset.treePath)===n&&A.dataset.treeFocus===V.control)||d.find(A=>(A.dataset.treeFocusPath??A.dataset.treePath)===n),n=n.includes("/")?n.slice(0,n.lastIndexOf("/")):null;p?.focus()}}finally{globalThis.document?.removeEventListener("focusin",o),M===this.treeEpoch&&(this.treeRefreshing=!1)}}resetTreeReads(){this.treeEpoch++,this.treeRead?.abort(),this.treeRead=null,this.treeQueue=Promise.resolve(),this.treeRefreshing=!1,this.treeBranches=new Map([...this.treeBranches].map(([t,e])=>[t,e.loading?{...e,loading:!1,request:null,stale:!0,items:e.items.map(C=>this.staleTreeRow(C)),error:"Read interrupted. Retry loading this branch."}:e]))}staleSizeRow(t){return{...t,size_info:{bytes:null,status:"unavailable",reason:"Refresh required; previous size is stale"}}}staleTreeRow(t){return{...this.staleSizeRow(t),tracking_eligible:!1,tracking_reason:"Refresh required; previous tracking eligibility is stale",tracking_refused:!!(t.tracking_refused||["ignored","unsafe","kind"].includes(t.encryption_code)),index:"Git index unavailable",tracked:null,ignored:null,ignore_source:null,ignore_code:null,ignore_reason:null,encryption_eligible:!1,encryption_code:"unavailable",encryption_reason:"Refresh required; previous encryption eligibility is stale"}}treeSize(t){if(t.kind==="continuation")return"";let e=t.size_info;if(e?.status==="not_applicable")return"Not counted";if(!["complete","partial"].includes(e?.status)||!Number.isSafeInteger(e.bytes)||e.bytes<0)return"Size unavailable";let C=e.bytes,r=0,i=["B","KB","MB","GB"];for(;C>=1024&&r<i.length-1;)C/=1024,r++;return`${e.status==="partial"?"Partial: ":""}${r?C.toFixed(1):C} ${i[r]}`}treeSizeReason(t){return typeof t.size_info?.reason=="string"?t.size_info.reason.slice(0,160):"Observed logical size unavailable"}treeDetails(t){if(t.kind==="continuation")return t.error||"";let e=[t.reason,t.index];if(t.kind==="file"&&this.config?.exact_file_selection&&t.eligible){let V=this.fileTrackSelected(t);V&&t.tracked===!1&&e.push("Pending addition to Git"),!V&&t.tracked===!0&&(t.tracking_managed||(this.draft.file_exclude||[]).includes(t.path))&&(this.dirty||this.config?.confirmed)&&e.push(this.localSelectionEnabled()?"Pending removal from Git after reviewed Apply Selection Changes":"Pending removal from Git after reviewed Commit")}let r=t.ignored===!0&&t.tracked===!1,i=t.encryption_eligible===!1&&t.encryption_code==="ignored";if(r||i){let V=t.ignore_source==="gitignore"?".gitignore":t.ignore_source==="info_exclude"?"Git info/exclude":"Git exclude policy";e.push(`${r&&i?"Encryption and tracking are":r?"Tracking is":"Encryption is"} disabled by ${V}`)}if(t.encryption_eligible===!1&&t.encryption_reason&&!i&&e.push(t.encryption_reason),t.ignore_reason&&e.push(`Ignore inspection unavailable: ${t.ignore_reason}`),t.kind==="directory"&&/^addon_configs\/[^/]+$/.test(t.path)){e.push("App config folder");let V=this.treeInventory,L=t.path.split("/")[1],o=V?.addons&&Object.hasOwn(V.addons,L)?V.addons[L]:null;V?.complete?o?(e.push(o.name||L,o.state==="started"?"Running":o.state==="stopped"?"Stopped":"Status unavailable"),o.repository&&e.push(V.repositories&&Object.hasOwn(V.repositories,o.repository)?V.repositories[o.repository]:`Repository slug: ${o.repository}`)):e.push("No matching installed App, possible leftover"):e.push("Installed App status unavailable")}return e.filter(Boolean).join(" \xB7 ")}setDraftDirty(t){this.dirty=t,this.draftChanged?.(t)}folderSelected(t,e=this.draft){let C=!1,r=-1;for(let[i,V]of[[!0,e.include],[!1,e.exclude]])for(let L of V)(t===L||t.startsWith(L+"/"))&&L.length>r&&(C=i,r=L.length);return C}fileSelected(t,e=this.draft){return(e.file_include||[]).includes(t)?!0:(e.file_exclude||[]).includes(t)?!1:this.folderSelected(t,e)}fileTrackSelected(t){return!t.eligible||!this.fileSelected(t.path)?!1:(this.draft.file_include||[]).includes(t.path)?!0:!t.tracking_refused&&!["ignored","unsafe","kind"].includes(t.encryption_code)}localSelectionEnabled(){return this.config?.selection_proposal===!0}canonicalSelection(t=this.draft){let e={version:1,include:[...t?.include||[]].sort(),exclude:[...t?.exclude||[]].sort()},C=[...t?.file_include||[]].sort(),r=[...t?.file_exclude||[]].sort();return(C.length||r.length)&&Object.assign(e,{version:2,file_include:C,file_exclude:r}),e}observeLocalSelection(t){if(!this.localSelectionEnabled()||t?.source!==this.config?.source||!Array.isArray(t.files)||!Number.isInteger(t.key_generation))return;let e=t.files.filter(V=>V.encrypted).map(V=>({path:V.path,encrypted:!0,key_id:V.key_id})).sort((V,L)=>V.path.localeCompare(L.path));if(e.some(V=>typeof V.key_id!="string"))return;let C={source:t.source,selection:this.canonicalSelection(this.config.selection),encryption:e,active_key:t.active??null,key_generation:t.key_generation};C.identity=JSON.stringify(C),this.localObservedBaseline=C;let r=this.localAcceptedCommit===t.source,i=r&&this.localAcceptedRevision!==void 0&&this.localAcceptedRevision!==this.localSelectionRevision;i&&(this.localAcceptedCommit=null,this.localAcceptedRevision=void 0),!this.localSelectionBaseline||r&&!i?(this.adoptLocalSelection(C),this.localAcceptedCommit=null,this.localAcceptedRevision=void 0):this.localSelectionBaseline.identity!==C.identity&&(this.localSelectionError="Published selection, source, or Encryption Key changed. Revert to the current published state before applying.",this.saveReview=null,this.cancelSaveConfirmation())}adoptLocalSelection(t){this.localSelectionBaseline=structuredClone(t),this.draft=structuredClone(t.selection),this.localEncryption=new Map(t.encryption.map(e=>[e.path,{...e}])),this.localPlaintext=new Set,this.localSelectionError="",this.localSelectionRevision++,this.setDraftDirty(!1),this.scopeDirty=!1,this.saveReview=null,this.cancelSaveConfirmation(),this.encryptionConfirm=null}localEncrypted(t){return this.fileSelected(t)&&this.localEncryption.get(t)?.encrypted===!0}selectionEncryptionRows(){if(!this.localSelectionEnabled())return this.encryptionStatus?.files||[];let t=new Map((this.encryptionStatus?.files||[]).map(C=>[C.path,C]));return[...new Set([...(this.localSelectionBaseline?.encryption||[]).map(C=>C.path),...this.localEncryption.keys(),...this.localPlaintext])].sort().map(C=>({...t.get(C),path:C,encrypted:!!this.localSelectionBaseline?.encryption.some(r=>r.path===C)}))}localEncryptionLabel(t){let e=this.localSelectionBaseline?.encryption.find(C=>C.path===t.path);return this.fileSelected(t.path)?this.localEncrypted(t.path)?e&&e.key_id===this.localEncryption.get(t.path)?.key_id?"Encrypted":"Encrypt selected":e?"Store unencrypted selected":this.localPlaintext.has(t.path)?"Plaintext warning acknowledged locally":"Unencrypted":"Encrypted in Git; Track not selected"}localSelectionProposal(){let t=this.localSelectionBaseline;if(!t)return null;let C=[...new Set([...t.encryption.map(r=>r.path),...this.localEncryption.keys()])].sort().map(r=>{let i=this.localEncryption.get(r),V=this.fileSelected(r)&&i?.encrypted===!0;return{path:r,encrypted:V,key_id:V?i.key_id:null}}).filter(r=>this.fileSelected(r.path)||t.encryption.some(i=>i.path===r.path));return{source:t.source,baseline_scope:t.selection,selection:this.canonicalSelection(),encryption:C,plaintext:[...this.localPlaintext].filter(r=>this.fileSelected(r)).sort(),active_key:t.active_key,key_generation:t.key_generation}}localSelectionChanged(){let t=this.localSelectionBaseline;for(let[r]of this.localEncryption)if(!this.fileSelected(r)){let i=t?.encryption.find(V=>V.path===r);i?this.localEncryption.set(r,{...i}):this.localEncryption.delete(r),this.localPlaintext.delete(r)}this.localEncryption=new Map(this.localEncryption),this.localPlaintext=new Set(this.localPlaintext),this.localSelectionRevision++;let e=this.localSelectionProposal(),C=!!(t&&(JSON.stringify(this.canonicalSelection())!==JSON.stringify(t.selection)||this.localPlaintext.size||e.encryption.some(r=>{let i=t.encryption.find(V=>V.path===r.path);return this.fileSelected(r.path)&&(r.encrypted!==!!i||r.encrypted&&r.key_id!==i?.key_id)})));this.setDraftDirty(C),this.invalidateResult(),this.saveReview=null,this.cancelSaveConfirmation(),this.encryptionFeedback=null}setLocalEncryption(t,e,C=!1){!this.localSelectionBaseline||this.localSelectionError||!this.fileSelected(t)||(this.localEncryption.set(t,{path:t,encrypted:e,key_id:e?this.localSelectionBaseline.active_key:null}),C?this.localPlaintext.add(t):this.localPlaintext.delete(t),this.localSelectionChanged())}async reviewLocalSelection(t=!1){if(this.selectionHardBlocked()||!this.dirty||this.localSelectionError||!this.localSelectionBaseline)return;let e=this.localSelectionRevision,C=this.config?.source;if(!t)return this.guardVoluntaryAction({kind:"encryption",action:"publish"},()=>this.reviewLocalSelection(!0),()=>e===this.localSelectionRevision&&C===this.config?.source&&!this.selectionHardBlocked());let r=structuredClone(this.localSelectionProposal());this.cancelSaveConfirmation(),this.saveReview=null,this.saveMessage="",this.error="",this.parentsAck=!1,this.pending=!0,this.saveSubject="Apply reviewed selection changes";try{let i=await this.runCommand("native_review_save",{purpose:"selection",selected:[],subject:this.saveSubject,proposal:r});e===this.localSelectionRevision&&C===this.config?.source&&i?.native_result?.purpose==="selection"&&(this.saveReview=i.native_result)}catch(i){this.encryptionFeedback=i.encryptionFeedback||null,this.error=this.encryptionFeedback?"":i.message,this.applyEncryptionRefusal(this.encryptionFeedback)}finally{this.pending=!1,this.saveReview?.purpose==="selection"&&(await this.updateComplete,this.openSaveConfirmation())}}async revertLocalSelection(t=!1){if(!this.canRevertSelection())return;let e=this.localSelectionRevision;if(!t)return this.guardVoluntaryAction({kind:"selection-reset"},()=>this.revertLocalSelection(!0),()=>e===this.localSelectionRevision&&this.canRevertSelection());let C=this.localObservedBaseline||this.localSelectionBaseline;C&&(this.invalidateResult(),this.adoptLocalSelection(C),this.error="",this.encryptionFeedback=null,this.selectionResetState="done",this.selectionResetError="")}confirmedTrack(t){return this.localSelectionEnabled()?!!(this.localSelectionBaseline&&!this.localSelectionError&&this.fileSelected(t)):!this.dirty&&this.config?.confirmed===!0&&this.fileSelected(t,this.config.selection||{include:[],exclude:[]})}toggleTrackingFile(t,e,C=!1){if(this.selectionResetLocked()||!this.config?.exact_file_selection)return;if(!C){let i=this.discardStateIdentity();return this.guardVoluntaryAction({kind:"tracking",path:t,checked:e},()=>this.toggleTrackingFile(t,e,!0),()=>!this.pending&&!this.blocked&&i===this.discardStateIdentity())}this.clearSelectionResetNotice();let r={...this.draft,file_include:(this.draft.file_include||[]).filter(i=>i!==t),file_exclude:(this.draft.file_exclude||[]).filter(i=>i!==t)};this.folderSelected(t,r)!==e&&r[e?"file_include":"file_exclude"].push(t),r.file_include.sort(),r.file_exclude.sort(),this.draft=r,this.localSelectionEnabled()?this.localSelectionChanged():(this.setDraftDirty(!0),this.invalidateResult())}folderState(t){let e=this.folderSelected(t),C=[...this.draft.include,...this.draft.exclude,...this.draft.file_include||[],...this.draft.file_exclude||[]].some(r=>r.startsWith(t+"/")&&this.fileSelected(r)!==e);return{checked:e,indeterminate:C}}toggleFolder(t,e,C=!1){if(this.selectionResetLocked())return;if(!C){let V=this.discardStateIdentity();return this.guardVoluntaryAction({kind:"tracking",path:t,checked:e},()=>this.toggleFolder(t,e,!0),()=>!this.pending&&!this.blocked&&V===this.discardStateIdentity())}this.clearSelectionResetNotice();let r=V=>V!==t&&!V.startsWith(t+"/"),i={include:this.draft.include.filter(r),exclude:this.draft.exclude.filter(r),...this.config?.exact_file_selection?{file_include:(this.draft.file_include||[]).filter(r),file_exclude:(this.draft.file_exclude||[]).filter(r)}:{}};this.folderSelected(t,i)!==e&&i[e?"include":"exclude"].push(t),i.include.sort(),i.exclude.sort(),this.draft=i,this.localSelectionEnabled()?this.localSelectionChanged():(this.setDraftDirty(!0),this.invalidateResult())}async act(t,e={},C=!1){if(t==="native_confirm_selection"&&this.selectionResetLocked()||this.pending||this.blocked)return;if(!C&&["native_preview","native_prepare","native_confirm_selection"].includes(t)){let i=this.config?.source,V=this.encryptionEpoch,L=JSON.stringify([this.draft,this.config?.selection,this.config?.prepared,this.config?.confirmed,this.config?.error,this.backendVersion]),o=Object.freeze({...e});return this.guardVoluntaryAction({kind:t,direction:o.direction},()=>this.act(t,o,!0),()=>!this.pending&&!this.blocked&&i===this.config?.source&&V===this.encryptionEpoch&&L===JSON.stringify([this.draft,this.config?.selection,this.config?.prepared,this.config?.confirmed,this.config?.error,this.backendVersion]))}this.pending=!0,this.invalidateResult(),this.error="",this.confirmOpen=!1;let r=this.displayEpoch;try{let i=await this.runCommand(t,t==="native_confirm_selection"?{include:this.draft.include,exclude:this.draft.exclude,...this.config?.exact_file_selection?{file_include:this.draft.file_include||[],file_exclude:this.draft.file_exclude||[]}:{}}:e);i?.native_result&&t==="native_preview"&&r===this.displayEpoch&&["connected","http"].includes(this.connection)&&(this.result=i.native_result),t==="native_confirm_selection"&&(this.setDraftDirty(!1),this.clearSelectionResetNotice())}catch(i){this.error=i.message}finally{this.pending=!1}}cancelSaveConfirmation(t){arguments.length&&t!==this.saveConfirmation||(this.saveConfirmation=null,this.saveConfirmOpen=!1)}saveSelectionIdentity(){return this.saveReview?.purpose==="selection"?JSON.stringify([this.localSelectionRevision,this.localSelectionProposal()]):this.saveReview?.purpose==="encryption"?JSON.stringify(this.encryptionStatus):this.candidateSelectionIdentity()}saveConfigIdentity(){return JSON.stringify([this.config?.selection,this.config?.source,this.config?.prepared,this.config?.confirmed,this.config?.error,this.backendVersion])}saveReady(){return this.saveReview?.purpose==="selection"?!this.selectionHardBlocked()&&!this.localSelectionError&&this.saveReview.source===this.config?.source:this.mode==="structure"&&this.saveReview?.purpose==="encryption"?!this.blocked&&!this.pending&&!this.encryptionOwner&&["connected","http"].includes(this.connection)&&this.encryptionLoad==="loaded"&&this.saveReview.source===this.config?.source&&this.isConnected!==!1:!this.fileChoiceBlocked()&&!this.dirty&&!this.scopeDirty&&this.config?.confirmed!==!1&&this.config?.prepared!==!1&&!this.config?.error&&this.result?.intent!=="apply"&&this.isConnected!==!1}setSaveSubject(t){this.saveSubject!==t&&(this.saveSubject=t,this.saveReview=null,this.cancelSaveConfirmation())}setSaveAcknowledgement(t,e,C){if(t!=="parents")return;if(!this.saveReady()||!this.saveReview){C&&(C.checked=this.parentsAck);return}let r=["encryption","selection"].includes(this.saveReview.purpose);this.cancelSaveConfirmation(),this.parentsAck=!!e,C&&(C.checked=this.parentsAck),r&&this.openSaveConfirmation()}openSaveConfirmation(){this.cancelSaveConfirmation();let t=this.saveReview;if(!this.saveReady()||!t?.review_id||!["encryption","selection"].includes(t.purpose)&&t.parent_required&&!this.parentsAck)return;let e=r=>Object.freeze((r||[]).map(i=>Object.freeze({path:i.path,patch:i.patch,action:i.action,encryption_source:i.encryption_source,tracking_added:i.tracking_added,key_id:i.key_id,previous_key_id:i.previous_key_id,metadata:JSON.stringify(i.metadata||{before:i.before,after:i.after,deleted:i.deleted})}))),C=Object.freeze({review_id:t.review_id,source:t.source,branch:t.branch,subject:t.subject,purpose:t.purpose,scope_changed:!!t.scope_changed,parent_required:!!t.parent_required,ambiguous_preserved:Object.freeze([...t.ambiguous_preserved||[]]),exclusions:Object.freeze([...t.exclusions||[]]),files:e(t.files),directories:e(t.selected_directories),parents:e(t.parent_changes)});this.saveConfirmation=Object.freeze({review:C,original:t,result:this.result,epoch:this.displayEpoch,parentsAck:this.parentsAck,subject:this.saveSubject,selection:this.saveSelectionIdentity(),config:this.saveConfigIdentity()}),this.saveConfirmOpen=!0}currentSaveConfirmation(t){if(!t||t!==this.saveConfirmation||!this.saveConfirmOpen||!this.saveReady())return!1;let e=this.saveReview,C=t.review,r=(i,V)=>(i||[]).length===V.length&&V.every((L,o)=>{let M=i[o];return M.path===L.path&&M.patch===L.patch&&M.action===L.action&&M.encryption_source===L.encryption_source&&M.tracking_added===L.tracking_added&&M.key_id===L.key_id&&M.previous_key_id===L.previous_key_id&&JSON.stringify(M.metadata||{before:M.before,after:M.after,deleted:M.deleted})===L.metadata});return!!(t.original===e&&C.review_id===e?.review_id&&C.source===e.source&&C.branch===e.branch&&C.subject===e.subject&&C.purpose===e.purpose&&C.scope_changed===!!e.scope_changed&&C.parent_required===!!e.parent_required&&C.ambiguous_preserved.length===(e.ambiguous_preserved||[]).length&&C.ambiguous_preserved.every((i,V)=>i===e.ambiguous_preserved[V])&&C.exclusions.length===(e.exclusions||[]).length&&C.exclusions.every((i,V)=>i===e.exclusions[V])&&r(e.files,C.files)&&r(e.selected_directories,C.directories)&&r(e.parent_changes,C.parents)&&t.result===this.result&&t.epoch===this.displayEpoch&&t.parentsAck===this.parentsAck&&t.subject===this.saveSubject&&t.selection===this.saveSelectionIdentity()&&t.config===this.saveConfigIdentity()&&(["encryption","selection"].includes(e.purpose)||!C.parent_required||t.parentsAck))}nativeSaveMessage(t){if(t?.native_result?.message)return t.native_result.message;let e=t?.command_record,C=e?.result;return e?.status==="terminal"?`${C?.message||"Recorded Save command completed."}${C?.commit?` Commit ${C.commit}`:""} No publication was repeated.`:"Save command is already accepted or its outcome is uncertain. Inspect publication status; no publication was repeated."}async reviewEncryption(t=!1){if(this.blocked||this.pending||this.encryptionOwner||this.encryptionIntentUncertain||this.encryptionLoad!=="loaded")return;let e=(this.encryptionStatus?.files||[]).filter(L=>L.encryption_pending).map(L=>L.path);if(!e.length)return;let C=this.config?.source,r=this.encryptionEpoch,i=JSON.stringify(this.encryptionStatus);if(!t)return this.guardVoluntaryAction({kind:"encryption",action:"publish"},()=>this.reviewEncryption(!0),()=>!this.pending&&!this.blocked&&C===this.config?.source&&r===this.encryptionEpoch&&i===JSON.stringify(this.encryptionStatus));let V={};this.encryptionFeedbackAttempt=V,this.encryptionFeedback=null,this.cancelSaveConfirmation(),this.saveReview=null,this.saveMessage="",this.parentsAck=!1,this.pending=!0,this.saveSubject="Apply reviewed encryption";try{let L=await this.runCommand("native_review_save",{purpose:"encryption",selected:e,subject:this.saveSubject});this.encryptionFeedbackAttempt===V&&r===this.encryptionEpoch&&C===this.config?.source&&i===JSON.stringify(this.encryptionStatus)&&["connected","http"].includes(this.connection)&&(this.saveReview=L?.native_result?.purpose==="encryption"?L.native_result:null)}catch(L){this.encryptionFeedbackAttempt===V&&r===this.encryptionEpoch&&C===this.config?.source&&(this.encryptionFeedback=L.encryptionFeedback||{phase:"pre_effect",message:"Encryption review was unavailable. No changes were published."},this.applyEncryptionRefusal(this.encryptionFeedback),this.saveMessage="")}finally{this.pending=!1,this.saveReview?.purpose==="encryption"&&(await this.updateComplete,this.openSaveConfirmation())}}applyEncryptionRefusal(t){if(t?.eligibility===!1||t?.phase!=="pre_effect"||!["ignored","policy_changed","policy_missing","unsafe","kind","unavailable","source_changed","budget","malformed","policy_race","policy_unreadable","git_failed"].includes(t.code)||typeof t.path!="string"||typeof t.reason!="string")return;let e=new Map([["Ignored by .gitignore","gitignore"],["Ignored by Git info/exclude","info_exclude"],["Ignored by Git exclude policy","other"]]),C=t.code==="ignored"?e.get(t.reason):void 0,r={encryption_eligible:!1,encryption_reason:t.reason,encryption_code:t.code,ignored:C!==void 0,ignore_source:C??null,ignore_code:null,ignore_reason:null},i=[...this.treeBranches.values()].flatMap(V=>V.items.filter(L=>L.path===t.path).map(L=>({...L,...r})));this.syncEncryptionRows(i,this.config?.source),this.encryptionStatus&&(this.encryptionStatus={...this.encryptionStatus,files:(this.encryptionStatus.files||[]).map(V=>V.path===t.path?{...V,...r}:V)})}publishEncryptionStatus(t){!Array.isArray(t?.files)||t.source!==this.config?.source||(this.observeLocalSelection(t),this.syncEncryptionRows(t.files,t.source,!0),this.encryptionFeedback?.eligibility!==!1&&this.encryptionFeedback?.phase==="pre_effect"&&this.encryptionFeedback.path&&t.files.some(e=>e.path===this.encryptionFeedback.path&&e.encryption_eligible===!0)&&(this.encryptionFeedback=null),globalThis.dispatchEvent?.(new CustomEvent("ha-ops-encryption-state",{detail:{source:t.source,rows:t.files,complete:!0}})))}async reviewSave(){if(!this.saveReady())return;this.cancelSaveConfirmation();let t=this.displayEpoch,e=this.result,C=this.candidateSelectionIdentity();this.pending=!0,this.saveReview=null,this.saveMessage="",this.error="",this.parentsAck=!1;try{let r=await this.runCommand("native_review_save",{selected:[...this.selectedFiles].filter(i=>this.result.patches.some(V=>V.path===i&&V.eligible!==!1&&V.entry_kind!=="directory")),selected_directories:[...this.selectedFiles].filter(i=>this.result.patches.some(V=>V.path===i&&V.eligible!==!1&&V.entry_kind==="directory")),subject:this.saveSubject,candidates:this.captureCandidates(),...this.result?.ticket?{preview_ticket:this.result.ticket}:{}});C&&C===this.candidateSelectionIdentity()&&t===this.displayEpoch&&e===this.result&&["connected","http"].includes(this.connection)&&(this.saveReview=r?.native_result?.review_id?r.native_result:null,this.saveReview||(this.saveMessage="Review is diagnostic only; request a fresh Review Save."))}catch(r){this.error=r.message}finally{this.pending=!1}}async confirmSave(t,e){if(e?.type!=="confirm"||!this.currentSaveConfirmation(t)||["encryption","selection"].includes(t.original?.purpose)&&t.review.parent_required&&!t.parentsAck){this.cancelSaveConfirmation(t);return}let C=["encryption","selection"].includes(t.original?.purpose),r=this.encryptionEpoch,i=this.config?.source,V={};C&&(this.encryptionFeedbackAttempt=V,this.encryptionFeedback=null);let L=C?[]:[...this.selectedFiles].map(s=>this.nativeDraftKey(s)),o=!1,M={review_id:t.review.review_id,parents_ack:t.parentsAck,scope_ack:!!t.review.scope_changed};this.cancelSaveConfirmation(),this.pending=!0,this.invalidateResult(),this.error="";try{let s=await this.runCommand("native_save",M);if((!C||this.encryptionFeedbackAttempt===V)&&(this.saveMessage=this.nativeSaveMessage(s)),C&&this.encryptionFeedbackAttempt===V&&(this.encryptionFeedback=s.encryption_feedback||{phase:s?.native_result?.published===!0||s?.native_result?.selection_applied===!0?"published":"unknown",message:s?.native_result?.published===!0||s?.native_result?.selection_applied===!0?s.native_result.message||"Selection changes applied to Git.":"Publication outcome is unknown. Use [Inspect Save publication]; do not retry publication."}),t.original?.purpose==="selection"&&(s?.native_result?.published===!0||s?.native_result?.selection_applied===!0)&&(o=!0,this.localAcceptedCommit=s.native_result.commit,this.localAcceptedRevision=this.localSelectionRevision),s?.native_result?.published===!0)for(let n of L)this.nativeDrafts.delete(n)}catch(s){C?this.encryptionFeedbackAttempt===V&&r===this.encryptionEpoch&&i===this.config?.source&&(this.encryptionFeedback=s.encryptionFeedback||{phase:"unknown",message:"Publication outcome is unknown. Use [Inspect Save publication]; do not retry publication."},this.saveMessage=""):this.error=s.message}finally{this.pending=!1,C&&["connected","http"].includes(this.connection)&&(await this.updateComplete,await this.encryptionAction("status"),o&&(await this.updateComplete,await this.refreshTree()))}}async inspectSave(){let t=this.config?.save_operation;if(this.pending||!t||!t.inspect_available||!["connected","http"].includes(this.connection))return;let e=this.localSelectionRevision,C=this.config?.source,r=null;this.pending=!0,this.invalidateResult(),this.error="";try{let V=await this.runCommand("native_inspect_save",{operation_id:t.operation_id});this.saveMessage=this.nativeSaveMessage(V),this.localSelectionEnabled()&&V?.ok!==!1&&(V?.native_result?.published===!0||V?.native_result?.selection_applied===!0)&&typeof V.native_result.commit=="string"&&(r=V.native_result.commit)}catch(V){this.error=V.message}finally{this.pending=!1}if(!r)return;await this.updateComplete;let i=()=>this.isConnected!==!1&&["connected","http"].includes(this.connection)&&!this.pending&&!this.blocked&&(!this.config?.save_operation||this.config.save_operation.operation_id===t.operation_id)&&[C,r].includes(this.config?.source);!i()||e!==this.localSelectionRevision||(this.localAcceptedCommit=r,this.localAcceptedRevision=e,await this.encryptionAction("status"),i()&&await this.refreshTree())}async loadHistory(t=0){if(this.blocked||this.pending||this.dirty||!this.config?.prepared||!["connected","http"].includes(this.connection))return;let e=this.history;this.invalidateResult();let C=this.displayEpoch;this.pending=!0,this.error="";try{let r=await this.runCommand("native_history",t?{offset:t,source:e?.source,scope:e?.scope}:{});C===this.displayEpoch&&["connected","http"].includes(this.connection)&&(this.history=r?.native_result||null)}catch(r){this.error=r.message}finally{this.pending=!1}}async chooseHistory(t){if(this.blocked||this.pending||!["connected","http"].includes(this.connection)||!this.history?.commits.some(C=>C.commit===t))return;this.applyReview=null,this.applyConfirmOpen=!1,this.historyDiff=null,this.historySelected=new Set;let e=++this.displayEpoch;this.pending=!0,this.error="";try{let C=await this.runCommand("native_history_diff",{commit:t});e===this.displayEpoch&&["connected","http"].includes(this.connection)&&(this.historyDiff=C?.native_result||null)}catch(C){this.error=C.message}finally{this.pending=!1}}toggleHistory(t,e,C){if(this.blocked||this.pending||!["connected","http"].includes(this.connection)||!this.historyDiff?.paths.includes(t)){C&&(C.checked=this.historySelected.has(t));return}let r=new Set(this.historySelected);e?r.add(t):r.delete(t),this.historySelected=r,this.applyReview=null,this.applyConfirmOpen=!1}async reviewRestore(){if(this.blocked||this.pending||this.dirty||!this.historyDiff||!this.historySelected.size||!["connected","http"].includes(this.connection))return;let t=this.displayEpoch,e=this.historyDiff;this.applyReview=null,this.applyConfirmOpen=!1,this.applyAck=!1,this.applyParentsAck=!1,this.applyBackupAck=!1,this.pending=!0,this.error="";try{let C=await this.runCommand("native_review_restore",{commit:e.commit,selected:[...this.historySelected]});t===this.displayEpoch&&e===this.historyDiff&&["connected","http"].includes(this.connection)&&(this.applyReview=C?.native_result?.review_id?C.native_result:null)}catch(C){this.error=C.message}finally{this.pending=!1}}historyTemplate(t){return a`<vaadin-button theme="secondary" data-testid="native-history" ?disabled=${t||this.dirty||!this.config?.prepared} @click=${()=>this.loadHistory()}>Git History</vaadin-button>
      ${this.history?a`<h3>Reachable Git history</h3><p>Prepared source: <code>${this.history.source}</code></p>
        ${this.history.commits.map(e=>a`<p><vaadin-button theme="secondary" ?disabled=${t} @click=${()=>this.chooseHistory(e.commit)}>${e.subject} — ${e.date}</vaadin-button> <code>${e.commit}</code></p>`)}
        ${this.history.next_offset!==null?a`<vaadin-button theme="secondary" ?disabled=${t} @click=${()=>this.loadHistory(this.history.next_offset)}>Next history page</vaadin-button>`:a`<p>End of reachable history.</p>`}`:l}
      ${this.historyDiff?a`<h3>Historical raw Git diff</h3><p>${this.historyDiff.semantics}: <code>${this.historyDiff.commit}</code></p><pre>${this.historyDiff.patch||"No selected-scope content changes in this commit."}</pre>
        <h4>Choose exact Restore files</h4><p>Restore replaces newer selected edits with this historical state. Files absent in the selected commit are deleted. Other files remain unchanged.</p>
        ${this.historyDiff.paths.map(e=>a`<p><vaadin-checkbox .label=${`Restore file: ${e}`} .checked=${this.historySelected.has(e)} ?disabled=${t} @change=${C=>this.toggleHistory(e,C.target.checked,C.target)}></vaadin-checkbox></p>`)}
        <vaadin-button theme="secondary" data-testid="native-review-restore" ?disabled=${t||!this.historySelected.size} @click=${()=>this.reviewRestore()}>Restore Preview</vaadin-button>`:l}`}applyAttributesText(t){let e=C=>typeof C=="number"?C.toString(8).padStart(4,"0"):C;return JSON.stringify((t||[]).map(C=>({...C,current:C.current?{...C.current,mode:e(C.current.mode)}:null,changes:Object.fromEntries(Object.entries(C.changes||{}).map(([r,i])=>[r,r==="mode"?{before:e(i.before),after:e(i.after)}:i]))})),null,2)}setApplyAcknowledgement(t,e,C){if(["applyAck","applyParentsAck","applyBackupAck"].includes(t)){if(this.blocked||this.pending||this.scopeDirty||this.dirty||this.applyReview?.candidate_paths&&this.applyCandidateIdentity!==this.candidateSelectionIdentity()||!this.applyReview||!["connected","http"].includes(this.connection)||t==="applyBackupAck"&&!this.applyReview.backup_warning){C&&(C.checked=this[t]);return}this[t]=!!e,C&&(C.checked=this[t])}}async reviewApply(){if(this.fileChoiceBlocked()||this.dirty||!this.selectedFiles.size)return;let t=this.displayEpoch,e=this.result,C=this.candidateSelectionIdentity();this.pending=!0,this.applyReview=null,this.applyAck=!1,this.applyParentsAck=!1,this.applyBackupAck=!1,this.error="";try{let r=await this.runCommand("native_review_apply",{selected:[...this.selectedFiles].filter(i=>this.result.patches.some(V=>V.path===i&&V.eligible!==!1&&V.entry_kind!=="directory")),selected_directories:[...this.selectedFiles].filter(i=>this.result.patches.some(V=>V.path===i&&V.eligible!==!1&&V.entry_kind==="directory")),candidates:this.captureCandidates(),...this.result?.ticket?{preview_ticket:this.result.ticket}:{}});C&&C===this.candidateSelectionIdentity()&&t===this.displayEpoch&&e===this.result&&["connected","http"].includes(this.connection)&&(this.applyReview=r?.native_result?.review_id?r.native_result:null,this.applyCandidateIdentity=C)}catch(r){this.error=r.message}finally{this.pending=!1}}async confirmApply(){if(this.blocked||this.pending||!this.applyReview||this.applyReview.file_metadata_required&&!this.applyAck||this.applyReview.parent_required&&!this.applyParentsAck||this.applyReview.backup_unavailable||this.applyReview.backup_warning&&!this.applyBackupAck||!["connected","http"].includes(this.connection))return;let t=[...this.selectedFiles].map(C=>this.nativeDraftKey(C)),e={review_id:this.applyReview.review_id,metadata_ack:this.applyAck,backup_ack:this.applyBackupAck,parents_ack:this.applyParentsAck};this.pending=!0,this.invalidateResult(),this.error="";try{let C=await this.runCommand("native_apply",e);if(C?.ok&&C.native_result)for(let r of t)this.nativeDrafts.delete(r);this.applyMessage=C?.native_result?.message||C?.message||"Apply command recorded; inspect recovery."}catch(C){this.error=C.message}finally{this.pending=!1}}recoveryActionCurrent(t){let e=this.config?.apply_operation?.operation_id||this.config?.apply_status?.command_id;return this.recoveryAction===t&&this.isConnected!==!1&&(!e||e===t.ownerId)}rollbackUnconfirmed(t){return!!(this.rollbackReceipt&&this.rollbackReceipt.ownerId===t?.operation_id&&!this.rollbackReceipt.settled)}showRollbackReceipt(){let t=this.rollbackReceipt,e=this.recoveryAction;!t||this.config?.apply_operation?.operation_id&&this.config.apply_operation.operation_id!==t.ownerId||t.settled&&e?.command==="native_rollback_apply"&&e.ownerId===t.ownerId&&(this.pending=!1,this.recoveryError?.action===e&&this.error===this.recoveryError.message&&(this.error="",this.recoveryError=null))}storageConfirmationCurrent(){let t=this.storageConfirmation,e=this.config?.apply_operation;return!!(t&&e?.storage&&e?.write_phase==="storage_awaiting_confirmation"&&e?.recovery_status?.confirmation_available&&t.operationId===e.operation_id&&t.confirmationId===e.storage_user_check?.confirmation_id&&t.generation===e.generation)}openStorageConfirmation(){let t=this.config?.apply_operation;this.pending||!t?.recovery_status?.confirmation_available||!t.storage_user_check?.confirmation_id||(this.storageConfirmation=Object.freeze({operationId:t.operation_id,confirmationId:t.storage_user_check.confirmation_id,generation:t.generation}),this.recoveryConfirm="native_leave_apply")}storageLifecycleConfirmationCurrent(t=this.recoveryConfirm){let e=this.storageLifecycleConfirmation,C=this.config?.apply_operation,r=t==="native_stop_storage_core"?"stop":t==="native_start_storage_core"?"start":null;return!!(r&&e&&e.command===t&&C?.storage&&C.available&&C.recovery_status?.[r+"_available"]&&e.operationId===C.operation_id&&e.generation===C.generation&&e.identity===C.recovery_status?.[r+"_identity"])}openStorageLifecycleConfirmation(t){let e=this.config?.apply_operation,C=t==="native_stop_storage_core"?"stop":t==="native_start_storage_core"?"start":null;this.pending||!C||!e?.available||!e.recovery_status?.[C+"_available"]||!e.recovery_status?.[C+"_identity"]||(this.storageLifecycleConfirmation=Object.freeze({command:t,operationId:e.operation_id,generation:e.generation,identity:e.recovery_status[C+"_identity"]}),this.recoveryConfirm=t)}async resolveApply(t,e=!1){if(!["native_inspect_apply","native_rollback_apply","native_leave_apply","native_verify_apply","native_reboot_host","native_stop_storage_core","native_start_storage_core"].includes(t))return;let C=this.config?.apply_operation;if(this.pending||!C?.available||!["connected","http"].includes(this.connection)||C.storage&&["native_verify_apply","native_reboot_host"].includes(t)||C.storage&&t==="native_leave_apply"&&(!e||!this.storageConfirmationCurrent())||["native_stop_storage_core","native_start_storage_core"].includes(t)&&(!e||!this.storageLifecycleConfirmationCurrent(t))||t==="native_reboot_host"&&(this.rebootAttempted===C.operation_id||!e||!C.recovery_status?.reboot_available||this.recoveryRemaining(C)>0)||t==="native_verify_apply"&&(!e||!C.recovery_status?.verify_available)||t==="native_rollback_apply"&&(C.recovery_status?.rollback_blocked||this.rollbackUnconfirmed(C)))return;t==="native_reboot_host"&&(this.rebootAttempted=C.operation_id);let r=this.storageConfirmation,i=this.storageLifecycleConfirmation;this.storageConfirmation=null,this.storageLifecycleConfirmation=null;let V={command:t,ownerId:C.operation_id};this.recoveryAction=V,t==="native_rollback_apply"&&(this.applyMessage=""),this.recoveryConfirm=null,this.pending=!0,this.invalidateResult(),this.error="";try{let L=await this.runCommand(t,{operation_id:C.operation_id,...["native_stop_storage_core","native_start_storage_core"].includes(t)?{lifecycle_identity:i.identity}:{},...C.storage&&t==="native_leave_apply"?{confirmation_id:r.confirmationId}:{},...["native_reboot_host","native_stop_storage_core","native_start_storage_core"].includes(t)||C.storage&&t==="native_leave_apply"?{confirmed:!0}:{}});if(!this.recoveryActionCurrent(V)||L?.observerDetached)return;t!=="native_rollback_apply"&&(this.applyMessage=[L?.native_result?.message||L?.message||"Recovery command recorded",L?.native_result?.reason].filter(Boolean).join(" ")),this.showRollbackReceipt()}catch(L){if(!this.recoveryActionCurrent(V))return;t==="native_rollback_apply"&&this.rollbackReceipt?.settled&&this.rollbackReceipt.ownerId===V.ownerId||(this.error=L.message,this.recoveryError={action:V,message:L.message})}finally{this.recoveryActionCurrent(V)&&(this.pending=!1)}}storageAttemptText(t){return{never_sent:"not sent",unknown:"unconfirmed",returned_success:"request completed",returned_error:"request returned an error"}[t?.outcome]||"no recorded request"}storageRecoveryMessage(t){return t?.write_phase==="storage_rolled_back"&&t?.storage_rollback_receipt?"Storage Roll Back completed. Awaiting separate Start Core confirmation.":t?.write_phase==="storage_awaiting_confirmation"&&t?.storage_user_check&&t?.recovery_status?.confirmation_available?"Core is ready. Check your changes, then Confirm Changes to discard the Snapshot.":Object.values(t?.storage_lifecycle||{}).some(e=>e?.outcome==="unknown")?"A Core lifecycle request has an unconfirmed outcome. Recovery requests remain fenced until it is safely resolved.":t?.write_phase==="storage_awaiting_confirmation"&&t?.storage_user_check?"Changes are waiting for confirmation. Technical readiness must be restored before confirming.":t?.recovery_status?.stop_available?"Core did not reach verified readiness. Confirm Stop Core before Roll Back.":t?.recovery_status?.start_available?"Storage is restored. Confirm Start Core separately.":"Inspect storage recovery status before continuing. Nothing repeats automatically."}applyTemplate(t,e=!0){let C=this.applyReview,r=e?this.config?.apply_operation:null,i=C?.write_policy==="restore";return a`${e&&this.rollbackReceipt?a`<p role="status" aria-live="polite" data-testid="native-rollback-status" data-status=${this.rollbackReceipt.kind}>${this.rollbackReceipt.message}</p>`:l}${this.result&&this.result.intent!=="save"?a`<div class="review-actions">${C?l:this.selectedCountTemplate()}<vaadin-button theme="secondary" data-testid="native-review-apply" ?disabled=${t||this.dirty||!this.selectedFiles.size} @click=${()=>this.reviewApply()}>Apply</vaadin-button></div>`:l}
      ${C?a`<h3>${i?"Review exact historical Restore":"Review Apply to Home Assistant"}</h3>${i?a`<p>Historical target <code>${C.target_commit}</code></p>`:l}<p>${C.message}</p>${C.candidate_paths?.length?a`<p>Result syntax checked. Configuration and Core readiness are checked during Apply. Afterward, check your changes and confirm they work.</p>`:l}${(C.candidate_noops||[]).map(V=>a`<p>No content changes: ${V}</p>`)}${C.service_policy?a`<p data-testid="native-apply-lifecycle">${C.storage?i?"Stop Core, restore exact historical bytes and attributes, check configuration, then Start Core and verify readiness":"Stop Core, apply the exact reviewed .storage patch, check configuration, then start Core and verify readiness":"After validation: "+(C.service_policy.restart?"restart Core once and verify readiness":"use the reviewed reload policy")}. Recovery remains available if the outcome is uncertain.</p>`:l}<p>Source <code>${C.source}</code></p>${C.candidate_paths?.length?l:a`<pre>${C.patch||"Metadata only"}</pre>`}
        <pre>${this.applyAttributesText(C.attributes)}</pre><h4>Selected directory and required creation attributes</h4><pre>${this.applyAttributesText(i?C.parent_changes:C.parent_changes.filter(V=>V.creation||V.selected_metadata))}</pre>
        ${C.parent_required||i?a`<vaadin-checkbox .label=${i?"Approve required historical parent attributes":"Approve required new parent attributes"} .checked=${this.applyParentsAck} ?disabled=${t} @change=${V=>this.setApplyAcknowledgement("applyParentsAck",V.target.checked,V.target)}></vaadin-checkbox>`:l}
        ${C.attributes.length||i?a`<vaadin-checkbox .label=${i?"Approve all exact historical file UID, GID and full modes":"Approve displayed file attribute deltas and required creation attributes"} .checked=${this.applyAck} ?disabled=${t} @change=${V=>this.setApplyAcknowledgement("applyAck",V.target.checked,V.target)}></vaadin-checkbox>`:l}
        <p>Backup admission: ${C.backup_status}</p>
        ${C.backup_warning?a`<vaadin-button theme="secondary" ?disabled=${t||C.backup_unavailable||this.applyBackupAck} @click=${()=>this.setApplyAcknowledgement("applyBackupAck",!0)}>Acknowledge</vaadin-button><span>${this.applyBackupAck?"Acknowledged for this Apply.":"A fresh backup is missing or stale for this Apply."}</span>`:l}
        <div class="review-actions">${this.result&&!i?this.selectedCountTemplate():l}<vaadin-button theme="secondary" data-testid="native-confirm-apply" ?disabled=${t||C.file_metadata_required&&!this.applyAck||C.parent_required&&!this.applyParentsAck||C.backup_unavailable||C.backup_warning&&!this.applyBackupAck} @click=${()=>{!t&&this.applyReview&&(this.applyConfirmOpen=!0)}}>${i?"Confirm exact Restore":"Confirm Apply"}</vaadin-button></div>
        <vaadin-confirm-dialog confirm-theme="primary" cancel-theme="secondary" reject-theme="secondary" .opened=${this.applyConfirmOpen} .header=${i?"Replace selected files exactly?":"Apply reviewed patch?"} .confirmText=${i?"Restore exact historical state":"Apply to Home Assistant"} cancel-button-visible @cancel=${()=>{this.applyConfirmOpen=!1,i&&this.chooseHistory(this.historyDiff?.commit)}} @confirm=${()=>this.confirmApply()}><p>${i?"Replace selected bytes, existence and required historical attributes. Newer selected edits are overwritten.":"Apply only this immutable patch and explicitly approved attributes."} ${C.storage?"Core is stopped before the Snapshot is captured. Any selected change while stopping requires a new Review.":"A recovery point is captured first."} ${!C.storage&&C.service_policy?.restart?"Successful validation is followed by one Core restart; this replaces YAML and theme reloads.":""}</p></vaadin-confirm-dialog>`:l}
      ${r?a`<p role="status" data-testid="native-recovery-summary">${r.storage?this.storageRecoveryMessage(r):`Native ${r.write_policy==="restore"?"exact Restore":"Apply"} ${r.phase}. Recovery is explicit; nothing repeats on reload.`}</p>
        ${r.storage?a`<p>Whole .storage recovery. Roll Back rewinds ALL storage changes since the stopped Snapshot, including credentials and integration settings. Roll Back leaves Core stopped. Private copies can enter whole-config backups. Lifecycle requests never repeat automatically. Roll Back requires positively stopped Core and no pending Start; no automatic compensation. Stop: ${this.storageAttemptText(r.storage_lifecycle?.stop)}. Start: ${this.storageAttemptText(r.storage_lifecycle?.start)}. ${r.recovery_status?.reason||""}</p>`:l}
        ${r.storage&&r.write_phase==="storage_awaiting_confirmation"&&r.storage_user_check?a`<section class="storage-user-check" role="status" data-testid="storage-user-check"><h3>Check changes</h3><p>Check that your Home Assistant configuration and components work as intended. The private whole-storage Snapshot is retained until you confirm.</p><vaadin-button theme="warning" class="storage-confirm" data-testid="native-confirm-storage-changes" ?disabled=${this.pending||!r.available||!r.recovery_status?.confirmation_available||!["connected","http"].includes(this.connection)} @click=${()=>this.openStorageConfirmation()}>Confirm Changes</vaadin-button></section>`:l}
        ${r.storage?a`<p>Recovery attempts: ${Object.entries(r.storage_lifecycle||{}).filter(([V,L])=>V.startsWith("recovery_")&&L?.outcome).map(([V,L])=>`${V.replaceAll("_"," ")}: ${this.storageAttemptText(L)}`).join("; ")||"no recorded request"}.</p>
          <vaadin-button theme="secondary" data-testid="native-stop-storage-core" ?disabled=${this.pending||!r.available||!r.recovery_status?.stop_available||!["connected","http"].includes(this.connection)} @click=${()=>this.openStorageLifecycleConfirmation("native_stop_storage_core")}>Stop Core</vaadin-button>
          <vaadin-button theme="secondary" data-testid="native-start-storage-core" ?disabled=${this.pending||!r.available||!r.recovery_status?.start_available||!["connected","http"].includes(this.connection)} @click=${()=>this.openStorageLifecycleConfirmation("native_start_storage_core")}>Start Core</vaadin-button>
          <vaadin-confirm-dialog confirm-theme="primary" cancel-theme="secondary" reject-theme="secondary" .opened=${["native_stop_storage_core","native_start_storage_core","native_storage_rollback","native_leave_apply"].includes(this.recoveryConfirm)} .header=${this.recoveryConfirm==="native_leave_apply"?"Confirm checked changes and discard Snapshot?":this.recoveryConfirm==="native_stop_storage_core"?"Stop Core for storage recovery?":this.recoveryConfirm==="native_start_storage_core"?"Start Core after Roll Back?":"Roll Back all Home Assistant storage?"} confirm-text="Confirm" cancel-button-visible @cancel=${()=>{this.recoveryConfirm=null,this.storageConfirmation=null,this.storageLifecycleConfirmation=null}} @confirm=${()=>this.resolveApply(this.recoveryConfirm==="native_storage_rollback"?"native_rollback_apply":this.recoveryConfirm,!0)}><p>Operation ${r.operation_id}. ${this.recoveryConfirm==="native_leave_apply"?"I checked that the Home Assistant configuration and components work as intended. Finish this operation and discard its private whole-storage Snapshot.":this.recoveryConfirm==="native_stop_storage_core"?"Send one non-forced Stop Core request. Roll Back remains a separate action.":this.recoveryConfirm==="native_start_storage_core"?"Check the exact restored receipt and configuration, then send one Start Core request. Core may migrate storage. Readiness is checked afterward.":"Rewind the entire .storage tree to the private stopped Snapshot, including credentials, settings and unselected changes. Core remains stopped. Private copies can enter whole-config backups."} An unknown response never enables an automatic retry.</p></vaadin-confirm-dialog>`:l}
        <vaadin-button theme="secondary" data-testid="native-inspect-apply" ?disabled=${this.pending||!r.available||!["connected","http"].includes(this.connection)} @click=${()=>this.resolveApply("native_inspect_apply")}>${r.write_policy==="restore"?"Inspect Restore":"Inspect Apply"}</vaadin-button>
        <vaadin-button theme="secondary" data-testid="native-rollback-apply" ?disabled=${this.pending||this.rollbackUnconfirmed(r)||!r.available||r.recovery_status?.rollback_blocked||!["connected","http"].includes(this.connection)} @click=${()=>{r.storage?this.recoveryConfirm="native_storage_rollback":this.resolveApply("native_rollback_apply")}}>Roll Back</vaadin-button>
        ${!r.storage&&r.lifecycle&&!["returned_success","returned_error","never_sent"].includes(r.lifecycle.outcome)?a`<p data-testid="native-calm-wait">Please allow Home Assistant time to recover. Last observed Core readiness: ${r.recovery_status?.core||"unknown"}. Elapsed: ${Math.max(0,300-this.recoveryRemaining(r))} seconds of the original 300-second wait. Original deadline: ${this.recoveryDeadline(r)}. No restart or reboot repeats automatically.</p><p>Restart response: ${r.lifecycle.outcome}. The original request is never repeated. ${r.recovery_status?.rollback_blocked?"Roll Back is blocked until a verified new host boot because the old restart could still execute.":""}</p>
          ${r.recovery_status?.reboot?a`<p>Host reboot attempt: ${r.recovery_status.reboot.outcome}. This attempt is consumed and will not repeat. ${!r.recovery_status.new_boot&&!["returned_error","never_sent"].includes(r.recovery_status.reboot.outcome)?"Core readiness cannot settle a possible host reboot; Verify waits for a positively new host boot.":""}</p>`:l}
          <vaadin-button theme="secondary" data-testid="native-verify-apply" ?disabled=${this.pending||!r.available||!r.recovery_status?.verify_available||!["connected","http"].includes(this.connection)} @click=${()=>{!this.pending&&r.available&&r.recovery_status?.verify_available&&(this.recoveryConfirm="native_verify_apply")}}>Verify Apply</vaadin-button>
          <vaadin-button theme="secondary" data-testid="native-reboot-host" ?disabled=${this.pending||this.rebootAttempted===r.operation_id||!r.available||!r.recovery_status?.reboot_available||this.recoveryRemaining(r)>0||!["connected","http"].includes(this.connection)} @click=${()=>{!this.pending&&r.available&&r.recovery_status?.reboot_available&&!this.recoveryRemaining(r)&&(this.recoveryConfirm="native_reboot_host")}}>${this.recoveryRemaining(r)>0?`Reboot HA (${this.recoveryRemaining(r)})`:"Reboot HA"}</vaadin-button>
          <vaadin-confirm-dialog confirm-theme="primary" cancel-theme="secondary" reject-theme="secondary" .opened=${!!this.recoveryConfirm} .header=${this.recoveryConfirm==="native_reboot_host"?"Reboot Home Assistant host?":"Verify current Apply configuration?"} confirm-text="Confirm" cancel-button-visible @cancel=${()=>{this.recoveryConfirm=null,this.storageConfirmation=null,this.storageLifecycleConfirmation=null}} @confirm=${()=>this.resolveApply(this.recoveryConfirm,!0)}><p>${this.recoveryConfirm==="native_reboot_host"?"Send one non-forced host reboot request. This interrupts Home Assistant and the other Apps on this host. The original recovery point remains. A lost response never enables a retry.":"Verify current selected files, attributes, Home Assistant configuration and readiness. This does not prove the original restart outcome or count. A late same-boot restart cannot be ruled out."}</p></vaadin-confirm-dialog>`:l}
        ${!r.storage&&!r.app_service&&(!r.lifecycle||["returned_success","returned_error","never_sent"].includes(r.lifecycle.outcome))?a`<vaadin-button theme="secondary" data-testid="native-leave-apply" ?disabled=${this.pending||!r.available||!["connected","http"].includes(this.connection)} @click=${()=>this.resolveApply("native_leave_apply")}>Leave as Is</vaadin-button>`:l}`:l}
      ${this.applyMessage&&this.applyMessage!==this.rollbackReceipt?.message?a`<p role="status">${this.applyMessage}</p>`:l}`}selectedCountTemplate(){let t=this.result?.patches||[];return a`<span role="status" data-testid="native-selected-count">Selected entries: ${[...this.selectedFiles].filter(e=>t.some(C=>C.path===e&&C.eligible!==!1)).length} / ${t.filter(e=>e.eligible!==!1).length}</span>`}shortSource(t){return String(t||"").slice(0,12)}saveScopeTemplate(t,e=!1){if(!t?.scope_changed)return l;if(["encryption","selection"].includes(t.purpose))return a`<p>Publish reviewed tracking metadata and explicit encryption changes to Git. Plain tracked file contents are saved separately with [Commit].</p>${(t.exclusions||[]).length?a`<h4>Stop tracking in Git</h4><ul>${t.exclusions.map(r=>a`<li><code>${r}</code></li>`)}</ul>`:l}`;let C=t.exclusions||[];return C.length?a`<p>Stop tracking ${C.length} ${C.length===1?"file":"files"} in Git</p><vaadin-details><vaadin-details-summary slot="summary">Show files</vaadin-details-summary>${C.map(r=>a`<code class="folder-path">${r}</code>`)}</vaadin-details>`:e?a`<p>Save the list of tracked folders to Git.</p>`:l}saveTemplate(t){let e=this.saveReview,C=this.saveConfirmation,r=["encryption","selection"].includes(e?.purpose),i=(e?.selected_directories||[]).filter(o=>this.rowMetadataText(o)),V=(e?.parent_changes||[]).filter(o=>this.rowMetadataText(o)),L=C?.review.exclusions||[];return a`${this.config?.save_operation?a`<p role="status">${this.config.save_operation.phase==="recovery_required"?"Native Save publication is fenced. Inspect checks evidence and never retries publication.":"Save is running. Other actions remain disabled."}</p><vaadin-button theme="secondary" data-testid="native-inspect-save" ?disabled=${this.pending||!this.config.save_operation.inspect_available||!["connected","http"].includes(this.connection)} @click=${()=>this.inspectSave()}>Inspect Save publication</vaadin-button>`:l}
      ${this.saveMessage?a`<p role="status" data-testid="native-save-message">${this.saveMessage}</p>`:l}
      ${this.result&&this.result.intent!=="apply"?a`<div class="save-footer">${e?l:this.selectedCountTemplate()}<label for="git-commit-title" @click=${()=>this.renderRoot?.querySelector("#git-commit-title")?.focus()}>Git Commit Title</label><vaadin-text-field id="git-commit-title" .accessibleName=${"Git Commit Title"} .value=${this.saveSubject} ?disabled=${t} @value-changed=${o=>this.setSaveSubject(o.detail.value)}></vaadin-text-field><div class="selection-action">
        <vaadin-button theme="secondary" data-testid="native-review-save" ?disabled=${t||this.dirty||this.scopeDirty} @click=${()=>this.reviewSave()}>Commit</vaadin-button></div></div>`:l}
      ${e&&!r?a`<section data-testid="native-save-review"><h3>${r?"Review Encryption Publication":"Commit confirmation"}</h3>${(e.files||[]).some(o=>o.candidate)?a`<p>Result syntax checked; Home Assistant semantics are not validated by Commit.</p>`:l}${(e.files||[]).filter(o=>o.candidate?.noop).map(o=>a`<p>No content changes: ${o.path}</p>`)}<p>Source <code title=${e.source}>${this.shortSource(e.source)}</code>, branch <code>${e.branch}</code></p><p>Git Commit Title: ${e.subject}</p>
        ${r?a`<ul>${e.files.map(o=>a`<li><code>${o.path}</code>: ${o.action}; source: ${o.encryption_source}${o.tracking_added?"; add exact file tracking":""}</li>`)}</ul>`:l}
        ${(e.files||[]).filter(o=>o.patch||this.rowMetadataText(o.metadata)).map(o=>a`<vaadin-details opened><vaadin-details-summary slot="summary">${o.path}</vaadin-details-summary>${this.rowMetadataText(o.metadata)?a`<p>${this.rowMetadataText(o.metadata)}</p>`:l}${o.patch&&!o.candidate?a`<pre>${o.patch}</pre>`:l}</vaadin-details>`)}
        ${i.length?a`<h4>Selected folder properties</h4>${i.map(o=>a`<p><code>${o.path}</code>: ${this.rowMetadataText(o)}</p>`)}`:l}
        ${V.length?a`<h4>Parent folder properties</h4>${V.map(o=>a`<p><code>${o.path}</code>: ${this.rowMetadataText(o)}</p>`)}`:l}
        ${e.parent_required?a`<vaadin-checkbox label="Include folder properties needed to restore these files" .checked=${this.parentsAck} ?disabled=${t} @change=${o=>this.setSaveAcknowledgement("parents",o.target.checked,o.target)}></vaadin-checkbox>`:l}
        ${this.saveScopeTemplate(e)}
        ${(e.ambiguous_preserved||[]).length?a`<p>Unproven old ownership: these repository entries are preserved.</p>${e.ambiguous_preserved.map(o=>a`<p><code>${o}</code></p>`)}`:l}
        <div class="review-actions">${r?l:this.selectedCountTemplate()}<vaadin-button theme="secondary" data-testid="native-confirm-save" ?disabled=${t||!r&&(this.dirty||this.scopeDirty)||e.parent_required&&!this.parentsAck} @click=${()=>this.openSaveConfirmation()}>${r?"Confirm Encryption Publication":"Confirm Save to Git"}</vaadin-button></div>
      </section>`:l}
      <vaadin-confirm-dialog class=${r?"encryption-publication-dialog":""} confirm-theme="primary" cancel-theme="secondary" reject-theme="secondary" .opened=${!!C&&this.saveConfirmOpen&&!t} .accessibleDescriptionRef=${"native-save-confirmation-description"} header=${e?.purpose==="selection"?"Apply Reviewed Selection Changes?":r?"Publish Reviewed Encryption?":"Publish reviewed Save?"} .confirmText=${e?.purpose==="selection"?"Apply Selection Changes":r?"Apply Encryption":L.length?"Stop tracking and save to Git":"Save to Git"} cancel-button-visible @confirm=${o=>this.confirmSave(C,o)} @cancel=${()=>this.cancelSaveConfirmation(C)} @opened-changed=${o=>{!o.detail.value&&this.saveConfirmation===C&&this.cancelSaveConfirmation()}}><p id="native-save-confirmation-description">${e?.purpose==="selection"?"Apply the reviewed tracking and encryption changes to":r?"Publish the reviewed encryption changes to":"Save the reviewed changes to"} <code>${C?.review.branch||""}</code>?</p><p>${C?.review.subject||""}</p>
        ${r?a`<section class="encryption-publication-review" aria-label="Reviewed Encryption Changes"><p>Source <code>${e.source}</code></p><ul>${e.files.map(o=>a`<li><code>${o.path}</code>: ${o.action}; source: ${o.encryption_source}${o.tracking_added?"; add exact file tracking":""}${o.key_id?a`<br>Key: <code>${o.key_id}</code>`:l}</li>`)}</ul>
        ${V.length?a`<h4>Required Parent Properties</h4>${V.map(o=>a`<p><code>${o.path}</code>: ${this.rowMetadataText(o)}</p>`)}`:l}
        ${e.parent_required?a`<vaadin-checkbox label="Include folder properties needed to restore these files" .checked=${this.parentsAck} ?disabled=${t} @change=${o=>this.setSaveAcknowledgement("parents",o.target.checked,o.target)}></vaadin-checkbox>`:l}</section><vaadin-button slot="confirm-button" theme="primary" ?disabled=${t||e.parent_required&&!this.parentsAck}>${e?.purpose==="selection"?"Apply Selection Changes":"Apply Encryption"}</vaadin-button>`:l}
        ${C?this.saveScopeTemplate(C.review,!0):l}<p>Live Home Assistant files remain unchanged.</p></vaadin-confirm-dialog>`}treeName=(t,e,{item:C})=>{if(C.kind==="continuation"){O1(a`<vaadin-button theme="secondary small" data-tree-focus="more" data-tree-focus-path=${C.branch}
        ?disabled=${C.loading||this.blocked||this.pending||this.treeRefreshing}
        @click=${()=>C.error&&C.refreshFailed?C.branch===""?this.refreshTree():this.restoreTreeBranch(C.branch):this.loadBranch(C.branch,!0)}>${C.name}</vaadin-button>`,t);return}let r=this.treeExpanded.has(C.path);O1(a`<div class="tree-name" data-tree-path=${C.path} style=${`--path-depth:${C.level||0}`}>
      ${C.hasChildren?a`<vaadin-button class="tree-disclosure" theme="icon tertiary"
        data-tree-focus-path=${C.path} data-tree-focus="disclosure"
        aria-label=${`${r?"Collapse":"Expand"} folder ${C.path}`} aria-expanded=${String(r)}
        @click=${()=>this.toggleTree(C.path,!this.treeExpanded.has(C.path))}>
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d=${r?a3:n3}></path></svg>
      </vaadin-button>`:a`<span class="file-disclosure-space" aria-hidden="true"></span>`}
      <vaadin-button class="path-copy" theme="icon tertiary" data-tree-focus="copy" data-tree-focus-path=${C.path}
        aria-label=${`Copy full path ${C.path}`} title=${`Copy full path ${C.path}`} @click=${()=>this.copyPath(C.path)}>${this.treeIcon(C)}</vaadin-button>
      <span class="tree-basename" title=${C.path}>${C.name}</span>
    </div>`,t)};encryptionIcon(t){let e=t.encrypted&&t.decrypted;return a`<svg class="tree-icon" viewBox="0 0 24 24" role="img"
      aria-label=${e?"Encrypted \u2014 decrypted":"Encrypted \u2014 locked"}
      data-encryption-icon=${e?"mdi:file-lock-open-outline":"mdi:file-lock-outline"}>
      <title>${e?"Encrypted \u2014 decrypted":"Encrypted \u2014 locked"}</title>
      <path d=${e?r7:H7}></path></svg>`}clearEncryptionInput(){clearTimeout(this.encryptionValidationTimer),this.encryptionInputEpoch++;for(let t of this.encryptionRequests||[])t.purpose==="validation"&&t.controller.abort();this.encryptionImport="",this.encryptionPaste="",this.encryptionFileName="",this.encryptionValidation=null,this.encryptionForm=!1;for(let t of this.renderRoot?.querySelectorAll?.("[data-key-input]")||[])t.value=""}resetEncryptionContext(t=!1){this.encryptionEpoch++;for(let e of this.encryptionRequests||[])e.controller.abort();t||this.clearEncryptionInput(),this.encryptionStatus=null,this.encryptionLoad="idle",this.encryptionError="",this.encryptionNotice="",this.encryptionFeedback=null,this.encryptionFeedbackAttempt=null,this.encryptionManagementError="",this.encryptionIntentUncertain=!1,this.encryptionAcknowledgedIntent=null,this.closeEncryptionHelp(!1)}beginEncryptionWork(){if(this.encryptionOwner)return null;let t={};return t.finished=new Promise(e=>{t.finish=e}),this.encryptionOwner=t,this.encryptionKeyBusy=!0,this.dispatchEvent(new CustomEvent("encryption-busy",{bubbles:!0,composed:!0,detail:!0})),t}endEncryptionWork(t){this.encryptionOwner===t&&(this.encryptionOwner=null,this.encryptionKeyBusy=!1,t.finish(),this.dispatchEvent(new CustomEvent("encryption-busy",{bubbles:!0,composed:!0,detail:!1})),this.encryptionForm&&this.encryptionValidation?.state==="waiting"&&(clearTimeout(this.encryptionValidationTimer),this.encryptionValidationTimer=setTimeout(()=>this.queueKeyValidation(),Math.max(0,(this.encryptionValidationDue||0)-performance.now()))))}editEncryptionInput(t,e="paste"){if(this.encryptionInputEpoch++,clearTimeout(this.encryptionValidationTimer),this.encryptionImport=t,this.encryptionPaste=e==="paste"?t:"",e==="paste"&&(this.encryptionFileName=""),new TextEncoder().encode(t).length>65536||new TextEncoder().encode(JSON.stringify({identity:t})).length>131072){this.encryptionValidation={state:"invalid",message:"Invalid key format"};return}this.encryptionValidation=t.trim()?{state:"waiting"}:null,this.encryptionValidationDue=performance.now()+400,t.trim()&&(this.encryptionValidationTimer=setTimeout(()=>this.queueKeyValidation(),400))}async readEncryptionFile(t){let e=t.target,C=e?.files?.[0],r=this.encryptionEpoch;e&&(e.value=""),this.editEncryptionInput("");let i=++this.encryptionInputEpoch;if(C){if(C.size>65536){this.encryptionValidation={state:"invalid",message:"Invalid key format"};return}try{let V;if(typeof C.arrayBuffer=="function"){let L=await C.arrayBuffer();try{V=new TextDecoder("utf-8",{fatal:!0,ignoreBOM:!0}).decode(L)}catch{r===this.encryptionEpoch&&i===this.encryptionInputEpoch&&this.encryptionForm&&(this.encryptionValidation={state:"invalid",message:"Invalid key format"});return}}else V=await C.text();r===this.encryptionEpoch&&i===this.encryptionInputEpoch&&this.encryptionForm&&(this.encryptionFileName=C.name||"Selected key file",this.editEncryptionInput(V,"file"))}catch{r===this.encryptionEpoch&&i===this.encryptionInputEpoch&&(this.encryptionValidation={state:"error",message:"Key file unavailable. Choose the file again."})}finally{e&&(e.value="")}}}async encryptionRequest(t,e={},C="json",r="read"){let i=this.encryptionEpoch,V=new AbortController,L={controller:V,purpose:r};this.encryptionRequests.add(L);let o,M=new Promise((s,n)=>V.signal.addEventListener("abort",()=>n(Error("Encryption request cancelled. Refresh status before retrying an action.")),{once:!0}));try{return await Promise.race([M,(async()=>{let s=await fetch(new URL(t,U()),{...e,signal:V.signal,cache:"no-store"});if([401,403].includes(s.status))throw i===this.encryptionEpoch&&globalThis.dispatchEvent?.(new CustomEvent("ha-ops-encryption-lock")),Error("Encryption authorization unavailable. Reopen Home Assistant or retry loading keys.");let n=await s[C]();return{response:s,value:n}})(),new Promise((s,n)=>{o=setTimeout(()=>{V.abort(),n(Error("Encryption request timed out. Refresh status before retrying an action."))},4e4)})])}finally{clearTimeout(o),this.encryptionRequests.delete(L)}}async queueKeyValidation(){if(!this.encryptionForm||!this.encryptionImport.trim()||this.encryptionOwner||this.encryptionValidation?.state==="invalid")return;if(this.blocked||this.pending||this.treeRead||this.treeRefreshing){clearTimeout(this.encryptionValidationTimer),this.encryptionValidationTimer=setTimeout(()=>this.queueKeyValidation(),400);return}let t=this.encryptionEpoch,e=this.encryptionInputEpoch,C=this.encryptionImport,r=this.beginEncryptionWork();if(r){this.encryptionValidation={state:"loading"};try{let{response:i,value:V}=await this.encryptionRequest("encryption/validate",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({identity:C})},"json","validation");if(t!==this.encryptionEpoch||e!==this.encryptionInputEpoch||!this.encryptionForm)return;if([401,403].includes(i.status)){globalThis.dispatchEvent?.(new CustomEvent("ha-ops-encryption-lock"));return}if(!i.ok||!V.ok)throw Error("Key validation unavailable. Retry validation.");this.encryptionValidation=V.valid?{...V,state:"valid"}:{state:"invalid",message:"Invalid key format"}}catch{t===this.encryptionEpoch&&e===this.encryptionInputEpoch&&this.encryptionForm&&(this.encryptionValidation={state:"error",message:"Key validation unavailable. Retry validation."})}finally{this.endEncryptionWork(r)}}}closeEncryptionHelp(t=!0){let e=this.encryptionHelpTarget,C=this.encryptionHelpOpen;(C||this.encryptionHelpState!=="idle")&&this.encryptionHelpEpoch++,this.encryptionHelpOpen=!1,this.encryptionHelpText="",this.encryptionHelpState="idle";let r=this.renderRoot?.querySelector?.("vaadin-popover.encryption-help-popover");r&&(t||(r.target=null),r.opened=!1),t||(this.encryptionHelpTarget=null);let i=this.encryptionHelpEpoch;t&&C&&queueMicrotask(()=>{i===this.encryptionHelpEpoch&&!this.encryptionHelpOpen&&this.isConnected&&e?.isConnected&&this.encryptionHelpTarget===e&&e.focus()})}encryptionHelpContent(){if(this.encryptionHelpState==="loading")return a`<p role="status">Loading Help…</p>`;if(this.encryptionHelpState==="error")return a`<p role="alert">Help unavailable.</p><vaadin-button theme="secondary" @click=${()=>this.loadEncryptionHelp()}>Retry Help</vaadin-button>`;let t=this.encryptionHelpText.trim().split(/\n\s*\n/),e=new Set(["Encryption Keys","New Commits","Apply Selected Encryption","Apply Selection Changes","Existing Git Files","New Files","Publication Recovery","Recovery Copies","Encrypted Files"]);return t.map(C=>e.has(C)?a`<h3>${C}</h3>`:a`<p>${C}</p>`)}encryptionHelpTemplate(){return a`<vaadin-popover id="encryption-help" class="encryption-help-popover" aria-label="Encryption Keys — Help" position="bottom-end" width="min(520px, calc(100vw - 24px))"
      .target=${this.encryptionHelpTarget||null} .trigger=${[]} .opened=${this.encryptionHelpOpen} autofocus
      @opened-changed=${t=>{t.target===t.currentTarget&&!t.detail.value&&this.encryptionHelpOpen&&this.closeEncryptionHelp()}}>
      ${this.encryptionHelpOpen?a`<div class="encryption-help-panel"><div class="encryption-help-header"><h2>Encryption Keys — Help</h2><vaadin-button theme="secondary" aria-label="Close Encryption Keys Help" @click=${()=>this.closeEncryptionHelp()}>Close</vaadin-button></div><div class="encryption-help-body">${this.encryptionHelpContent()}</div></div>`:l}
    </vaadin-popover>`}async toggleEncryptionHelp(t){if(this.encryptionHelpOpen){this.closeEncryptionHelp();return}return t?.currentTarget&&(this.encryptionHelpTarget=t.currentTarget),this.encryptionHelpOpen=!0,this.loadEncryptionHelp()}async loadEncryptionHelp(){if(!this.encryptionHelpOpen)return;let t=++this.encryptionHelpEpoch,e=this.encryptionEpoch;this.encryptionHelpState="loading";try{let{response:C,value:r}=await this.encryptionRequest("assets/encryption-help.txt",{},"text");if(!C.ok)throw Error();e===this.encryptionEpoch&&t===this.encryptionHelpEpoch&&this.encryptionHelpOpen&&(this.encryptionHelpText=r,this.encryptionHelpState="loaded")}catch{e===this.encryptionEpoch&&t===this.encryptionHelpEpoch&&this.encryptionHelpOpen&&(this.encryptionHelpState="error")}}retainAcknowledgedEncryptionIntention(){let t=this.encryptionAcknowledgedIntent;if(!t||t.source!==this.config?.source||t.epoch!==this.encryptionEpoch)return;let e=this.encryptionStatus||{},C=e.files||[],r=t.prior,i={...r,path:t.path,intended_encrypt:t.enabled,encryption_pending:t.enabled?r.encrypted?null:!0:!!r.encrypted,intention_acknowledged:!0,acknowledged_action:t.enabled?"Encrypt Intention Accepted":r.encrypted?"Unencrypted Intention Accepted":"Cancellation Accepted"};this.syncEncryptionRows([i],t.source),this.encryptionStatus={...e,status_unavailable:!0,files:C.some(V=>V.path===t.path)?C.map(V=>V.path===t.path?i:V):[...C,i]},this.encryptionLoad=Object.keys(e.keys||{}).length?"loaded":"empty",this.encryptionIntentUncertain=!0,this.encryptionManagementError="Encryption change was accepted, but current status is unavailable. Reload encryption status before continuing."}async encryptionAction(t,e,C=!1,r=!1,i=!1){let V=["create","import","active","intention"].includes(t);if(this.pending||this.blocked||this.encryptionOwner||this.treeRead||this.treeRefreshing||[...this.treeBranches.values()].some(Z=>Z.loading)||V&&(!["loaded","empty"].includes(this.encryptionLoad)||this.encryptionIntentUncertain))return;if((t==="create"||t==="intention"||t==="active"&&e?.key_id!==this.encryptionStatus?.active||t==="import"&&e?.active&&this.encryptionValidation?.key_id!==this.encryptionStatus?.active)&&!r){let Z=this.encryptionEpoch,E=this.encryptionInputEpoch,G=JSON.stringify(this.encryptionStatus),B=Object.freeze({...e});return this.guardVoluntaryAction({kind:"encryption",action:t,path:B.path,key_id:B.key_id||this.encryptionValidation?.key_id},()=>this.encryptionAction(t,B,C,!0),()=>!this.pending&&!this.blocked&&Z===this.encryptionEpoch&&G===JSON.stringify(this.encryptionStatus)&&["loaded","empty"].includes(this.encryptionLoad)&&!this.encryptionOwner&&!this.treeRead&&!this.treeRefreshing&&(t!=="import"||E===this.encryptionInputEpoch&&B.identity===this.encryptionImport))}let o=!!(this.result||this.previewEvidence?.()),M=!!(this.saveReview||this.applyReview||this.nativeDrafts?.size),s=this.beginEncryptionWork();if(!s)return;let n=t==="intention"?[...this.treeBranches.values()].flatMap(Z=>Z.items.filter(E=>E.path===e?.path)):[];t==="intention"&&(this.encryptionManagementError="",this.syncEncryptionRows(n.map(Z=>({...Z,intended_encrypt:e.enabled,encryption_pending:Z.encrypted!==e.enabled})),this.config?.source));let d=this.config?.source,p=this.encryptionEpoch,A=this.encryptionInputEpoch,c=!1,x=!1,f=!1;this.encryptionError="",t==="status"&&!this.encryptionAcknowledgedIntent&&(this.encryptionLoad="loading");let y=()=>p===this.encryptionEpoch&&d===this.config?.source&&this.encryptionOwner===s&&this.isConnected!==!1;try{c=V;let{response:Z,value:E}=await this.encryptionRequest(`encryption/${t}`,{method:e===void 0?"GET":"POST",headers:{Accept:"application/json","Content-Type":"application/json",...i?{"X-HA-Ops-User-Action":"manual"}:{}},...e===void 0?{}:{body:JSON.stringify(e)}},C?"blob":"json");if(C&&Z.ok){let B=E;if(!y())return;let g1=URL.createObjectURL(B);try{let U5=document.createElement("a");U5.href=g1,U5.download=`ha-ops-recovery-${e.key_id}.txt`,U5.click()}finally{URL.revokeObjectURL(g1)}return}if(!y())return;if(!Z.ok||!E.ok)throw f=V&&Z.status===409&&E?.ok===!1&&typeof E.message=="string",[401,403].includes(Z.status)&&globalThis.dispatchEvent?.(new CustomEvent("ha-ops-encryption-lock")),Error(E.message||"Encryption action unavailable");if(x=V,t==="status"&&["uncertain","error"].includes(this.selectionResetState)){if(!this.resetStatusValid(E))throw Error("Selection reset status is unavailable. Reload encryption status before continuing.");this.finishSelectionReset(E)||(this.selectionResetState="error",this.selectionResetError="Current encryption status loaded. Selection changes have not been reverted.",this.publishResetUncertainty(!1))}t==="status"&&(this.selectionResetAuthFailed=!1,this.encryptionStatus=E,this.encryptionLoad=Object.keys(E.keys||{}).length?"loaded":"empty",this.encryptionIntentUncertain=!1,this.encryptionAcknowledgedIntent=null,this.encryptionManagementError="",this.publishEncryptionStatus(E)),(["create","import","intention","active"].includes(t)||t==="status"&&Object.keys(E.keys||{}).length)&&this.dispatchEvent(new CustomEvent("encryption-enabled",{bubbles:!0,composed:!0}));let G=t==="import"&&A!==this.encryptionInputEpoch;if(["create","import"].includes(t)&&(this.encryptionExport=E.key_id,G||this.clearEncryptionInput(),A=this.encryptionInputEpoch),(E.selection_changed||t==="intention")&&(globalThis.dispatchEvent?.(new CustomEvent("ha-ops-encryption-lock",{detail:{selectionChanged:!0,origin:this,preserveForm:G,retainStatus:!0}})),p=this.encryptionEpoch,A=this.encryptionInputEpoch,this.encryptionNotice=o?"Previous Preview was cleared. Run a new Preview.":M?"Previous encryption review was cleared. Review the changes again.":E.plaintext_acknowledged?"Plaintext Commit was acknowledged for this session.":"",this.clearSelectionResetNotice()),t==="intention"&&(this.encryptionAcknowledgedIntent={path:e.path,enabled:e.enabled,source:d,epoch:p,prior:(this.encryptionStatus?.files||[]).find(B=>B.path===e.path)||n[0]||{encrypted:!1}}),["create","import","active","intention"].includes(t)){let{response:B,value:g1}=await this.encryptionRequest("encryption/status");if(!y())return;if(!B.ok||!g1.ok)throw Error("Key status unavailable. Retry loading keys.");this.encryptionStatus=g1,this.encryptionLoad=Object.keys(g1.keys||{}).length?"loaded":"empty",t==="intention"&&(this.encryptionAcknowledgedIntent=null),this.publishEncryptionStatus(g1)}}catch(Z){if(y()){if((t==="intention"&&x||t==="status")&&this.encryptionAcknowledgedIntent){this.retainAcknowledgedEncryptionIntention();return}if(t==="intention"&&this.syncEncryptionRows(n,this.config?.source),t==="intention"){c&&!x&&!f&&(globalThis.dispatchEvent?.(new CustomEvent("ha-ops-encryption-lock",{detail:{selectionChanged:!0,origin:this,retainStatus:!0}})),p=this.encryptionEpoch,this.encryptionIntentUncertain=!0),this.encryptionManagementError=f?Z.message:"Encryption change could not be confirmed. Reload encryption status before continuing.";return}if(f){this.encryptionError=Z.message;return}if(c&&!x){let E=t==="import"&&A!==this.encryptionInputEpoch;globalThis.dispatchEvent?.(new CustomEvent("ha-ops-encryption-lock",{detail:{selectionChanged:!0,origin:this,preserveForm:E}})),p=this.encryptionEpoch,this.encryptionStatus=null,this.encryptionLoad="uncertain",this.encryptionNotice="Key action outcome is unknown. Reload key status before another key action."}else this.encryptionLoad="error",this.encryptionStatus=null;this.encryptionError=Z.message}}finally{this.endEncryptionWork(s)}}resetStatusValid(t,e=this.config?.source){return t?.ok===!0&&t.source===e&&e===this.config?.source&&Array.isArray(t.files)&&t.files.length<=2e3&&t.files.every(C=>C&&typeof C.path=="string"&&typeof C.encrypted=="boolean"&&typeof C.intended_encrypt=="boolean"&&typeof C.encryption_pending=="boolean")&&new Set(t.files.map(C=>C.path)).size===t.files.length&&(this.encryptionStatus?.source!==e||(this.encryptionStatus.files||[]).filter(C=>C.encrypted).every(C=>t.files.some(r=>r.path===C.path&&r.encrypted)))&&t.keys&&typeof t.keys=="object"&&!Array.isArray(t.keys)}resetStatusConfirmed(t,e=this.selectionResetSource){return this.resetStatusValid(t,e)&&t.selection_reset===!0&&t.plaintext_acknowledged===!1&&t.files.every(C=>!C.encryption_pending&&C.intended_encrypt===!!(C.encrypted&&this.fileSelected(C.path,this.config?.selection||{include:[],exclude:[]})))}publishResetUncertainty(t){this.dispatchEvent?.(new CustomEvent("selection-reset-uncertain",{bubbles:!0,composed:!0,detail:t}))}finishSelectionReset(t){return!this.resetStatusConfirmed(t)||this.selectionResetDraftIdentity!==void 0&&this.selectionResetDraftIdentity!==JSON.stringify(this.draft)?!1:(this.draft=structuredClone(this.config?.selection||{include:[],exclude:[]}),this.setDraftDirty(!1),this.scopeDirty=!1,this.encryptionStatus=t,this.encryptionLoad=Object.keys(t.keys).length?"loaded":"empty",this.encryptionIntentUncertain=!1,this.encryptionAcknowledgedIntent=null,this.encryptionManagementError="",this.encryptionError="",this.encryptionNotice="",this.encryptionFeedback=null,this.error="",this.confirmOpen=!1,this.selectionResetState="done",this.selectionResetError="",this.publishEncryptionStatus(t),this.publishResetUncertainty(!1),!0)}clearSelectionResetNotice(){this.selectionResetState!=="uncertain"&&!this.encryptionIntentUncertain&&(this.selectionResetState="idle",this.selectionResetError="")}selectionResetLocked(){return this.selectionResetState==="running"||!!(this.selectionResetSource&&this.encryptionIntentUncertain)}selectionHardBlocked(){return this.blocked||this.pending||this.encryptionOwner||this.treeRead||this.treeRefreshing||!["connected","http"].includes(this.connection)||this.isConnected===!1}canRevertSelection(){return this.localSelectionEnabled()?!this.selectionHardBlocked()&&!!(this.localSelectionBaseline&&(this.dirty||this.localSelectionError||this.result||this.previewEvidence?.()||this.saveReview)):!this.selectionResetAuthFailed&&!this.selectionHardBlocked()&&!!this.config?.source&&!!(this.dirty||this.scopeDirty||this.encryptionIntentUncertain||this.encryptionAcknowledgedIntent||this.encryptionStatus?.plaintext_acknowledged||this.encryptionStatus?.files?.some(t=>t.encryption_pending)||this.result||this.previewEvidence?.()||this.saveReview||this.applyReview||["error","uncertain"].includes(this.selectionResetState))}async revertSelectionChanges(t=!1){if(this.localSelectionEnabled())return this.revertLocalSelection(t);if(!this.canRevertSelection())return;let e=this.config.source,C=this.encryptionEpoch,r=JSON.stringify(this.config.selection);if(!t)return this.guardVoluntaryAction({kind:"selection-reset"},()=>this.revertSelectionChanges(!0),()=>this.canRevertSelection()&&e===this.config?.source&&C===this.encryptionEpoch&&r===JSON.stringify(this.config.selection));globalThis.dispatchEvent?.(new CustomEvent("ha-ops-encryption-lock",{detail:{selectionChanged:!0,origin:this,retainStatus:!0}})),this.resetTreeReads(),this.invalidateResult(),this.confirmOpen=!1;let i=this.encryptionEpoch,V=this.beginEncryptionWork();if(!V)return;this.selectionResetSource=e,this.selectionResetDraftIdentity=JSON.stringify(this.draft),this.selectionResetState="running",this.selectionResetError="",this.publishResetUncertainty(!0);let L=()=>e===this.config?.source&&i===this.encryptionEpoch&&this.encryptionOwner===V&&this.isConnected!==!1,o=()=>{this.encryptionOwner===V&&this.selectionResetSource===e&&this.selectionResetState==="running"&&(this.selectionResetState="uncertain",this.selectionResetError="Selection reset context changed. Reload encryption status before continuing.",this.encryptionIntentUncertain=!0,this.publishResetUncertainty(!0))},M=!1;try{let{response:s,value:n}=await this.encryptionRequest("encryption/reset",{method:"POST",headers:{Accept:"application/json","Content-Type":"application/json"},body:JSON.stringify({expected_source:e})});if(!L()){o();return}if(s.status===401||s.status===403){this.selectionResetAuthFailed=!0,this.selectionResetState="error",this.selectionResetError=n?.message||"Selection reset requires current administrator authorization. Reopen Home Assistant, then reload encryption status.",this.encryptionIntentUncertain=!0,globalThis.dispatchEvent?.(new CustomEvent("ha-ops-encryption-lock")),this.publishResetUncertainty(!0);return}if(!s.ok||n?.ok!==!0)throw M=[403,409].includes(s.status)&&n?.ok===!1,Error(n?.message||"Selection reset was refused.");if(n.reset!==!0||n.source!==e)throw Error("Selection reset could not be confirmed.");let d=await this.encryptionRequest("encryption/status");if(!L()){o();return}if(!d.response.ok||!this.finishSelectionReset(d.value))throw Error("Selection reset could not be confirmed. Reload encryption status before continuing.")}catch(s){if(!L()){o();return}this.selectionResetState=M?"error":"uncertain",this.selectionResetError=M?s.message:"Selection reset could not be confirmed. Reload encryption status before continuing.",this.encryptionIntentUncertain=!M,this.publishResetUncertainty(!M)}finally{this.endEncryptionWork(V)}}selectionStatus(){return this.localSelectionEnabled()?this.localSelectionError||(this.dirty?"Local selection changes. Apply to review the complete batch, or revert locally.":this.selectionResetState==="done"?"Local selection reverted. Git and Home Assistant files are unchanged.":"Selection matches the published baseline. Track and Encrypt edits stay local until Apply."):this.selectionResetState==="running"?"Reverting selection changes\u2026":this.selectionResetError?this.selectionResetError:this.dirty?"Tracking selection changed. Confirm it, or revert to the confirmed selection.":this.encryptionStatus?.files?.some(t=>t.encryption_pending)?"Encryption changes are pending. [Apply Selected Encryption] reviews and publishes them.":this.selectionResetState==="done"?"Selection changes reverted. Git and Home Assistant files are unchanged.":this.config?.confirmed?"Tracking selection confirmed. [Preview HA to Git] checks current files.":"Select files or folders, then [Confirm Selection Changes]."}usableEncryptionKey(){let t=this.encryptionStatus?.active,e=this.encryptionStatus?.keys;return!this.directMode&&["connected","http"].includes(this.connection)&&["loaded","loading"].includes(this.encryptionLoad)&&typeof t=="string"&&t.length>0&&e&&Object.hasOwn(e,t)&&typeof e[t]=="string"&&/^age1pq1[023456789acdefghjklmnpqrstuvwxyz]{100,8192}$/.test(e[t])}rollbackApprovalCheckbox(t,e){let C=!!t.target.checked,r=t.currentTarget||t.composedPath?.().find(i=>i.localName==="vaadin-checkbox")||t.target;return r.checked=!!e.checked,r.indeterminate=!!e.indeterminate,t.target!==r&&(t.target.checked=!!e.checked,t.target.indeterminate=!!e.indeterminate),C}encryptionCheckbox(t,e){if(t.kind!=="file")return l;let C=e||this.blocked||this.pending||this.encryptionKeyBusy||this.treeRefreshing||!!this.treeRead||this.encryptionIntentUncertain,r=this.confirmedTrack(t.path)?t.encryption_eligible===!1?t.encryption_reason||"Encryption unavailable":t.eligible?this.usableEncryptionKey()?this.encryptionIntentUncertain?"Reload encryption status before continuing.":C?"Another operation is in progress.":"":"Select an eligible Encryption Key.":"File unavailable":this.localSelectionEnabled()?"Select Track first.":"Select Track, then [Confirm Selection Changes].";this.encryptionReasonIds||=new Map,this.encryptionReasonIds.has(t.path)||this.encryptionReasonIds.set(t.path,`${this.diffRegionPrefix}-encryption-${this.encryptionReasonIds.size}`);let i=this.encryptionReasonIds.get(t.path),V=t.path==="homeassistant/.storage/core.config_entries"&&this.config?.credential_plaintext_available&&this.confirmedTrack(t.path)&&!t.encrypted;return a`${V?a`<vaadin-button theme="secondary small" data-testid="credential-plaintext" ?disabled=${C} @click=${()=>{this.encryptionConfirm={path:t.path,source:this.config?.source,auth:this.encryptionEpoch,status:JSON.stringify(this.encryptionStatus),revision:this.localSelectionRevision,plaintextOnly:!0}}}>Allow Plaintext Commit</vaadin-button>`:l}<span class="encryption-checkbox-reason" role="group" tabindex=${r&&!C?"0":"-1"} aria-label=${`Encrypt file ${t.name}${r?": "+r:""}`} aria-describedby=${r?i:l}
      ${typeof o3>"u"?l:o3(L=>{let o=L?.querySelector("vaadin-popover");o&&(o.target=L)})}>
      <vaadin-checkbox aria-label=${`Encrypt file ${t.name}`} data-encrypt-path=${t.path}
      .checked=${p2(this.localSelectionEnabled()?this.localEncrypted(t.path):!!(t.intended_encrypt&&this.fileSelected(t.path)))} ?disabled=${!!r} aria-describedby=${r?i:l}
      @change=${L=>{let o=this.localSelectionEnabled()?this.localEncrypted(t.path):!!(t.intended_encrypt&&this.fileSelected(t.path)),M=this.rollbackApprovalCheckbox(L,{checked:o,indeterminate:!1});if(!(C||!this.confirmedTrack(t.path)||t.encryption_eligible===!1||!t.eligible||!this.usableEncryptionKey()||M===o)){if(this.localSelectionEnabled()){!M&&t.encrypted?this.encryptionConfirm={path:t.path,source:this.config?.source,auth:this.encryptionEpoch,status:JSON.stringify(this.encryptionStatus),revision:this.localSelectionRevision}:this.setLocalEncryption(t.path,M);return}M?this.encryptionAction("intention",{path:t.path,enabled:!0,confirmed:!1}):this.encryptionConfirm={path:t.path,source:this.config?.source,auth:this.encryptionEpoch,status:JSON.stringify(this.encryptionStatus)}}}}></vaadin-checkbox><vaadin-popover role="tooltip" class="encryption-reason-popover" position="top" .trigger=${r?["hover","focus"]:[]} .hoverDelay=${0} .focusDelay=${0} .autofocus=${!1} .modal=${!1}><span id=${i}>${r}</span></vaadin-popover></span>`}cancelUnencrypt(t){t===this.encryptionConfirm&&(this.encryptionConfirm=null)}confirmUnencrypt(t){if(!(!t||t!==this.encryptionConfirm)&&(this.encryptionConfirm=null,!(t.source!==this.config?.source||t.auth!==this.encryptionEpoch||t.status!==JSON.stringify(this.encryptionStatus)||!t.plaintextOnly&&!this.usableEncryptionKey()||!this.confirmedTrack(t.path)))){if(this.localSelectionEnabled()){if(t.revision!==void 0&&t.revision!==this.localSelectionRevision)return;this.setLocalEncryption(t.path,!1,!0);return}return this.encryptionAction("intention",{path:t.path,enabled:!1,confirmed:!0})}}unencryptTemplate(){let t=this.encryptionConfirm;return t?V3([t],e=>e,e=>a`<vaadin-confirm-dialog header="Store This File Without Encryption?" .opened=${!0}
      confirm-theme="warning" cancel-theme="secondary" reject-theme="secondary" confirm-text="Store Unencrypted" cancel-button-visible
      @cancel=${()=>this.cancelUnencrypt(e)} @closed=${()=>this.cancelUnencrypt(e)} @confirm=${()=>this.confirmUnencrypt(e)}>
      WARNING: ${this.localSelectionEnabled()?"[Apply Selection Changes]":e.plaintextOnly?"[Commit]":"[Apply Encryption]"} will store this file without encryption. Anyone with access to the repository will be able to read it, and its content will remain in Git history.
    </vaadin-confirm-dialog>`):l}encryptionTemplate(t){let e=t||this.encryptionKeyBusy||this.treeRefreshing||!!this.treeRead,C=e||this.encryptionIntentUncertain||!["loaded","empty"].includes(this.encryptionLoad),r=this.encryptionValidation;return a`<section class="configuration-card encryption-section" aria-labelledby="encryption-heading">
      <div class="encryption-heading"><h2 id="encryption-heading">Encryption Keys</h2>
        <vaadin-button theme="icon tertiary" aria-label="Help For Encryption Keys" aria-controls="encryption-help" aria-expanded=${String(this.encryptionHelpOpen)} @click=${i=>this.toggleEncryptionHelp(i)}><svg class="encryption-help-icon" viewBox="0 0 24 24" aria-hidden="true"><path d=${typeof l3>"u"?"":l3}></path></svg></vaadin-button></div>
      <div class="encryption-content">
        <p>Encrypt and decrypt selected files.</p>
        ${this.encryptionLoad==="loading"?a`<p role="status">Loading Encryption Keys…</p>`:this.encryptionLoad==="empty"?a`<p role="status">No Stored Keys</p>`:l}
        ${this.encryptionError?a`<p role="alert" class="error">${this.encryptionError}</p><vaadin-button theme="secondary" ?disabled=${e} @click=${()=>this.encryptionAction("status",void 0,!1,!1,!0)}>Retry Loading Keys</vaadin-button>`:l}
        <div class="actions"><vaadin-button theme="secondary" ?disabled=${C} @click=${()=>this.encryptionAction("create",{})}>Create Key</vaadin-button>
        <vaadin-button theme="secondary" ?disabled=${e} @click=${()=>{this.encryptionForm=!0}}>Use Custom Key</vaadin-button></div>
        ${this.encryptionForm?a`<div role="group" aria-label="Custom Key">
          <vaadin-text-area data-key-input label="Private Key" .value=${this.encryptionPaste} @value-changed=${i=>{i.detail.value!==this.encryptionPaste&&this.editEncryptionInput(i.detail.value||"")}}></vaadin-text-area>
          ${this.encryptionFileName?a`<p>Selected Key File: ${this.encryptionFileName}. Private text is hidden.</p>`:l}
          <input data-key-input type="file" hidden @change=${i=>this.readEncryptionFile(i)}>
          <div class="actions"><vaadin-button theme="secondary" @click=${()=>this.renderRoot.querySelector("input[type=file]").click()}>Choose Key File</vaadin-button><vaadin-button theme="secondary" @click=${()=>this.clearEncryptionInput()}>Close Custom Key</vaadin-button></div>
          ${r?a`<p role=${["invalid","error"].includes(r.state)?"alert":"status"}>${r.state==="waiting"?"Waiting To Validate\u2026":r.state==="loading"?"Validating Key\u2026":r.state==="valid"?r.can_select?"Valid Key":"Valid Key. This key cannot be selected for new commits.":r.message}</p>`:l}
          ${r?.state==="error"?a`<vaadin-button theme="secondary" ?disabled=${e} @click=${()=>this.queueKeyValidation()}>Retry Validation</vaadin-button>`:l}
          <vaadin-button theme="secondary" ?disabled=${C||r?.state!=="valid"} @click=${()=>{this.encryptionValidation?.state==="valid"&&this.encryptionAction("import",{identity:this.encryptionImport,active:!!this.encryptionValidation.can_select})}}>${r?.can_select?"Import And Select Key":"Import Key"}</vaadin-button>
        </div>`:l}
        ${Object.entries(this.encryptionStatus?.keys||{}).map(([i,V])=>a`<div class="encryption-key-row"><code class="encryption-key-id">${i}</code><div class="actions">${this.encryptionStatus.active===i?a`<span>Selected Encryption Key</span>`:V.startsWith("age1pq1")?a`<vaadin-button theme="secondary" ?disabled=${C} @click=${()=>this.encryptionAction("active",{key_id:i})}>Select Encryption Key</vaadin-button>`:l}<vaadin-button theme="secondary" ?disabled=${e} @click=${()=>this.encryptionAction("export",{key_id:i},!0)}>Download Recovery Key</vaadin-button></div></div>`)}
        ${this.encryptionHelpTemplate()}
      </div>
      ${this.unencryptTemplate()}</section>`}treeIcon(t){let e=t.kind==="directory";return!e&&t.encrypted?this.encryptionIcon(t):a`<svg class="tree-icon" viewBox="0 0 24 24" role="img"
      aria-label=${e?"Folder":"File"} data-tree-icon=${e?"mdi:folder":"mdi:file-outline"}>
      <path d=${e?M3:s3}></path></svg>`}treeCheckbox(t,e){if(t.kind==="continuation")return l;let C=t.kind==="directory",r=this.config?.exact_file_selection===!0,i=()=>r?{checked:this.fileTrackSelected(t),indeterminate:!1}:{checked:t.tracked===!0,indeterminate:typeof t.tracked!="boolean"},V=!r||!t.eligible||!i().checked&&t.tracking_eligible!==!0,L=C?t.eligible?this.folderState(t.path):{checked:!1,indeterminate:!1}:i();return a`<vaadin-checkbox aria-label=${`Track ${C?"folder":"file"} ${t.name}`} data-track-path=${t.path}
      data-tree-focus-path=${t.path} data-tree-focus="checkbox"
      .checked=${p2(L.checked)} .indeterminate=${p2(L.indeterminate)} ?disabled=${e||this.selectionResetLocked()||(C?!t.selectable:V)}
      @change=${o=>{let M=C?this.folderState(t.path):i(),s=this.rollbackApprovalCheckbox(o,M);this.blocked||this.pending||this.selectionResetLocked()||(C?!t.selectable:V)||(C?this.toggleFolder(t.path,M.indeterminate||s):this.toggleTrackingFile(t.path,s))}}></vaadin-checkbox>`}folderSelectionLists(){return a`<div class="folder-selection-lists">
      ${[["Include",this.draft.include],["Exclude",this.draft.exclude],...this.config?.exact_file_selection?[["Exact Files Included",this.draft.file_include||[]],["Exact Files Excluded",this.draft.file_exclude||[]]]:[]].map(([t,e])=>a`<section>
        <h3>${t}</h3>${e.length?e.map(C=>a`<code class="folder-path">${C}</code>`):a`<p>(none)</p>`}
      </section>`)}
    </div>`}structureTemplate(t){let e=this.treeErrors.get("");return a`${this.encryptionTemplate(t)}<section class="configuration-card tracked-structure-section" aria-labelledby="tracked-structure-heading"><h2 id="tracked-structure-heading">Tracked Structure</h2>${this.copyStatusTemplate()}
      <div class="actions">
        <vaadin-button theme="secondary" data-testid="native-prepare" aria-describedby="native-source-policy-help" ?disabled=${t} @click=${()=>this.act("native_prepare")}>Refresh Git Source</vaadin-button>
        <vaadin-button theme="secondary" data-testid="native-refresh-tree" ?disabled=${t||this.treeRefreshing} @click=${()=>this.refreshTree()}>Refresh Tree</vaadin-button>
      </div>
      <p id="native-source-policy-help" class="source-policy-help">Refresh Git Source fetches the latest source and its .gitignore policy without writing live Home Assistant files. Ignore rules exclude new untracked additions; files already tracked stay tracked. If source and live ignore rules differ, Preview reports the policy discrepancy. Run Preview again after refreshing.</p>
      <p>Observed sizes include all regular files, including ignored files; 1 KB = 1,024 B. Links are not counted.</p>
      <p>Source: <code>${this.config?.source||"Refresh Git Source required"}</code></p>
      ${e?a`<p role="alert" class="error">${e}</p>`:l}
      <vaadin-grid id="native-folders" data-testid="native-folders" aria-label="Tracked folder structure"
        item-id-path="path" all-rows-visible .items=${this.visibleTreeRows()}>
        <vaadin-grid-column header="Name" flex-grow="1" width="110px"
          .renderer=${this.treeName}></vaadin-grid-column>
        <vaadin-grid-column header="Details" flex-grow="1" width="110px"
          ${u2(C=>a`<span class="muted tree-reason" data-reason-path=${C.path}>${this.treeDetails(C)}</span>`,[this.treeInventory,this.draft,this.dirty,this.localSelectionRevision])}></vaadin-grid-column>
        <vaadin-grid-column header="Size" flex-grow="0" width="90px"
          ${u2(C=>C.kind==="continuation"?l:a`<span class="tree-reason" data-size-path=${C.path}
            title=${this.treeSizeReason(C)} aria-label=${`${this.treeSize(C)}${this.treeSizeReason(C)?" \xB7 "+this.treeSizeReason(C):""}`}>${this.treeSize(C)}</span>`,[])}></vaadin-grid-column>
        ${this.localSelectionEnabled()||this.usableEncryptionKey()||this.config?.credential_plaintext_available?a`<vaadin-grid-column header="Encrypt" flex-grow="0" width="85px"
          ${u2(C=>this.encryptionCheckbox(C,t),[t,this.encryptionStatus,this.encryptionLoad,this.encryptionKeyBusy,this.draft,this.dirty,this.config,this.localSelectionRevision])}></vaadin-grid-column>`:l}
        <vaadin-grid-column header="Track" flex-grow="0" width="75px"
          ${u2(C=>this.treeCheckbox(C,t),[t,this.draft,this.config,this.selectionResetState,this.encryptionIntentUncertain])}></vaadin-grid-column>
      </vaadin-grid>
      <div class="tree-selection-footer" data-testid="tree-selection-footer"><section class="encrypted-files" aria-labelledby="encrypted-files-heading">
        ${this.encryptionFeedback?a`<p role=${["pre_effect","unknown","local_effect","published_recovery_required","rolled_back","not_published"].includes(this.encryptionFeedback.phase)?"alert":"status"} data-testid="encryption-publication-feedback">${["pre_effect","unknown","local_effect","published_recovery_required","rolled_back","not_published"].includes(this.encryptionFeedback.phase)?a`<ha-ops-status-badge severity="warning" label="Warning"></ha-ops-status-badge>`:l} ${this.encryptionFeedback.message}</p>`:l}
        ${this.encryptionNotice?a`<p role="status">${this.encryptionNotice}</p>`:l}
        ${this.encryptionManagementError?a`<p role="alert"><ha-ops-status-badge severity="warning" label="Warning"></ha-ops-status-badge> ${this.encryptionManagementError}</p>`:l}<h3 id="encrypted-files-heading">Encrypted</h3>
        ${this.selectionEncryptionRows().length?a`<ul>${this.selectionEncryptionRows().map(C=>a`<li><code>${C.path}</code> — ${this.localSelectionEnabled()?this.localEncryptionLabel(C):C.intention_acknowledged?C.acknowledged_action+"; Status Unavailable":C.encryption_pending?C.intended_encrypt?"Encryption Pending":"Plaintext Pending":C.encrypted?"Encrypted":"Unencrypted"}${C.encryption_eligible===!1?a` — ${C.encryption_reason}`:l}</li>`)}</ul>`:a`<p>No encrypted files.</p>`}
      </section>
      ${this.folderSelectionLists()}
      <p role=${this.selectionResetError?"alert":"status"} data-testid="selection-status">${this.selectionStatus()}</p>
      ${this.error||this.config?.error?a`<p role="alert" class="error">${this.error||this.config.error}</p>`:l}
      </div>
      <div class="selection-actions">
        ${this.localSelectionEnabled()?a`<vaadin-button theme="primary" data-testid="apply-selection" ?disabled=${this.selectionHardBlocked()||!this.dirty||!!this.localSelectionError||!this.localSelectionBaseline} @click=${()=>this.reviewLocalSelection()}>Apply Selection Changes</vaadin-button><vaadin-button theme="secondary" data-testid="revert-selection" ?disabled=${!this.canRevertSelection()} @click=${()=>this.revertLocalSelection()}>Revert Selection Changes</vaadin-button>`:a`        <vaadin-button theme="secondary" data-testid="apply-encryption" ?disabled=${this.selectionHardBlocked()||this.dirty||this.scopeDirty||this.encryptionLoad!=="loaded"||this.encryptionIntentUncertain||!(this.encryptionStatus?.files||[]).some(C=>C.encryption_pending)} @click=${()=>this.reviewEncryption()}>Apply Selected Encryption</vaadin-button>
        <vaadin-button theme="secondary" data-testid="revert-selection" ?disabled=${!this.canRevertSelection()} @click=${()=>this.revertSelectionChanges()}>Revert Selection Changes</vaadin-button>
        <vaadin-button theme="secondary" data-testid="native-confirm" ?disabled=${this.selectionHardBlocked()||this.encryptionIntentUncertain||!this.dirty&&this.config?.confirmed} @click=${()=>{this.confirmOpen=!0}}>Confirm Selection Changes</vaadin-button>
        ${this.encryptionManagementError||this.selectionResetError||["uncertain","error"].includes(this.selectionResetState)?a`<vaadin-button theme="secondary" data-testid="reload-selection-status" ?disabled=${this.selectionHardBlocked()} @click=${()=>this.encryptionAction("status",void 0,!1,!1,!0)}>Reload Encryption Status</vaadin-button>`:l}`}
      </div>
      ${this.saveTemplate(this.blocked||this.pending)}
      ${this.localSelectionEnabled()?l:a`<vaadin-confirm-dialog confirm-theme="primary" cancel-theme="secondary" reject-theme="secondary" class="folder-selection-dialog" .accessibleDescriptionRef=${"folder-selection-description"} .opened=${this.confirmOpen&&!t} header="Confirm Tracking Selection" confirm-text="Confirm Selection Changes" cancel-button-visible @confirm=${()=>this.act("native_confirm_selection")} @cancel=${()=>{this.confirmOpen=!1}}>
        <div class="folder-selection-content" role="region" aria-label="Tracking selection paths" tabindex="0">${this.folderSelectionLists()}<p id="folder-selection-description">This stores tracking selection only. Git additions and removals require a reviewed [Commit]; live files are preserved.</p></div>
      </vaadin-confirm-dialog>`}</section>`}render(){let t=this.blocked||this.pending||this.scopeDirty;if(this.mode==="structure")return a`${this.discardTemplate()}${this.structureTemplate(this.blocked||this.pending)}`;if(this.mode==="history")return l;let e=this.result?.patches||[],C=e.filter(V=>this.contentCapable(V)),r=C.length>0||this.changeTreeRows().some(V=>V.children.size>0),i=C.length>0&&C.every(V=>this.unwrappedFiles.has(V.path));return a`${this.discardTemplate()}<div class="candidate-title"><h2>Changes</h2><span>${this.result?.intent==="apply"?"Git \u2192 HA":"HA \u2192 Git"}</span></div>
      ${this.pending&&!this.result?a`<p role="status">Working…</p>`:l}
      ${this.error?a`<p role="alert" class="error">${this.error}</p>`:l}
      ${this.result?a`<section data-testid="native-result">
        ${this.copyStatusTemplate()}
        ${e.length?a`${this.fileRows()}`:a`<p>No confirmed changes found.</p>`}
      </section>`:l}
      ${this.saveTemplate(t)}${this.applyTemplate(t)}`}};customElements.define("ha-ops-native-preview",b0);var W=!1,T2=class extends u{static properties={selectionResetUncertain:{state:!0},encryptionBusy:{state:!0},connection:{type:String},revision:{type:Number},state:{type:Object},view:{type:Object},confirmOpen:{type:Boolean},confirmMessage:{type:String},clientVersion:{type:String},backendVersion:{type:String},versionMismatchOpen:{type:Boolean},acceptedCommandId:{type:String},uncertainCommandId:{type:String},clientError:{type:String},rollbackReceipt:{attribute:!1},scopeDirty:{state:!0}};static styles=m`
    :host { display: contents; }
    vaadin-confirm-dialog.version-mismatch {
      --vaadin-confirm-dialog-width: min(420px, calc(100vw - 32px));
      --vaadin-confirm-dialog-max-width: calc(100vw - 32px);
    }
    vaadin-confirm-dialog.version-mismatch::part(backdrop) {
      background: rgba(0, 0, 0, 0.33);
    }
  `;constructor(){super(),this.encryptionBusy=!1,this.selectionResetUncertain=!1,this.addEventListener?.("selection-reset-uncertain",t=>{this.selectionResetUncertain=!!t.detail}),this.addEventListener?.("encryption-busy",t=>{this.encryptionBusy=!!t.detail}),this.addEventListener?.("encryption-enabled",()=>{this.encryptionEnabled=!0}),this.connection="connecting",this.revision=0,this.state={},this.view={},this.confirmOpen=!1,this.confirmMessage="",this.clientVersion=f1(window.__HA_OPS_BOOT_VERSION__)?String(window.__HA_OPS_BOOT_VERSION__):null,this.backendVersion=this.clientVersion,this.acknowledgedBackendVersion=null,this.versionMismatchOpen=!1,this.socket=null,this.pending=new Map,this.nextRequestId=1,this.reconnectTimer=null,this.httpPollTimer=null,this.reconnectStableTimer=null,this.reconnectDelayMs=1200,this.replayPending=!0,this.queuedFrames=[],this.shouldReconnect=!1,this.acceptedCommandId=null,this.uncertainCommandId=null,this.commandIntent=null,this.rollbackRequest=null,this.rollbackReceipt=null,this.clientError="",this.cleanupCheck=null,this.cleanupOutcome=""}connectedCallback(){super.connectedCallback(),this.directMode=window.haOpsDirect===!0,this.shouldReconnect=!0,this.connect(),window.__HA_OPS_ENABLE_TEST_HOOKS__===!0&&(window.__haOpsTestCloseWs=()=>this.socket?.close())}disconnectedCallback(){this.reconnectTimer&&clearTimeout(this.reconnectTimer),this.httpPollTimer&&clearTimeout(this.httpPollTimer),this.reconnectStableTimer&&clearTimeout(this.reconnectStableTimer),this.cancelCleanupScroll(),this.cleanupCheck=null,this.cleanupOutcome="",this.shouldReconnect=!1,this.httpReadEpoch=(this.httpReadEpoch||0)+1,this.httpReadController?.abort(),this.rollbackRequest?.resolveJournal?.({observerDetached:!0}),this.forgetCommandIntent(),this.socket&&this.socket.close(),super.disconnectedCallback()}createRenderRoot(){return this}updated(){this.reconcileCleanupCheck(),this.resizeObserver||this.observeLayout()}cleanupIdentity(){let t=this.state;return JSON.stringify([t.last_deleted_devices_fingerprint,t.last_deleted_devices_generated_at,t.last_deleted_devices_command_id])}cancelCleanupScroll(){clearTimeout(this.cleanupScrollTimer),this.cleanupScrollTimer=null}cleanupBusy(){return this.state.last_status==="running"&&["deleted_devices_preview","deleted_devices_delete"].includes(this.state.last_action)||Object.values(this.state.command_records||{}).some(t=>["deleted_devices_preview","deleted_devices_delete"].includes(t.command)&&["accepted","running","failed_unknown"].includes(t.status))}cleanupCurrent(t){return this.cleanupCheck===t&&this.isConnected!==!1&&["connected","http"].includes(this.connection)&&!this.cleanupBusy()&&!this.state.deleted_devices_pending_confirmation&&t.identity===this.cleanupIdentity()&&this.state.last_deleted_devices_command_id===t.id&&this.state.command_records?.[t.id]?.status==="terminal"&&this.state.command_records[t.id].result?.ok===!0}reconcileCleanupCheck(){let t=this.cleanupCheck;if(!t)return;let e=this.state.command_records?.[t.id],C=t.identity===this.cleanupIdentity()&&(this.commandIntent?.command==="deleted_devices_delete"||this.state.last_action==="deleted_devices_delete"&&this.cleanupBusy()||Object.values(this.state.command_records||{}).some(V=>V.command==="deleted_devices_delete"&&["accepted","running","failed_unknown"].includes(V.status)));if(t.identity&&!this.cleanupCurrent(t)&&!C){this.cancelCleanupScroll(),this.cleanupCheck=null,this.cleanupOutcome="",this.requestUpdate();return}if(!e||e.command_id!==t.id||e.command!=="deleted_devices_preview")return;if(e.status==="failed_unknown"||e.status==="terminal"&&e.result?.ok!==!0){this.cancelCleanupScroll(),this.cleanupOutcome!=="Check failed. Run Check again."&&(this.cleanupOutcome="Check failed. Run Check again.",this.requestUpdate()),t.failed=!0;return}if(e.status!=="terminal"||t.failed)return;if(this.state.last_deleted_devices_command_id!==t.id||!this.state.last_deleted_devices_fingerprint||!this.state.last_deleted_devices_generated_at){this.cancelCleanupScroll(),this.cleanupCheck=null,this.cleanupOutcome="",this.requestUpdate();return}let r=this.state.last_deleted_devices_count;if(!Number.isSafeInteger(r)||r<0)return;t.identity=this.cleanupIdentity();let i=r?"See findings below\u2026":"No deleted devices or entities found";this.cleanupOutcome!==i&&(this.cleanupOutcome=i,this.requestUpdate()),!(!r||t.scheduled||!this.cleanupCurrent(t))&&(t.scheduled=!0,Promise.resolve(this.updateComplete).then(()=>{this.cleanupCurrent(t)&&(this.cleanupScrollTimer=setTimeout(()=>{this.cleanupScrollTimer=null,!(!this.cleanupCurrent(t)||!this.state.last_deleted_devices_count)&&this.querySelector('[data-testid="deleted-devices-preview-section"]')?.scrollIntoView({block:"start",behavior:window.matchMedia?.("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"})},500))}))}actionButton(t,e,{disabled:C=!1,confirm:r="",payload:i={},theme:V="secondary"}={}){return a`<vaadin-button theme=${V} ?disabled=${C||!!(this.directMode&&!p9.has(t))}
      @click=${()=>this.issue(t,i,r)}>${e}</vaadin-button>`}issue(t,e={},C=""){if(C){this.confirmCommand={command:t,payload:e},this.confirmMessage=C,this.confirmOpen=!0;return}let r=new URL(t.replaceAll("_","-"),U()).href;this.dispatchCommand(t,r,e).catch(i=>this.handleCommandError(i))}mutationBlocked(){return!!(this.commandIntent||this.acceptedCommandId||this.uncertainCommandId)||this.replayPending||!["connected","http"].includes(this.connection)||this.isRunning()||!!this.state.active_operation||!!(this.state.deleted_devices_recovery_phase&&this.state.deleted_devices_recovery_phase!=="none")||!!this.state.docker_build_cache_prune_fence}gitAccessBlocked(){return this.directMode||this.mutationBlocked()||!!this.state.deleted_devices_pending_confirmation||this.versionMismatchOpen}renderGitAccess(){let t=this.view.git_access||{},e=t.mode||"none",C=e==="manual"?"notice.git_auth_manual":e==="generated"?"notice.git_auth_generated":"notice.git_auth_no_key",r=t.uses_ssh?e==="none"?"notice.git_auth_ssh_hint":"":"notice.git_auth_non_ssh";return a`<section ?inert=${W} class="card wide" data-testid="git-access-section">
      <h2>${b("heading.git_access")}</h2>
      <p>${b(C)}</p>
      ${r?a`<p>${b(r)}</p>`:l}
      <div class="actions"><div class="action-row">${this.actionButton("generate_key",b(e==="generated"?"action.regenerate_deploy_key":"action.generate_deploy_key"),{disabled:this.gitAccessBlocked()})}</div></div>
      ${e==="generated"?a`<p>${b("notice.git_auth_generated_hint")}</p>
        <pre>${t.public_key||""}</pre>`:l}
    </section>`}guardNativeDiscard=(t,e,C)=>{let r=this.querySelector('[data-testid="change-list"]');return r?r.requestVoluntaryDiscard(t,null,e,C):C()?e():!1};runNative=async(t,e,C)=>{if(["native_prepare","native_confirm_selection","native_preview","native_review_save","native_review_apply","native_history","native_history_diff","native_review_restore"].includes(t))for(let V of this.querySelectorAll("ha-ops-native-preview"))V.mode!==C&&V.invalidateReview();let i=await this.dispatchCommand(t,new URL(t.replaceAll("_","-"),U()).href,e);return i?.view&&this.applyBaseline(i),i};startDirectionalPreview(t){let e=this.view.native;this.scopeDirty||this.selectionResetUncertain||!e?.prepared||!e?.confirmed||this.directMode||this.state.deleted_devices_pending_confirmation||this.mutationBlocked()||this.querySelector('[data-testid="change-list"]')?.act("native_preview",{direction:t})}nativeStorageRecoveryOwnsPanel(){let t=this.state?.active_operation,e=this.view?.native?.apply_operation;return t?.command==="native_apply"&&t?.phase==="recovery_required"&&e?.storage===!0&&e?.phase==="recovery_required"&&e?.operation_id===t.command_id}render(){if(!Object.keys(this.view||{}).length)return a`<main><section ?inert=${W} class="card wide" role="status"><h1>HA Ops</h1><p>${this.clientError||"Loading\u2026"}</p></section></main>`;let t=this.mutationBlocked(),e=!!this.state.deleted_devices_pending_confirmation,C=t||e||this.directMode||this.encryptionBusy,r=e?"pending decision":this.state.last_status||"idle",i=this.connection==="unknown"?"unknown":r==="success"?h.statusDone||"done":r,V=this.view.native,L=[V?.prepared?"":"Refresh Git Source.",!V?.confirmed||this.scopeDirty?"Confirm Selection Changes in Tracked Structure.":"",this.selectionResetUncertain?"Confirm the Revert outcome in Tracked Structure.":""].filter(Boolean).join(" "),o=C||!!L;return a`
      <main>
        <div class="top-grid">
          <section ?inert=${W} class="card control-card">
            <div class="title-row"><h1>${b("title.site")}</h1><div class="header-badges">
              <ha-ops-status-badge .severity=${r} .label=${i} data-status-code=${r} data-connection-state=${this.connection} data-testid="status-badge"></ha-ops-status-badge>
              <ha-ops-status-badge severity="version" .label=${this.backendVersion||""} data-testid="version-badge"></ha-ops-status-badge>
            </div></div>
            <p>Review and publish selected changes with the native Git workflow.</p>
            <dl>
              <dt>${b("field.branch")}</dt><dd><code>${this.view.branch||""}</code></dd>
              <dt>${b("field.auth_mode")}</dt><dd>${this.view.auth_mode||""}</dd>
              <dt>${b("field.last_run")}</dt><dd>${this.view.display_times?.last_run_at||this.state.last_run_at||""}</dd>
            </dl>
            <p id="client-status" class="client-status" role="status">${this.clientError}</p>
            <div class="actions">
              <section ?inert=${W} class="action-section"><h2>HA to Git</h2><div class="action-row">
                <vaadin-button theme="secondary" data-testid="native-preview-save" ?disabled=${o}
                  aria-describedby=${L?"native-preview-warning":l} @click=${()=>this.startDirectionalPreview("save")}>Preview HA to Git</vaadin-button>
              </div></section>
              <section ?inert=${W} class="action-section"><h2>Git to HA</h2><div class="action-row">
                <vaadin-button theme="secondary" data-testid="native-preview-apply" ?disabled=${o}
                  aria-describedby=${L?"native-preview-warning":l} @click=${()=>this.startDirectionalPreview("apply")}>Preview Git to HA</vaadin-button>
              </div></section>
              ${L?a`<p id="native-preview-warning" data-testid="native-preview-warning" role="status">
                <ha-ops-status-badge severity="warning" label="Warning"></ha-ops-status-badge> ${L}
              </p>`:l}
              <section ?inert=${W} class="action-section"><h2>${b("heading.disk_usage")}</h2><div class="action-row">
                ${this.actionButton("disk_usage",b("action.check_disk_usage"),{disabled:C})}
                ${this.actionButton("docker_build_cache_prune",b("action.clear_docker_build_cache"),{disabled:C||!this.view.docker_build_cache?.available,confirm:b("confirm.docker_build_cache_prune")})}
              </div></section>
              ${this.view.docker_build_cache?.available?this.state.docker_build_cache_prune_fence?a`<p class="muted" role="status">${b("docker_prune.disabled.fence")}</p>`:l:a`<p class="muted" role="status">${this.view.docker_build_cache?.reason||""} ${this.view.docker_build_cache?.remedy||""}</p>`}
              <section ?inert=${W} class="action-section"><h2>${b("heading.deleted_devices")}</h2>
                <p class="action-hint" data-testid="cleanup-records-help">Home Assistant keeps registry records of removed devices and entities. Check finds these records for review before cleanup.</p>
                <div class="action-row cleanup-check-row">
                ${this.actionButton("deleted_devices_preview",b("action.check_deleted_devices"),{disabled:C})}
                ${this.cleanupOutcome?a`<span role="status" data-testid="cleanup-check-outcome">${this.cleanupOutcome}</span>`:l}
              </div></section>
              <section ?inert=${W} class="action-section"><h2>${b("heading.retained_devices")}</h2>
                <p class="action-hint" data-testid="retained-devices-help">MQTT can retain discovery messages for devices that are no longer present. Check finds these messages for review before cleanup.</p>
                <div class="action-row">
                ${this.actionButton("retained_devices_preview",b("action.check_retained_devices"),{disabled:C})}
              </div></section>
            </div>
          </section>
          <section ?inert=${W} class="card details-card"><div class="details-header"><h2>${b("heading.log")}</h2></div>
            <ha-ops-log .plainReport=${this.state.action_plain_report} .clearedPlainReports=${this.state.action_plain_cleared||[]} .lineAction=${this.state.last_action} .actionEvents=${this.state.action_events||[]} .historyEvicted=${this.state.action_events_evicted||0} .stdoutDropped=${this.state.action_stdout_dropped||0} .displayEpoch=${this.state.action_display_epoch||0} .writeWarnings=${this.view.native_live_write_warnings||[]} .journal=${V?.apply_operation?.journal||V?.apply_status?.journal||[]}
              .operation=${V?.apply_operation} .applyOutcome=${V?.apply_status} .connection=${this.connection} .csrf=${this.directCsrf}
              .previewLog=${this.state.last_action==="native_preview"}
              .lineContext=${JSON.stringify([this.state.last_action,this.state.last_run_at])} .lines=${[...this.state.last_details||[],...this.state.last_message&&this.state.last_details?.at(-1)!==this.state.last_message?[this.state.last_message]:[]]} .status=${this.state.last_status||"idle"}></ha-ops-log>
          </section>
        </div>
        ${W?a`<ha-ops-cm6-files .base=${U()}></ha-ops-cm6-files>`:a`<ha-ops-native-preview mode="changes" data-testid="change-list" .refreshState=${()=>this.loadHttpBaseline()}
          .rollbackReceipt=${this.rollbackReceipt} .backendVersion=${this.backendVersion} .config=${V}
          .guardDiscard=${this.guardNativeDiscard} .scopeDirty=${this.scopeDirty||this.selectionResetUncertain} .blocked=${C} .connection=${this.connection} .runCommand=${(M,s)=>this.runNative(M,s,"changes")}></ha-ops-native-preview>`}
        ${this.state.active_operation?.phase==="recovery_required"&&!this.nativeStorageRecoveryOwnsPanel()?a`
          <section ?inert=${W} class="card wide" role="alert" data-testid="operation-recovery">
            <h2>${b("heading.manual_recovery")}</h2>
            <p>${b("notice.operation_uncertain").replace("{command}",this.state.active_operation.command||"Operation")}</p>
            <p>${this.state.active_operation.evidence?.guidance||this.state.active_operation.message||b("notice.inspect_affected_state")}</p>
            ${this.state.active_operation.evidence?.kind?a`<p>${b("recovery.observed_kind",{kind:this.state.active_operation.evidence.kind.replaceAll("_"," ")})}</p>`:l}
            ${Number.isInteger(this.state.active_operation.evidence?.observed_path_count)?a`
              <p>${b("recovery.observed_paths",{count:this.state.active_operation.evidence.observed_path_count})}</p>`:l}
            ${typeof this.state.active_operation.evidence?.refs_match_pre=="boolean"?a`
              <p>${b("recovery.pre_refs_match",{value:b(this.state.active_operation.evidence.refs_match_pre?"text.yes":"text.no")})}</p>`:l}
            ${this.state.active_operation.evidence?.optional_snapshot_recorded?a`
              <p>${b("recovery.snapshot_available",{value:b(this.state.active_operation.evidence.optional_snapshot_available?"text.yes":"text.no")})}</p>`:l}
            ${this.state.active_operation.evidence?.affected_targets?.length?a`
              <p>${b("label.affected_targets").replace("{targets}",this.state.active_operation.evidence.affected_targets.join(", "))}</p>`:l}
          </section>`:l}
        ${this.view.docker_prune_recovery&&this.view.docker_prune_recovery.kind!=="idle"?a`
          <section ?inert=${W} class="card wide" role="alert" data-testid="docker-prune-recovery">
            <h2>${b("heading.disk_usage")}</h2>
            <p>${this.view.docker_prune_recovery?.kind==="corrupt"?b("message.docker_prune_ambiguity_corrupt"):this.view.docker_prune_recovery?.phase==="accepted"?b("message.docker_prune_phase_accepted"):this.view.docker_prune_recovery?.phase==="dispatching"?b("message.docker_prune_phase_dispatching"):b("message.docker_prune_ambiguity_valid")}</p>
            ${this.view.docker_prune_recovery?.phase==="resolution_required"?this.actionButton("docker_build_cache_prune_resolve",b("action.acknowledge_docker_prune"),{disabled:this.directMode||!!(this.acceptedCommandId||this.uncertainCommandId||this.replayPending)||!["connected","http"].includes(this.connection),payload:this.view.docker_prune_recovery.kind==="corrupt"?{mode:"corrupt",recovery_token:this.view.docker_prune_recovery.recovery_token}:{mode:"operation",operation_id:this.view.docker_prune_recovery.operation_id}}):l}
          </section>`:l}
        <div ?inert=${W} id="reactive-previews" data-testid="reactive-previews">${this.previewTemplate()}</div>
        ${this.renderGitAccess()}
        <section ?inert=${W} class="card wide"><h2>Direct HTTPS recovery</h2>
          ${this.directMode?a`<p>Recovery transport only. Normal Git and tool actions are disabled. Reload obtains a fresh protected session; commands never replay.</p>`:a`<p>${this.view.direct_access?.message||"Previously authorized browsers can use configured HTTPS recovery while Core is unavailable."}</p><vaadin-button theme="secondary" data-testid="direct-allow-browser" ?disabled=${!this.view.direct_access?.available||this.directBusy} @click=${this.allowDirectBrowser}>Allow this browser</vaadin-button>`}
        </section>
        ${this.directMode?l:a`<ha-ops-native-preview ?inert=${W} mode="structure" data-testid="tracked-structure"
          .guardDiscard=${this.guardNativeDiscard} .previewEvidence=${()=>!!this.querySelector('[data-testid="change-list"]')?.result} .backendVersion=${this.backendVersion} .config=${V} .blocked=${C}
          .draftChanged=${M=>{this.scopeDirty=M}}
          .connection=${this.connection} .runCommand=${(M,s)=>this.runNative(M,s,"structure")}></ha-ops-native-preview>`}
      </main>
      <vaadin-confirm-dialog confirm-theme="primary" cancel-theme="secondary" reject-theme="secondary"
        .opened=${this.confirmOpen}
        .message=${this.confirmMessage}
        .confirmText=${h.confirm}
        cancel-button-visible
        @confirm=${this.confirmMutation}
        @cancel=${()=>{this.confirmOpen=!1,this.confirmCommand=null}}
      ></vaadin-confirm-dialog>
      <vaadin-confirm-dialog confirm-theme="primary" cancel-theme="secondary" reject-theme="secondary"
        class="version-mismatch"
        .opened=${this.versionMismatchOpen}
        .header=${h.versionMismatchTitle||"New HA Ops Version Available"}
        .message=${this.versionMismatchMessage()}
        .confirmText=${h.reloadHaOps||"Reload HA Ops"}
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
          ${h.acknowledgeRisksContinue||"Acknowledge Risks & Continue"}
        </vaadin-button>
      </vaadin-confirm-dialog>
    `}observeLayout(){let t=this.querySelector(".control-card"),e=this.querySelector(".details-card");if(!t||!e)return;let C=()=>{Math.abs(t.getBoundingClientRect().top-e.getBoundingClientRect().top)<2?e.style.setProperty("--details-card-height",`${t.getBoundingClientRect().height}px`):e.style.removeProperty("--details-card-height")};this.resizeObserver=new ResizeObserver(C),this.resizeObserver.observe(t),window.addEventListener("resize",C),C()}confirmMutation=()=>{let t=this.confirmCommand;this.confirmOpen=!1,this.confirmCommand=null,t&&this.issue(t.command,t.payload)};async allowDirectBrowser(){this.directBusy=!0,this.requestUpdate();let t;try{if(t=window.open("about:blank","_blank"),!t)throw Error("Popup blocked");t.opener=null;let e=t.document.createElement("meta");e.name="referrer",e.content="no-referrer",t.document.head.append(e)}catch{t&&!t.closed&&t.close(),this.clientError="Allow popups, then explicitly allow this browser again.",this.directBusy=!1,this.requestUpdate();return}try{let e=await fetch(new URL("api/direct-access/setup",U()),{cache:"no-store"}),C=await e.json();if(!e.ok||!C.ok)throw Error(C.message||"HTTPS recovery unavailable.");let r=await fetch(new URL("api/direct-access/allow",U()),{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({nonce:C.nonce,address:C.origin})}),i=await r.json();if(!r.ok||!i.ok)throw Error(i.message||"Browser authorization refused.");if(t.closed)throw Error("The recovery window was closed; explicitly allow this browser again.");t.location.replace(i.url)}catch(e){t.close(),this.clientError=e.message}finally{this.directBusy=!1,this.requestUpdate()}}async dispatchCommand(t,e,C={}){if(this.directMode&&!p9.has(t))throw new Error("Direct HTTPS permits existing recovery only.");if(this.commandIntent||t==="generate_key"&&this.gitAccessBlocked())return;let r={command_id:o8(),command:t,generation:Number(this.state.operation_generation||0),payload:structuredClone(C)},i={id:r.command_id,generation:r.generation,command:t,sent:!1,recordSeen:!1};t==="native_rollback_apply"&&(i.ownerId=C.operation_id,i.journalPromise=new Promise(L=>{i.resolveJournal=L}),this.rollbackRequest=i,this.updateRollbackReceipt()),this.commandIntent=i,t==="deleted_devices_preview"&&(this.cancelCleanupScroll(),this.cleanupCheck={id:i.id},this.cleanupOutcome=""),t==="deleted_devices_delete"&&this.cancelCleanupScroll(),this.requestUpdate();let V=!1;try{let L=this.socket,o=t==="native_preview"||t==="native_review_apply"||t==="native_review_save"||t.startsWith("native_")&&!!(this.encryptionEnabled||this.view?.native?.encryption_enabled);if(!o&&c9.has(t)&&L&&L.readyState===window.WebSocket.OPEN&&!this.replayPending){let d=String(this.nextRequestId++),p=new Promise((x,f)=>this.pending.set(d,{resolve:x,reject:f,sent:!1,commandId:r.command_id})),A=this.pending.get(d);L.send(JSON.stringify({id:d,...r})),i.sent=!0,A.sent=!0;let c=await this.waitForRollbackJournal(i,p);if(c.observerDetached)return c;if(this.provenRollbackRefusal(i,c,c.status)&&(i.definitiveRefusal=c.message),!c.ok){V=!0;let x=new Error(c.message||"Command rejected");throw x.encryptionFeedback=c.encryption_feedback,x}return this.commandIntent===i&&(this.acceptedCommandId=r.command_id),this.reconcileAcceptedCommand(),this.requestUpdate(),e8.has(t)&&await this.pollCommandState(r.command_id),c}if(!o&&c9.has(t)&&L&&L.readyState!==window.WebSocket?.CLOSED)throw new Error("Connection state is unknown; the command was not retried.");i.sent=!0;let M,s=fetch(e,{method:"POST",headers:{Accept:"application/json","Content-Type":"application/json","X-Requested-With":"fetch",...this.directMode?{"X-CSRF-Token":this.directCsrf||""}:{}},body:JSON.stringify(r)}).then(async d=>{M=d.status,[401,403].includes(d.status)&&globalThis.dispatchEvent?.(new CustomEvent("ha-ops-encryption-lock"));let p=await d.json();return d.ok?p:{...p,ok:!1}}),n=await this.waitForRollbackJournal(i,s);if(n.observerDetached)return n;if(this.provenRollbackRefusal(i,n,M)&&(i.definitiveRefusal=n.message),!n.ok){V=!0;let d=new Error(n.message||"Command rejected");throw d.encryptionFeedback=n.encryption_feedback,d}return this.commandIntent===i&&(this.acceptedCommandId=r.command_id),this.reconcileAcceptedCommand(),this.requestUpdate(),t!=="native_rollback_apply"&&!n.journal_receipt&&await this.pollHttpCommand(r.command_id),n}catch(L){t==="deleted_devices_preview"&&this.cleanupCheck?.id===i.id&&(this.cancelCleanupScroll(),this.cleanupCheck.failed=!0,this.cleanupOutcome="Check failed. Run Check again.",this.requestUpdate());let o=this.commandIntent===i;if(t==="native_rollback_apply"&&i.sent){let M=A9(this.state,this.view.native,i);if(M?.settled)return this.rollbackJournalResult(M);if(i.transportError=L.message,i.definitiveRefusal&&!Object.hasOwn(this.state.command_records||{},i.id)){let s=this.updateRollbackReceipt();if(s?.settled)return this.rollbackJournalResult(s)}throw this.rollbackRequest===i&&(this.uncertainCommandId=i.id,this.scheduleHttpPoll(0)),L}throw!i.sent||V?(!i.sent&&this.rollbackRequest===i&&(this.rollbackRequest=null,this.updateRollbackReceipt()),o&&(this.commandIntent=null),this.acceptedCommandId===i.id&&(this.acceptedCommandId=null),this.uncertainCommandId===i.id&&(this.uncertainCommandId=null),this.reconcileAcceptedCommand(),this.requestUpdate()):o&&(this.uncertainCommandId=i.id,this.reconcileAcceptedCommand(),this.requestUpdate()),L}}provenRollbackRefusal(t,e,C){if(t.command!=="native_rollback_apply"||C!==409||e?.status!==409||e?.ok!==!1||e.schema_version!==1||typeof e.message!="string"||!e.message.trim())return!1;let r=e.unclaimed_rollback,i=e.state;return!!(r&&Object.keys(r).sort().join(",")==="command,command_id,generation,operation_id,state_revision"&&Number.isSafeInteger(r.generation)&&r.generation>=0&&r.command==="native_rollback_apply"&&r.command_id===t.id&&r.operation_id===t.ownerId&&r.generation===t.generation&&Number.isSafeInteger(r.state_revision)&&r.state_revision>=0&&r.state_revision===i?.state_revision&&i?.command_records&&typeof i.command_records=="object"&&!Array.isArray(i.command_records)&&!Object.hasOwn(i.command_records,t.id)&&!Object.hasOwn(this.state.command_records||{},t.id))}rollbackJournalResult(t){return{ok:t.kind==="completed",message:t.message,native_result:{message:t.message},journal_receipt:t}}updateRollbackReceipt(){let t=this.rollbackRequest;this.rollbackReceipt=A9(this.state,this.view.native,t),t?.definitiveRefusal&&!Object.hasOwn(this.state.command_records||{},t.id)&&this.rollbackReceipt?.kind==="unknown"&&(this.rollbackReceipt={commandId:t.id,ownerId:t.ownerId,kind:"failed",message:t.definitiveRefusal,settled:!0});let e=(this.state.active_operation?.command==="native_apply"?this.state.active_operation.command_id:this.view.native?.apply_operation?.operation_id)||this.view.native?.apply_status?.command_id;t&&e&&e!==t.ownerId&&(t.superseded=!0);let C=this.rollbackReceipt;return t&&C&&!C.settled&&Object.hasOwn(this.state.command_records||{},t.id)&&(t.definitiveRefusal=null,t.observationSettled=!1,t.sent&&!t.superseded&&(this.acceptedCommandId=t.id)),t&&C?.settled&&C.commandId===t.id&&C.ownerId===t.ownerId&&(t.observationSettled=!0,this.commandIntent===t&&(this.commandIntent=null),this.acceptedCommandId===t.id&&(this.acceptedCommandId=null),this.uncertainCommandId===t.id&&(this.uncertainCommandId=null),!this.httpAuthorizationFailed&&(this.clientError===t.transportError||this.clientError===this.rollbackObservationError)&&(this.clientError=""),t.resolveJournal?.(this.rollbackJournalResult(C))),C}waitForRollbackJournal(t,e){return t.command!=="native_rollback_apply"?e:(this.scheduleHttpPoll(0),Promise.race([e,t.journalPromise]))}async pollHttpCommand(t){await this.pollCommandState(t),(!this.socket||this.socket.readyState!==window.WebSocket.OPEN)&&this.setConnection("http")}async pollCommandState(t,e=1e4,C=100){let r=Date.now()+e;for(;Date.now()<r;){let i=await fetch("api/v1/state");if(!i.ok)throw new Error("Could not refresh HA Ops state.");this.applyBaseline(await i.json());let V=this.state.command_records?.[t]?.status;if(V==="terminal")return;if(V==="failed_unknown")throw new Error("Command outcome is unknown.");await new Promise(L=>setTimeout(L,C))}throw new Error("Command did not finish before the HTTP fallback timeout.")}connect(){if(this.directMode){this.socket=null,Promise.resolve(window.haOpsBootstrap).then(()=>this.loadHttpBaseline());return}if(this.reconnectTimer&&clearTimeout(this.reconnectTimer),this.reconnectTimer=null,this.setConnection("connecting"),this.replayPending=!0,typeof window.WebSocket!="function"){this.socket=null,this.loadHttpBaseline();return}let t=new WebSocket(a8());this.socket=t,t.addEventListener("open",()=>{this.setConnection("replaying"),t.send(JSON.stringify({id:String(this.nextRequestId++),command:"replay"}))}),t.addEventListener("message",e=>this.receive(JSON.parse(e.data))),t.addEventListener("close",()=>{if(!this.shouldReconnect)return;this.setConnection("reconnecting"),this.reconnectStableTimer&&clearTimeout(this.reconnectStableTimer);for(let C of this.pending.values())C.sent&&(this.uncertainCommandId=C.commandId),C.reject(new Error(C.sent?"Command outcome is unknown after disconnect.":"WebSocket unavailable."));this.pending.clear();let e=this.reconnectDelayMs;this.reconnectDelayMs=Math.min(this.reconnectDelayMs*2,3e4),this.reconnectTimer=setTimeout(()=>this.connect(),e)})}async loadHttpBaseline(){if(this.httpReadPromise)return this.httpReadPromise;if(!this.shouldReconnect||this.httpAuthorizationFailed)return;let t=this.httpReadEpoch,e=new AbortController;this.httpReadController=e;let C=!this.directMode&&this.socket?.readyState===window.WebSocket.OPEN&&this.connection==="connected"&&!this.replayPending,r=setTimeout(()=>e.abort(),5e3);return this.httpReadPromise=(async()=>{await Promise.resolve();try{if(this.directMode&&!this.directCsrf){let L=await fetch(new URL("api/session",U()),{cache:"no-store",signal:e.signal});if([401,403].includes(L.status))throw this.httpAuthorizationFailed=!0,new Error("Authorization required. Allow this browser from Home Assistant again.");if(!L.ok)throw new Error("Could not refresh the protected browser session.");let o=await L.json();if(typeof o.csrf!="string"||!o.csrf)throw new Error("Protected browser session is unavailable.");if(!this.shouldReconnect||t!==this.httpReadEpoch)return;this.directCsrf=o.csrf}let i=await fetch(new URL("api/v1/state",U()),{cache:"no-store",signal:e.signal});if(i.status===401||i.status===403)throw this.httpAuthorizationFailed=!0,new Error("Authorization required. Allow this browser from Home Assistant again.");if(!i.ok)throw new Error("Could not refresh HA Ops state.");let V=await i.json();if(!this.shouldReconnect||t!==this.httpReadEpoch||!this.applyBaseline(V))return;(this.directMode||!this.socket||this.socket.readyState!==window.WebSocket.OPEN)&&(this.replayPending=!1,this.setConnection("http"))}catch(i){if(!this.shouldReconnect||t!==this.httpReadEpoch)return;this.rollbackObservationError=i.message,C&&this.socket?.readyState===window.WebSocket.OPEN&&!this.httpAuthorizationFailed?(this.clientError=i.message,this.requestUpdate()):this.markUnknown(i),this.rollbackReceipt&&!this.rollbackReceipt.settled&&(this.rollbackReceipt={...this.rollbackReceipt,kind:"unknown",message:this.httpAuthorizationFailed?i.message:"Roll Back outcome is unconfirmed. Checking the stored outcome; the request is not repeated."})}finally{clearTimeout(r),this.httpReadController===e&&(this.httpReadController=null),this.httpReadPromise=null,this.scheduleHttpPoll()}})(),this.httpReadPromise}scheduleHttpPoll(t=2e3){if(this.httpPollTimer&&clearTimeout(this.httpPollTimer),this.httpPollTimer=null,!this.shouldReconnect||this.httpAuthorizationFailed)return;let e=this.rollbackRequest&&!this.rollbackRequest.observationSettled&&!this.rollbackRequest.superseded;!this.directMode&&this.socket?.readyState===window.WebSocket.OPEN&&!e||(this.httpPollTimer=setTimeout(()=>{this.httpPollTimer=null,this.loadHttpBaseline()},t))}receive(t){if(t.type==="ready"||t.type==="replay"){if(!this.applyBaseline(t))return;this.replayPending=!1,this.setConnection("connected"),this.reconnectStableTimer&&clearTimeout(this.reconnectStableTimer),this.reconnectStableTimer=setTimeout(()=>{this.reconnectDelayMs=1200,this.reconnectStableTimer=null},1e4);for(let e of this.queuedFrames.splice(0))this.receive(e);return}if(this.replayPending&&["state_patch","log_line","command_status"].includes(t.type)){this.queuedFrames.push(t);return}if(t.type==="state_patch"&&this.applyPatch(t),t.type==="state"&&this.applyBaseline(t),t.type==="result"&&t.id&&this.pending.has(t.id)){let e=this.pending.get(t.id);this.pending.delete(t.id),e.resolve(t)}}applyBaseline(t){if(!t.state)return!1;if(t.schema_version!==1)return this.markUnknown(new Error("Incompatible HA Ops response; reload the page.")),!1;let e=Number(t.revision??t.state_revision??t.state.state_revision??0);return!Number.isSafeInteger(e)||e<0?(this.markUnknown(new Error("Invalid HA Ops state revision; reload the page.")),!1):e<this.revision?!1:(h=Object.fromEntries(Object.entries(d9).map(([C,r])=>[C,t.text?.[r]||r])),h.catalog=t.text||{},this.view=t.view||{},!this.clientVersion&&f1(t.backend_version)&&(this.clientVersion=String(t.backend_version)),this.observeBackendVersion(t.backend_version),this.state=m9(structuredClone(t.state)),!this.httpAuthorizationFailed&&(!this.rollbackRequest||this.clientError===this.rollbackRequest.transportError||this.clientError===this.rollbackObservationError)&&(this.clientError=""),this.reconcileAcceptedCommand(),this.revision=e,!0)}applyPatch(t){if(t.schema_version!==1){this.markUnknown(new Error("Incompatible HA Ops response; reload the page."));return}this.observeBackendVersion(t.backend_version);let e=Number(t.base_revision),C=Number(t.revision);if(!(C<=this.revision)){if(t.state_complete===!0){this.applyBaseline({...t,state:t.patch});return}if(e!==this.revision){this.replayPending=!0,this.setConnection("replaying"),this.socket?.send(JSON.stringify({id:String(this.nextRequestId++),command:"replay"}));return}this.state=m9({...this.state,...t.patch||{}}),t.view&&(this.view=t.view),this.reconcileAcceptedCommand(),t.text&&(h=Object.fromEntries(Object.entries(d9).map(([r,i])=>[r,t.text[i]||i])),h.catalog=t.text),this.revision=C}}observeBackendVersion(t){if(f1(t)&&f1(this.backendVersion)&&String(t)!==this.backendVersion&&this.forgetCommandIntent(),!f1(t)||!f1(this.clientVersion)){this.backendVersion=f1(t)?String(t):this.backendVersion,this.versionMismatchOpen=!1;return}let e=String(t);this.backendVersion=e,this.versionMismatchOpen=e!==this.clientVersion&&this.acknowledgedBackendVersion!==e}versionMismatchMessage(){let t=this.backendVersion||"";return(h.versionMismatchWarning||"A new HA Ops version {version} is available. Correct client operation is not guaranteed until you reload HA Ops.").replaceAll("{version}",t)}reloadHaOps=()=>{window.location.reload()};acknowledgeVersionMismatch=()=>{f1(this.backendVersion)&&(this.acknowledgedBackendVersion=String(this.backendVersion)),this.versionMismatchOpen=!1};isRunning(){return this.state.last_status==="running"||Object.values(this.state.command_records||{}).some(t=>["accepted","running","failed_unknown"].includes(t.status))}forgetCommandIntent(){this.commandIntent?.sent&&(this.acceptedCommandId=this.commandIntent.id),this.commandIntent=null}previewEditBlocked(){return!!(this.commandIntent||this.acceptedCommandId||this.uncertainCommandId)||this.isRunning()||!!this.state.active_operation||!!(this.state.deleted_devices_recovery_phase&&this.state.deleted_devices_recovery_phase!=="none")||!!this.state.docker_build_cache_prune_fence}reconcileAcceptedCommand(){this.updateRollbackReceipt();let t=this.rollbackRequest?.id,e=this.commandIntent;if(e&&e.id!==t){let r=this.state.command_records?.[e.id];r&&r.command!==e.command||!r&&e.recordSeen?this.forgetCommandIntent():r?.status==="terminal"?this.commandIntent=null:r&&(e.recordSeen=!0)}if(this.uncertainCommandId&&this.uncertainCommandId!==t){let r=this.state.command_records?.[this.uncertainCommandId];r?.status==="terminal"?(this.uncertainCommandId=null,this.clientError=""):(r?.status==="accepted"||r?.status==="running")&&(this.acceptedCommandId=this.uncertainCommandId)}if(!this.acceptedCommandId||this.acceptedCommandId===t)return;this.state.command_records?.[this.acceptedCommandId]?.status==="terminal"&&(this.acceptedCommandId=null)}previewTemplate(){let t=n8(this.state,["deleted_devices_preview","retained_devices_preview","deleted_devices_delete","retained_devices_delete"]);return a`${this.renderDeletedPreview(t)}${this.renderRetainedPreview(t)}`}renderDeletedPreview(t){if(this.state.deleted_devices_pending_confirmation){let n=h9(this.state,"deleted_devices_pending"),d=Number(this.state.deleted_devices_pending_device_count||0)+Number(this.state.deleted_devices_pending_entity_count||0),p=(h.pendingDeletedDevicesTitle||"Pending {entries} cleanup").replace("{entries}",n),A=(h.pendingDeletedDevicesRemoved||"- {entries} removed by this cleanup: {count}").replace("{entries}",n).replace("{count}",String(d)).replace(/^\s*-\s*/,""),c=this.state.deleted_devices_pending_tree,x=this.state.deleted_devices_pending_tree_error||"",f=h.pendingDiffUnavailable||"Pending diff unavailable: {error}";return a`
        <section class="card wide" data-testid="deleted-devices-preview-section">
          <h2>${p}</h2>
          <p>${this.state.last_message||h.pendingDeletedDevicesMessage||"Deleted devices cleanup is waiting for your decision."}</p>
          <p>${A}</p>
          <p>${h.deletedDevicesPendingNotice||"Confirm Changes keeps this cleanup. Revert Changes restores only entries removed by this cleanup."}</p>
          ${c?u9(c,!0):a`<p>${f.replace("{error}",x)}</p>`}
          <ha-ops-pending-raw-diff></ha-ops-pending-raw-diff>
          <div class="actions deletion-actions"><div class="action-row">
            ${this.actionButton("deleted_devices_confirm",h.confirmChanges||"Confirm Changes",{disabled:this.directMode||this.mutationBlocked(),theme:"primary"})}
            ${this.actionButton("deleted_devices_revert",h.revertDeletedDevices||"Revert Changes",{disabled:this.directMode||this.isRunning()})}
          </div></div>
        </section>
      `}let e=this.state.last_deleted_devices_rows||[],C=this.state.last_deleted_devices_tree,r=Number(this.state.last_deleted_devices_count||0);if(!!!(this.cleanupCheck&&!this.cleanupCheck.failed&&(this.cleanupCheck.identity===this.cleanupIdentity()||t&&this.state.last_action==="deleted_devices_preview")))return l;let V=this.directMode||this.isRunning()||!!this.state.deleted_devices_pending_confirmation||!r||!this.state.last_deleted_devices_fingerprint,L=h9(this.state),o=h.confirmDeletedDevicesDelete.replace("{entries}",L),M=this.state.deleted_devices_backup_refusal,s=M?.fingerprint===this.state.last_deleted_devices_fingerprint&&M?.generated_at===this.state.last_deleted_devices_generated_at?M:null;return a`
      <section class="card wide" data-testid="deleted-devices-preview-section">
        <h2>${h.deletedDevicesPreview}</h2>
        <p>${h.generatedAt} <span data-transient="deleted-devices-generated">${this.view.display_times?.last_deleted_devices_generated_at||this.state.last_deleted_devices_generated_at||""}</span></p>
        <div data-transient="deleted-devices-preview">${this.cleanupBusy()?a`<p role="status">Checking deleted entries…</p>`:this.state.last_deleted_devices_generated_at?r?C?u9(C):s8(e):a`<p>No deleted devices or entities found.</p>`:l}</div>
        ${r>0&&this.state.last_deleted_devices_generated_at&&this.state.last_deleted_devices_command_id&&!this.cleanupBusy()&&(!this.cleanupCheck||this.cleanupCheck.identity)?a`<ha-ops-proposed-raw-diff .identity=${this.cleanupIdentity()}></ha-ops-proposed-raw-diff>`:l}
        ${s?a`<p role="alert" data-testid="deleted-devices-backup-warning"><ha-ops-status-badge severity="warning" label="Warning"></ha-ops-status-badge> ${s.message} You can retry after creating a fresh system backup or explicitly proceed without one for this cleanup attempt.</p>`:l}
        ${r>0?a`
          <div class="actions deletion-actions"><div class="action-row">
            ${s?this.actionButton("deleted_devices_delete",h.acknowledgeBackup,{disabled:V,confirm:`${o} No fresh system backup is available. Proceed without one for this cleanup attempt?`,payload:{backup_ack:!0,refusal_id:s.refusal_id,fingerprint:s.fingerprint,generated_at:s.generated_at}}):l}
            ${this.actionButton("deleted_devices_delete",s?"Retry after backup":h.removeDeletedEntries,{disabled:V,confirm:o,theme:"primary"})}
          </div></div>
        `:l}
      </section>
    `}renderRetainedPreview(t){let e=this.state.last_retained_devices_rows||[],C=e.filter(V=>V.selected).map(V=>V.identity);if(!(!!this.state.last_retained_devices_generated_at||t&&this.state.last_action==="retained_devices_preview"))return l;let i=this.directMode||this.isRunning()||!!this.state.deleted_devices_pending_confirmation||!e.length||!this.state.last_retained_devices_fingerprint;return a`
      <section class="card wide" data-testid="retained-devices-preview-section">
        <h2>${h.retainedDevicesPreview}</h2>
        <p class="muted">${h.retainedPreviewNotice}</p>
        <p class="muted">${h.retainedDeleteNotice}</p>
        <p>${h.generatedAt} <span data-transient="retained-devices-generated">${this.view.display_times?.last_retained_devices_generated_at||this.state.last_retained_devices_generated_at||""}</span></p>
          <div data-transient="retained-devices-preview">${l8(e,i,(V,L)=>this.issue("select_retained_device",{retained_preview_fingerprint:this.state.last_retained_devices_fingerprint||"",retained_preview_generated_at:this.state.last_retained_devices_generated_at||"",identity:V,selected:L}))}</div>
          ${e.length?a`<div class="actions deletion-actions"><div class="action-row">
            ${this.actionButton("retained_devices_delete",h.deleteRetainedDevices,{disabled:i||!C.length,payload:{retained_preview_fingerprint:this.state.last_retained_devices_fingerprint||"",retained_preview_generated_at:this.state.last_retained_devices_generated_at||"",candidate:C},confirm:h.confirmRetainedDevicesDelete,theme:"primary"})}
          </div></div>`:l}
      </section>
    `}markUnknown(t){this.setConnection("unknown"),this.clientError=t.message,this.requestUpdate()}handleCommandError(t){let e=t?.message||String(t);if(e.includes("unknown")||e.includes("Connection state")||e.includes("WebSocket unavailable")||e.includes("disconnect")){this.markUnknown(new Error(e));return}this.clientError=e,this.updateStatusBadge()}setConnection(t){if(!["connected","http"].includes(t))for(let e of this.querySelectorAll?.("ha-ops-native-preview")||[])e.cancelSaveConfirmation();["connecting","reconnecting","unknown"].includes(t)&&this.forgetCommandIntent(),t!=="http"&&this.httpPollTimer&&(clearTimeout(this.httpPollTimer),this.httpPollTimer=null),this.connection=t,this.updateStatusBadge()}isDegradedConnection(){return["reconnecting","http","unknown"].includes(this.connection)}updateStatusBadge(){this.requestUpdate()}};if(!["#cm6-prototype","#file-preview"].includes(location.hash))customElements.define("ha-ops-app",T2);else{let H=new URL(location.href);H.hash="",H.search="",H.pathname.endsWith("/")||(H.pathname+="/");let t=location.hash,e=new AbortController,C,r=async()=>{let i=await fetch(new URL("__dev_harness__/cm6-snapshot?case=universal",H),{cache:"no-store",signal:e.signal});if(!i.ok)throw Error("Fixture unavailable");let V=await i.json();if(V.capability!=="cm6-fixture-v1")throw Error("Fixture unavailable");return{module:await import(new URL("assets/cm6-prototype.js",H).href),snapshot:V}};Promise.race([r(),new Promise((i,V)=>{C=setTimeout(()=>{e.abort(),V(Error("Fixture timeout"))},5e3)})]).then(({module:i,snapshot:V})=>{if(location.hash!==t)throw Error("Fixture navigation changed");t==="#file-preview"?(W=!0,customElements.define("ha-ops-app",T2)):i.openPrototype(V,H)}).catch(()=>customElements.define("ha-ops-app",T2)).finally(()=>clearTimeout(C))}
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
lit-html/directives/repeat.js:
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

@vaadin/vaadin-themable-mixin/src/css-utils.js:
@vaadin/a11y-base/src/styles/sr-only-styles.js:
@vaadin/component-base/src/define.js:
@vaadin/component-base/src/dom-utils.js:
@vaadin/component-base/src/dir-mixin.js:
@vaadin/component-base/src/element-mixin.js:
@vaadin/component-base/src/polylit-mixin.js:
@vaadin/vaadin-themable-mixin/src/css-property-observer.js:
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
@vaadin/text-area/src/styles/vaadin-text-area-base-styles.js:
@vaadin/component-base/src/resize-mixin.js:
@vaadin/field-base/src/text-area-controller.js:
@vaadin/text-area/src/vaadin-text-area-mixin.js:
@vaadin/text-area/src/vaadin-text-area.js:
  (**
   * @license
   * Copyright (c) 2021 - 2026 Vaadin Ltd.
   * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
   *)

@vaadin/vaadin-themable-mixin/vaadin-theme-property-mixin.js:
@vaadin/vaadin-themable-mixin/vaadin-themable-mixin.js:
@vaadin/vaadin-themable-mixin/register-styles.js:
@vaadin/grid/src/lit/renderer-directives.js:
@vaadin/grid/src/lit/column-renderer-directives.js:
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
@vaadin/overlay/src/vaadin-overlay-position-mixin.js:
@vaadin/item/src/styles/vaadin-item-base-styles.js:
@vaadin/item/src/vaadin-item-mixin.js:
@vaadin/select/src/vaadin-select-item.js:
@vaadin/a11y-base/src/list-mixin.js:
@vaadin/list-box/src/styles/vaadin-list-box-base-styles.js:
@vaadin/select/src/vaadin-select-list-box.js:
@vaadin/select/src/styles/vaadin-select-overlay-base-styles.js:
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

lit-html/directive-helpers.js:
lit-html/directives/live.js:
lit-html/directives/ref.js:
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
  (**
   * @license
   * Copyright (c) 2016 - 2026 Vaadin Ltd.
   * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
   *)

lit-html/directives/class-map.js:
lit-html/directives/if-defined.js:
  (**
   * @license
   * Copyright 2018 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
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
@vaadin/popover/src/vaadin-popover-overlay-mixin.js:
@vaadin/a11y-base/src/keyboard-direction-mixin.js:
  (**
   * @license
   * Copyright (c) 2022 - 2026 Vaadin Ltd.
   * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
   *)

@vaadin/overlay/src/vaadin-overlay-utils.js:
@vaadin/popover/src/styles/vaadin-popover-overlay-base-styles.js:
@vaadin/popover/src/vaadin-popover-overlay.js:
@vaadin/popover/src/vaadin-popover-focus-controller.js:
@vaadin/popover/src/vaadin-popover-position-mixin.js:
@vaadin/popover/src/vaadin-popover-target-mixin.js:
@vaadin/popover/src/vaadin-popover.js:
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
