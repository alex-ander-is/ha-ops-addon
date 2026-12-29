var S2=globalThis,_2=S2.ShadowRoot&&(S2.ShadyCSS===void 0||S2.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,R5=Symbol(),d0=new WeakMap,x1=class{constructor(C,e,t){if(this._$cssResult$=!0,t!==R5)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=C,this.t=e}get styleSheet(){let C=this.o,e=this.t;if(_2&&C===void 0){let t=e!==void 0&&e.length===1;t&&(C=d0.get(e)),C===void 0&&((this.o=C=new CSSStyleSheet).replaceSync(this.cssText),t&&d0.set(e,C))}return C}toString(){return this.cssText}},u=V=>new x1(typeof V=="string"?V:V+"",void 0,R5),h=(V,...C)=>{let e=V.length===1?V[0]:C.reduce((t,H,r)=>t+(i=>{if(i._$cssResult$===!0)return i.cssText;if(typeof i=="number")return i;throw Error("Value passed to 'css' function must be a 'css' function result: "+i+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(H)+V[r+1],V[0]);return new x1(e,V,R5)},y2=(V,C)=>{if(_2)V.adoptedStyleSheets=C.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let e of C){let t=document.createElement("style"),H=S2.litNonce;H!==void 0&&t.setAttribute("nonce",H),t.textContent=e.cssText,V.appendChild(t)}},P5=_2?V=>V:V=>V instanceof CSSStyleSheet?(C=>{let e="";for(let t of C.cssRules)e+=t.cssText;return u(e)})(V):V;var{is:t9,defineProperty:H9,getOwnPropertyDescriptor:V9,getOwnPropertyNames:r9,getOwnPropertySymbols:i9,getPrototypeOf:L9}=Object,b2=globalThis,l0=b2.trustedTypes,o9=l0?l0.emptyScript:"",a9=b2.reactiveElementPolyfillSupport,C2=(V,C)=>V,B5={toAttribute(V,C){switch(C){case Boolean:V=V?o9:null;break;case Object:case Array:V=V==null?V:JSON.stringify(V)}return V},fromAttribute(V,C){let e=V;switch(C){case Boolean:e=V!==null;break;case Number:e=V===null?null:Number(V);break;case Object:case Array:try{e=JSON.parse(V)}catch{e=null}}return e}},w2=(V,C)=>!t9(V,C),p0={attribute:!0,type:String,converter:B5,reflect:!1,useDefault:!1,hasChanged:w2};Symbol.metadata??=Symbol("metadata"),b2.litPropertyMetadata??=new WeakMap;var H1=class extends HTMLElement{static addInitializer(C){this._$Ei(),(this.l??=[]).push(C)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(C,e=p0){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(C)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(C,e),!e.noAccessor){let t=Symbol(),H=this.getPropertyDescriptor(C,t,e);H!==void 0&&H9(this.prototype,C,H)}}static getPropertyDescriptor(C,e,t){let{get:H,set:r}=V9(this.prototype,C)??{get(){return this[e]},set(i){this[e]=i}};return{get:H,set(i){let L=H?.call(this);r?.call(this,i),this.requestUpdate(C,L,t)},configurable:!0,enumerable:!0}}static getPropertyOptions(C){return this.elementProperties.get(C)??p0}static _$Ei(){if(this.hasOwnProperty(C2("elementProperties")))return;let C=L9(this);C.finalize(),C.l!==void 0&&(this.l=[...C.l]),this.elementProperties=new Map(C.elementProperties)}static finalize(){if(this.hasOwnProperty(C2("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(C2("properties"))){let e=this.properties,t=[...r9(e),...i9(e)];for(let H of t)this.createProperty(H,e[H])}let C=this[Symbol.metadata];if(C!==null){let e=litPropertyMetadata.get(C);if(e!==void 0)for(let[t,H]of e)this.elementProperties.set(t,H)}this._$Eh=new Map;for(let[e,t]of this.elementProperties){let H=this._$Eu(e,t);H!==void 0&&this._$Eh.set(H,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(C){let e=[];if(Array.isArray(C)){let t=new Set(C.flat(1/0).reverse());for(let H of t)e.unshift(P5(H))}else C!==void 0&&e.push(P5(C));return e}static _$Eu(C,e){let t=e.attribute;return t===!1?void 0:typeof t=="string"?t:typeof C=="string"?C.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(C=>this.enableUpdating=C),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(C=>C(this))}addController(C){(this._$EO??=new Set).add(C),this.renderRoot!==void 0&&this.isConnected&&C.hostConnected?.()}removeController(C){this._$EO?.delete(C)}_$E_(){let C=new Map,e=this.constructor.elementProperties;for(let t of e.keys())this.hasOwnProperty(t)&&(C.set(t,this[t]),delete this[t]);C.size>0&&(this._$Ep=C)}createRenderRoot(){let C=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return y2(C,this.constructor.elementStyles),C}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(C=>C.hostConnected?.())}enableUpdating(C){}disconnectedCallback(){this._$EO?.forEach(C=>C.hostDisconnected?.())}attributeChangedCallback(C,e,t){this._$AK(C,t)}_$ET(C,e){let t=this.constructor.elementProperties.get(C),H=this.constructor._$Eu(C,t);if(H!==void 0&&t.reflect===!0){let r=(t.converter?.toAttribute!==void 0?t.converter:B5).toAttribute(e,t.type);this._$Em=C,r==null?this.removeAttribute(H):this.setAttribute(H,r),this._$Em=null}}_$AK(C,e){let t=this.constructor,H=t._$Eh.get(C);if(H!==void 0&&this._$Em!==H){let r=t.getPropertyOptions(H),i=typeof r.converter=="function"?{fromAttribute:r.converter}:r.converter?.fromAttribute!==void 0?r.converter:B5;this._$Em=H;let L=i.fromAttribute(e,r.type);this[H]=L??this._$Ej?.get(H)??L,this._$Em=null}}requestUpdate(C,e,t,H=!1,r){if(C!==void 0){let i=this.constructor;if(H===!1&&(r=this[C]),t??=i.getPropertyOptions(C),!((t.hasChanged??w2)(r,e)||t.useDefault&&t.reflect&&r===this._$Ej?.get(C)&&!this.hasAttribute(i._$Eu(C,t))))return;this.C(C,e,t)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(C,e,{useDefault:t,reflect:H,wrapped:r},i){t&&!(this._$Ej??=new Map).has(C)&&(this._$Ej.set(C,i??e??this[C]),r!==!0||i!==void 0)||(this._$AL.has(C)||(this.hasUpdated||t||(e=void 0),this._$AL.set(C,e)),H===!0&&this._$Em!==C&&(this._$Eq??=new Set).add(C))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let C=this.scheduleUpdate();return C!=null&&await C,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[H,r]of this._$Ep)this[H]=r;this._$Ep=void 0}let t=this.constructor.elementProperties;if(t.size>0)for(let[H,r]of t){let{wrapped:i}=r,L=this[H];i!==!0||this._$AL.has(H)||L===void 0||this.C(H,void 0,r,L)}}let C=!1,e=this._$AL;try{C=this.shouldUpdate(e),C?(this.willUpdate(e),this._$EO?.forEach(t=>t.hostUpdate?.()),this.update(e)):this._$EM()}catch(t){throw C=!1,this._$EM(),t}C&&this._$AE(e)}willUpdate(C){}_$AE(C){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(C)),this.updated(C)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(C){return!0}update(C){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(C){}firstUpdated(C){}};H1.elementStyles=[],H1.shadowRootOptions={mode:"open"},H1[C2("elementProperties")]=new Map,H1[C2("finalized")]=new Map,a9?.({ReactiveElement:H1}),(b2.reactiveElementVersions??=[]).push("2.1.2");var I5=globalThis,A0=V=>V,O2=I5.trustedTypes,c0=O2?O2.createPolicy("lit-html",{createHTML:V=>V}):void 0,D5="$lit$",V1=`lit$${Math.random().toFixed(9).slice(2)}$`,$5="?"+V1,n9=`<${$5}>`,Z1=document,H2=()=>Z1.createComment(""),V2=V=>V===null||typeof V!="object"&&typeof V!="function",N5=Array.isArray,f0=V=>N5(V)||typeof V?.[Symbol.iterator]=="function",F5=`[ 	
\f\r]`,t2=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,m0=/-->/g,h0=/>/g,f1=RegExp(`>|${F5}(?:([^\\s"'>=/]+)(${F5}*=${F5}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),u0=/'/g,v0=/"/g,g0=/^(?:script|style|textarea|title)$/i,z5=V=>(C,...e)=>({_$litType$:V,strings:C,values:e}),M=z5(1),X6=z5(2),Y6=z5(3),B=Symbol.for("lit-noChange"),l=Symbol.for("lit-nothing"),x0=new WeakMap,g1=Z1.createTreeWalker(Z1,129);function Z0(V,C){if(!N5(V)||!V.hasOwnProperty("raw"))throw Error("invalid template strings array");return c0!==void 0?c0.createHTML(C):C}var S0=(V,C)=>{let e=V.length-1,t=[],H,r=C===2?"<svg>":C===3?"<math>":"",i=t2;for(let L=0;L<e;L++){let o=V[L],n,s,a=-1,d=0;for(;d<o.length&&(i.lastIndex=d,s=i.exec(o),s!==null);)d=i.lastIndex,i===t2?s[1]==="!--"?i=m0:s[1]!==void 0?i=h0:s[2]!==void 0?(g0.test(s[2])&&(H=RegExp("</"+s[2],"g")),i=f1):s[3]!==void 0&&(i=f1):i===f1?s[0]===">"?(i=H??t2,a=-1):s[1]===void 0?a=-2:(a=i.lastIndex-s[2].length,n=s[1],i=s[3]===void 0?f1:s[3]==='"'?v0:u0):i===v0||i===u0?i=f1:i===m0||i===h0?i=t2:(i=f1,H=void 0);let p=i===f1&&V[L+1].startsWith("/>")?" ":"";r+=i===t2?o+n9:a>=0?(t.push(n),o.slice(0,a)+D5+o.slice(a)+V1+p):o+V1+(a===-2?L:p)}return[Z0(V,r+(V[e]||"<?>")+(C===2?"</svg>":C===3?"</math>":"")),t]},r2=class V{constructor({strings:C,_$litType$:e},t){let H;this.parts=[];let r=0,i=0,L=C.length-1,o=this.parts,[n,s]=S0(C,e);if(this.el=V.createElement(n,t),g1.currentNode=this.el.content,e===2||e===3){let a=this.el.content.firstChild;a.replaceWith(...a.childNodes)}for(;(H=g1.nextNode())!==null&&o.length<L;){if(H.nodeType===1){if(H.hasAttributes())for(let a of H.getAttributeNames())if(a.endsWith(D5)){let d=s[i++],p=H.getAttribute(a).split(V1),c=/([.?@])?(.*)/.exec(d);o.push({type:1,index:r,name:c[2],strings:p,ctor:c[1]==="."?T2:c[1]==="?"?E2:c[1]==="@"?R2:_1}),H.removeAttribute(a)}else a.startsWith(V1)&&(o.push({type:6,index:r}),H.removeAttribute(a));if(g0.test(H.tagName)){let a=H.textContent.split(V1),d=a.length-1;if(d>0){H.textContent=O2?O2.emptyScript:"";for(let p=0;p<d;p++)H.append(a[p],H2()),g1.nextNode(),o.push({type:2,index:++r});H.append(a[d],H2())}}}else if(H.nodeType===8)if(H.data===$5)o.push({type:2,index:r});else{let a=-1;for(;(a=H.data.indexOf(V1,a+1))!==-1;)o.push({type:7,index:r}),a+=V1.length-1}r++}}static createElement(C,e){let t=Z1.createElement("template");return t.innerHTML=C,t}};function S1(V,C,e=V,t){if(C===B)return C;let H=t!==void 0?e._$Co?.[t]:e._$Cl,r=V2(C)?void 0:C._$litDirective$;return H?.constructor!==r&&(H?._$AO?.(!1),r===void 0?H=void 0:(H=new r(V),H._$AT(V,e,t)),t!==void 0?(e._$Co??=[])[t]=H:e._$Cl=H),H!==void 0&&(C=S1(V,H._$AS(V,C.values),H,t)),C}var k2=class{constructor(C,e){this._$AV=[],this._$AN=void 0,this._$AD=C,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(C){let{el:{content:e},parts:t}=this._$AD,H=(C?.creationScope??Z1).importNode(e,!0);g1.currentNode=H;let r=g1.nextNode(),i=0,L=0,o=t[0];for(;o!==void 0;){if(i===o.index){let n;o.type===2?n=new R1(r,r.nextSibling,this,C):o.type===1?n=new o.ctor(r,o.name,o.strings,this,C):o.type===6&&(n=new P2(r,this,C)),this._$AV.push(n),o=t[++L]}i!==o?.index&&(r=g1.nextNode(),i++)}return g1.currentNode=Z1,H}p(C){let e=0;for(let t of this._$AV)t!==void 0&&(t.strings!==void 0?(t._$AI(C,t,e),e+=t.strings.length-2):t._$AI(C[e])),e++}},R1=class V{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(C,e,t,H){this.type=2,this._$AH=l,this._$AN=void 0,this._$AA=C,this._$AB=e,this._$AM=t,this.options=H,this._$Cv=H?.isConnected??!0}get parentNode(){let C=this._$AA.parentNode,e=this._$AM;return e!==void 0&&C?.nodeType===11&&(C=e.parentNode),C}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(C,e=this){C=S1(this,C,e),V2(C)?C===l||C==null||C===""?(this._$AH!==l&&this._$AR(),this._$AH=l):C!==this._$AH&&C!==B&&this._(C):C._$litType$!==void 0?this.$(C):C.nodeType!==void 0?this.T(C):f0(C)?this.k(C):this._(C)}O(C){return this._$AA.parentNode.insertBefore(C,this._$AB)}T(C){this._$AH!==C&&(this._$AR(),this._$AH=this.O(C))}_(C){this._$AH!==l&&V2(this._$AH)?this._$AA.nextSibling.data=C:this.T(Z1.createTextNode(C)),this._$AH=C}$(C){let{values:e,_$litType$:t}=C,H=typeof t=="number"?this._$AC(C):(t.el===void 0&&(t.el=r2.createElement(Z0(t.h,t.h[0]),this.options)),t);if(this._$AH?._$AD===H)this._$AH.p(e);else{let r=new k2(H,this),i=r.u(this.options);r.p(e),this.T(i),this._$AH=r}}_$AC(C){let e=x0.get(C.strings);return e===void 0&&x0.set(C.strings,e=new r2(C)),e}k(C){N5(this._$AH)||(this._$AH=[],this._$AR());let e=this._$AH,t,H=0;for(let r of C)H===e.length?e.push(t=new V(this.O(H2()),this.O(H2()),this,this.options)):t=e[H],t._$AI(r),H++;H<e.length&&(this._$AR(t&&t._$AB.nextSibling,H),e.length=H)}_$AR(C=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);C!==this._$AB;){let t=A0(C).nextSibling;A0(C).remove(),C=t}}setConnected(C){this._$AM===void 0&&(this._$Cv=C,this._$AP?.(C))}},_1=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(C,e,t,H,r){this.type=1,this._$AH=l,this._$AN=void 0,this.element=C,this.name=e,this._$AM=H,this.options=r,t.length>2||t[0]!==""||t[1]!==""?(this._$AH=Array(t.length-1).fill(new String),this.strings=t):this._$AH=l}_$AI(C,e=this,t,H){let r=this.strings,i=!1;if(r===void 0)C=S1(this,C,e,0),i=!V2(C)||C!==this._$AH&&C!==B,i&&(this._$AH=C);else{let L=C,o,n;for(C=r[0],o=0;o<r.length-1;o++)n=S1(this,L[t+o],e,o),n===B&&(n=this._$AH[o]),i||=!V2(n)||n!==this._$AH[o],n===l?C=l:C!==l&&(C+=(n??"")+r[o+1]),this._$AH[o]=n}i&&!H&&this.j(C)}j(C){C===l?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,C??"")}},T2=class extends _1{constructor(){super(...arguments),this.type=3}j(C){this.element[this.name]=C===l?void 0:C}},E2=class extends _1{constructor(){super(...arguments),this.type=4}j(C){this.element.toggleAttribute(this.name,!!C&&C!==l)}},R2=class extends _1{constructor(C,e,t,H,r){super(C,e,t,H,r),this.type=5}_$AI(C,e=this){if((C=S1(this,C,e,0)??l)===B)return;let t=this._$AH,H=C===l&&t!==l||C.capture!==t.capture||C.once!==t.once||C.passive!==t.passive,r=C!==l&&(t===l||H);H&&this.element.removeEventListener(this.name,this,t),r&&this.element.addEventListener(this.name,this,C),this._$AH=C}handleEvent(C){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,C):this._$AH.handleEvent(C)}},P2=class{constructor(C,e,t){this.element=C,this.type=6,this._$AN=void 0,this._$AM=e,this.options=t}get _$AU(){return this._$AM._$AU}_$AI(C){S1(this,C)}},_0={M:D5,P:V1,A:$5,C:1,L:S0,R:k2,D:f0,V:S1,I:R1,H:_1,N:E2,U:R2,B:T2,F:P2},M9=I5.litHtmlPolyfillSupport;M9?.(r2,R1),(I5.litHtmlVersions??=[]).push("3.3.3");var y1=(V,C,e)=>{let t=e?.renderBefore??C,H=t._$litPart$;if(H===void 0){let r=e?.renderBefore??null;t._$litPart$=H=new R1(C.insertBefore(H2(),r),r,void 0,e??{})}return H._$AI(V),H};var W5=globalThis,v=class extends H1{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let C=super.createRenderRoot();return this.renderOptions.renderBefore??=C.firstChild,C}update(C){let e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(C),this._$Do=y1(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return B}};v._$litElement$=!0,v.finalized=!0,W5.litElementHydrateSupport?.({LitElement:v});var s9=W5.litElementPolyfillSupport;s9?.({LitElement:v});(W5.litElementVersions??=[]).push("4.2.2");function d9(V){let{baseStyles:C,themeStyles:e,elementStyles:t,lumoInjector:H}=V.constructor,r=V.__lumoStyleSheet;return r?[...H.includeBaseStyles?C??t:[],r,...e??[]]:t}function B2(V){y2(V.shadowRoot,d9(V))}function U5(V,C){V.__lumoStyleSheet=C,B2(V)}function F2(V){V.__lumoStyleSheet=void 0,B2(V)}var I2=V=>class extends V{static get properties(){return{_theme:{type:String,readOnly:!0}}}static get observedAttributes(){return[...super.observedAttributes,"theme"]}attributeChangedCallback(e,t,H){super.attributeChangedCallback(e,t,H),e==="theme"&&this._set_theme(H)}};var D2=[],G5=new Set,j5=new Set;function y0(V){return V&&Object.prototype.hasOwnProperty.call(V,"__themes")}function l9(V){return y0(customElements.get(V))}function p9(V=[]){return[V].flat(1/0).filter(C=>C instanceof x1?!0:(console.warn("An item in styles is not of type CSSResult. Use `unsafeCSS` or `css`."),!1))}function b0(V,C){return(V||"").split(" ").some(e=>new RegExp(`^${e.split("*").join(".*")}$`,"u").test(C))}function w0(V){return V.map(C=>C.cssText).join(`
`)}var $2="vaadin-themable-mixin-style";function A9(V,C){let e=document.createElement("style");e.id=$2,e.textContent=w0(V),C.content.appendChild(e)}function c9(V){if(!V.shadowRoot)return;let C=V.constructor;if(V instanceof v)B2(V);else{let e=V.shadowRoot.getElementById($2),t=C.prototype._template;e.textContent=t.content.getElementById($2).textContent}}function m9(V){G5.forEach(C=>{let e=C.deref();e instanceof V?c9(e):e||G5.delete(C)})}function O0(V){if(V.prototype instanceof v)V.elementStyles=V.finalizeStyles(V.styles);else{let C=V.prototype._template;C.content.getElementById($2).textContent=w0(V.getStylesForThis())}j5.forEach(C=>{let e=customElements.get(C);e!==V&&e.prototype instanceof V&&O0(e)})}function h9(V,C){let e=V.__themes;return!e||!C?!1:e.some(t=>t.styles.some(H=>C.some(r=>r.cssText===H.cssText)))}function q5(V,C,e={}){C=p9(C),D2.push({themeFor:V,styles:C,include:e.include,moduleId:e.moduleId}),V&&j5.forEach(t=>{if(b0(V,t)&&l9(t)){let H=customElements.get(t);h9(H,C)?console.warn(`Registering styles that already exist for ${t}`):(!window.Vaadin||!window.Vaadin.suppressPostFinalizeStylesWarning)&&console.warn(`The custom element definition for "${t}" was finalized before a style module was registered. Ideally, import component specific style modules before importing the corresponding custom element. This warning can be suppressed by setting "window.Vaadin.suppressPostFinalizeStylesWarning = true".`),O0(H),m9(H)}})}function u9(V=""){let C=0;return V.startsWith("lumo-")||V.startsWith("material-")?C=1:V.startsWith("vaadin-")&&(C=2),C}function k0(V){let C=[];return V.include&&[].concat(V.include).forEach(e=>{let t=D2.find(H=>H.moduleId===e);t?C.push(...k0(t),...t.styles):console.warn(`Included moduleId ${e} not found in style registry`)},V.styles),C}function v9(V){let C=`${V}-default-theme`,e=D2.filter(t=>t.moduleId!==C&&b0(t.themeFor,V)).map(t=>({...t,styles:[...k0(t),...t.styles],includePriority:u9(t.moduleId)})).sort((t,H)=>H.includePriority-t.includePriority);return e.length>0?e:D2.filter(t=>t.moduleId===C)}var b=V=>class extends I2(V){constructor(){super(),G5.add(new WeakRef(this))}static finalize(){if(super.finalize(),this.is&&j5.add(this.is),this.elementStyles)return;let e=this.prototype._template;!e||y0(this)||A9(this.getStylesForThis(),e)}static finalizeStyles(e){return this.baseStyles=e?[e].flat(1/0):[],this.themeStyles=this.getStylesForThis(),[...this.baseStyles,...this.themeStyles]}static getStylesForThis(){let e=V.__themes||[],t=Object.getPrototypeOf(this.prototype),H=(t?t.constructor.__themes:[])||[];this.__themes=[...e,...H,...v9(this.is)];let r=this.__themes.flatMap(i=>i.styles);return r.filter((i,L)=>L===r.lastIndexOf(i))}};q5("vaadin-button",h`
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
`,{moduleId:"ha-ops-button-theme"});var W={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},G=V=>(...C)=>({_$litDirective$:V,values:C}),e1=class{constructor(C){}get _$AU(){return this._$AM._$AU}_$AT(C,e,t){this._$Ct=C,this._$AM=e,this._$Ci=t}_$AS(C,e){return this.update(C,e)}update(C,e){return this.render(...e)}};var{I:x9}=_0,T0=V=>V;var N2=V=>V.strings===void 0,E0=()=>document.createComment(""),P1=(V,C,e)=>{let t=V._$AA.parentNode,H=C===void 0?V._$AB:C._$AA;if(e===void 0){let r=t.insertBefore(E0(),H),i=t.insertBefore(E0(),H);e=new x9(r,i,V,V.options)}else{let r=e._$AB.nextSibling,i=e._$AM,L=i!==V;if(L){let o;e._$AQ?.(V),e._$AM=V,e._$AP!==void 0&&(o=V._$AU)!==i._$AU&&e._$AP(o)}if(r!==H||L){let o=e._$AA;for(;o!==r;){let n=T0(o).nextSibling;T0(t).insertBefore(o,H),o=n}}}return e},s1=(V,C,e=V)=>(V._$AI(C,e),V),f9={},z2=(V,C=f9)=>V._$AH=C,R0=V=>V._$AH,W2=V=>{V._$AR(),V._$AA.remove()};var P0=(V,C,e)=>{let t=new Map;for(let H=C;H<=e;H++)t.set(V[H],H);return t},K5=G(class extends e1{constructor(V){if(super(V),V.type!==W.CHILD)throw Error("repeat() can only be used in text expressions")}dt(V,C,e){let t;e===void 0?e=C:C!==void 0&&(t=C);let H=[],r=[],i=0;for(let L of V)H[i]=t?t(L,i):i,r[i]=e(L,i),i++;return{values:r,keys:H}}render(V,C,e){return this.dt(V,C,e).values}update(V,[C,e,t]){let H=R0(V),{values:r,keys:i}=this.dt(C,e,t);if(!Array.isArray(H))return this.ut=i,r;let L=this.ut??=[],o=[],n,s,a=0,d=H.length-1,p=0,c=r.length-1;for(;a<=d&&p<=c;)if(H[a]===null)a++;else if(H[d]===null)d--;else if(L[a]===i[p])o[p]=s1(H[a],r[p]),a++,p++;else if(L[d]===i[c])o[c]=s1(H[d],r[c]),d--,c--;else if(L[a]===i[c])o[c]=s1(H[a],r[c]),P1(V,o[c+1],H[a]),a++,c--;else if(L[d]===i[p])o[p]=s1(H[d],r[p]),P1(V,H[a],H[d]),d--,p++;else if(n===void 0&&(n=P0(i,p,c),s=P0(L,a,d)),n.has(L[a]))if(n.has(L[d])){let A=s.get(i[p]),f=A!==void 0?H[A]:null;if(f===null){let x=P1(V,H[a]);s1(x,r[p]),o[p]=x}else o[p]=s1(f,r[p]),P1(V,H[a],f),H[A]=null;p++}else W2(H[d]),d--;else W2(H[a]),a++;for(;p<=c;){let A=P1(V,o[c+1]);s1(A,r[p]),o[p++]=A}for(;a<=d;){let A=H[a++];A!==null&&W2(A)}return this.ut=i,z2(V,o),B}});var i2=G(class extends e1{constructor(V){if(super(V),V.type!==W.PROPERTY&&V.type!==W.ATTRIBUTE&&V.type!==W.BOOLEAN_ATTRIBUTE)throw Error("The `live` directive is not allowed on child or event bindings");if(!N2(V))throw Error("`live` bindings can only contain a single expression")}render(V){return V}update(V,[C]){if(C===B||C===l)return C;let e=V.element,t=V.name;if(V.type===W.PROPERTY){if(C===e[t])return B}else if(V.type===W.BOOLEAN_ATTRIBUTE){if(!!C===e.hasAttribute(t))return B}else if(V.type===W.ATTRIBUTE&&e.getAttribute(t)===C+"")return B;return z2(V),C}});var Q5="M7.41,8.58L12,13.17L16.59,8.58L18,10L12,16L6,10L7.41,8.58Z";var J5="M8.59,16.58L13.17,12L8.59,7.41L10,6L16,12L10,18L8.59,16.58Z";var X5="M4,2A2,2 0 0,0 2,4V16A2,2 0 0,0 4,18H8V21A1,1 0 0,0 9,22H9.5V22C9.75,22 10,21.9 10.2,21.71L13.9,18H20A2,2 0 0,0 22,16V4C22,2.89 21.1,2 20,2H4M4,4H20V16H13.08L10,19.08V16H4V4M12.19,5.5C11.3,5.5 10.59,5.68 10.05,6.04C9.5,6.4 9.22,7 9.27,7.69C0.21,7.69 6.57,7.69 11.24,7.69C11.24,7.41 11.34,7.2 11.5,7.06C11.7,6.92 11.92,6.85 12.19,6.85C12.5,6.85 12.77,6.93 12.95,7.11C13.13,7.28 13.22,7.5 13.22,7.8C13.22,8.08 13.14,8.33 13,8.54C12.83,8.76 12.62,8.94 12.36,9.08C11.84,9.4 11.5,9.68 11.29,9.92C11.1,10.16 11,10.5 11,11H13C13,10.72 13.05,10.5 13.14,10.32C13.23,10.15 13.4,10 13.66,9.85C14.12,9.64 14.5,9.36 14.79,9C15.08,8.63 15.23,8.24 15.23,7.8C15.23,7.1 14.96,6.54 14.42,6.12C13.88,5.71 13.13,5.5 12.19,5.5M11,12V14H13V12H11Z";var B0="M3 6H21V4H3C1.9 4 1 4.9 1 6V18C1 19.1 1.9 20 3 20H7V18H3V6M13 12H9V13.78C8.39 14.33 8 15.11 8 16C8 16.89 8.39 17.67 9 18.22V20H13V18.22C13.61 17.67 14 16.88 14 16S13.61 14.33 13 13.78V12M11 17.5C10.17 17.5 9.5 16.83 9.5 16S10.17 14.5 11 14.5 12.5 15.17 12.5 16 11.83 17.5 11 17.5M22 8H16C15.5 8 15 8.5 15 9V19C15 19.5 15.5 20 16 20H22C22.5 20 23 19.5 23 19V9C23 8.5 22.5 8 22 8M21 18H17V10H21V18Z";var F0="M10 20H6V4H13V9H18V12.1L20 10.1V8L14 2H6C4.9 2 4 2.9 4 4V20C4 21.1 4.9 22 6 22H10V20M20.2 13C20.3 13 20.5 13.1 20.6 13.2L21.9 14.5C22.1 14.7 22.1 15.1 21.9 15.3L20.9 16.3L18.8 14.2L19.8 13.2C19.9 13.1 20 13 20.2 13M20.2 16.9L14.1 23H12V20.9L18.1 14.8L20.2 16.9Z";var I0="M22 18.3V21.8C22 22.4 21.4 23 20.7 23H15.2C14.6 23 14 22.4 14 21.7V18.2C14 17.6 14.6 17 15.2 17V14.5C15.2 13.1 16.6 12 18 12S20.8 13.1 20.8 14.5V15H19.5V14.5C19.5 13.7 18.8 13.2 18 13.2S16.5 13.7 16.5 14.5V17H20.8C21.4 17 22 17.6 22 18.3M6 2C4.9 2 4 2.9 4 4V20C4 21.1 4.9 22 6 22H12V20H6V4H13V9H18V10C18.7 10 19.4 10.2 20 10.4V8L14 2H6Z",D0="M18 13C16.6 13 15.2 14.1 15.2 15.5V17C14.6 17 14 17.6 14 18.2V21.7C14 22.4 14.6 23 15.2 23H20.7C21.4 23 22 22.4 22 21.8V18.3C22 17.6 21.4 17 20.8 17V15.5C20.8 14.1 19.4 13 18 13M18 14.2C18.8 14.2 19.5 14.7 19.5 15.5V17H16.5V15.5C16.5 14.7 17.2 14.2 18 14.2M6 2C4.9 2 4 2.9 4 4V20C4 21.1 4.9 22 6 22H12V20H6V4H13V9H18V11C18.7 11 19.4 11.2 20 11.4V8L14 2H6Z";var Y5="M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M18,20H6V4H13V9H18V20Z";var $0="M12 11L10.74 13.75L8 15L10.74 16.26L12 19L13.25 16.26L16 15L13.25 13.75L12 11M6 2H14L20 8V20C20 21.1 19.1 22 18 22H6C4.9 22 4 21.1 4 20V4C4 2.9 4.9 2 6 2M6 4V20H18V9H13V4H6Z";var e3="M10,4H4C2.89,4 2,4.89 2,6V18A2,2 0 0,0 4,20H20A2,2 0 0,0 22,18V8C22,6.89 21.1,6 20,6H12L10,4Z";var N0="M12,1L9,9L1,12L9,15L12,23L15,15L23,12L15,9L12,1Z";var C3="M19 6V5C19 3.9 18.1 3 17 3H15C13.9 3 13 3.9 13 5V6H11V5C11 3.9 10.1 3 9 3H7C5.9 3 5 3.9 5 5V6H3V20H14V18H5V8H19V13H21V6M17.88 15.46L20 17.59L22.12 15.47L23.54 16.88L21.41 19L23.54 21.12L22.12 22.54L20 20.41L17.88 22.54L16.46 21.12L18.59 19L16.47 16.88";var z0=0,W0=0,B1=[],t3=!1;function g9(){t3=!1;let V=B1.length;for(let C=0;C<V;C++){let e=B1[C];if(e)try{e()}catch(t){setTimeout(()=>{throw t})}}B1.splice(0,V),W0+=V}var F={after(V){return{run(C){return window.setTimeout(C,V)},cancel(C){window.clearTimeout(C)}}},run(V,C){return window.setTimeout(V,C)},cancel(V){window.clearTimeout(V)}};var K={run(V){return window.requestAnimationFrame(V)},cancel(V){window.cancelAnimationFrame(V)}};var U2={run(V){return window.requestIdleCallback?window.requestIdleCallback(V):window.setTimeout(V,16)},cancel(V){window.cancelIdleCallback?window.cancelIdleCallback(V):window.clearTimeout(V)}};var E={run(V){t3||(t3=!0,queueMicrotask(()=>g9())),B1.push(V);let C=z0;return z0+=1,C},cancel(V){let C=V-W0;if(C>=0){if(!B1[C])throw new Error(`invalid async handle: ${V}`);B1[C]=null}}};var L2=new Set,g=class V{static debounce(C,e,t){return C instanceof V?C._cancelAsync():C=new V,C.setConfig(e,t),C}constructor(){this._asyncModule=null,this._callback=null,this._timer=null}setConfig(C,e){this._asyncModule=C,this._callback=e,this._timer=this._asyncModule.run(()=>{this._timer=null,L2.delete(this),this._callback()})}cancel(){this.isActive()&&(this._cancelAsync(),L2.delete(this))}_cancelAsync(){this.isActive()&&(this._asyncModule.cancel(this._timer),this._timer=null)}flush(){this.isActive()&&(this.cancel(),this._callback())}isActive(){return this._timer!=null}};function G2(V){L2.add(V)}function Z9(){let V=!!L2.size;return L2.forEach(C=>{try{C.flush()}catch(e){setTimeout(()=>{throw e})}}),V}var b1=()=>{let V;do V=Z9();while(V)};var o2=(V,C)=>{let e=V._$AN;if(e===void 0)return!1;for(let t of e)t._$AO?.(C,!1),o2(t,C);return!0},j2=V=>{let C,e;do{if((C=V._$AM)===void 0)break;e=C._$AN,e.delete(V),V=C}while(e?.size===0)},U0=V=>{for(let C;C=V._$AM;V=C){let e=C._$AN;if(e===void 0)C._$AN=e=new Set;else if(e.has(V))break;e.add(V),y9(C)}};function S9(V){this._$AN!==void 0?(j2(this),this._$AM=V,U0(this)):this._$AM=V}function _9(V,C=!1,e=0){let t=this._$AH,H=this._$AN;if(H!==void 0&&H.size!==0)if(C)if(Array.isArray(t))for(let r=e;r<t.length;r++)o2(t[r],!1),j2(t[r]);else t!=null&&(o2(t,!1),j2(t));else o2(this,V)}var y9=V=>{V.type==W.CHILD&&(V._$AP??=_9,V._$AQ??=S9)},q2=class extends e1{constructor(){super(...arguments),this._$AN=void 0}_$AT(C,e,t){super._$AT(C,e,t),U0(this),this.isConnected=C._$AU}_$AO(C,e=!0){C!==this.isConnected&&(this.isConnected=C,C?this.reconnected?.():this.disconnected?.()),e&&(o2(this,C),j2(this))}setValue(C){if(N2(this._$Ct))this._$Ct._$AI(C,this);else{let e=[...this._$Ct._$AH];e[this._$Ci]=C,this._$Ct._$AI(e,this,0)}}disconnected(){}reconnected(){}};var G0=Symbol("valueNotInitialized"),F1=class extends q2{constructor(C){if(super(C),C.type!==W.ELEMENT)throw new Error(`\`${this.constructor.name}\` must be bound to an element.`);this.previousValue=G0}render(C,e){return l}update(C,[e,t]){return this.hasChanged(t)?(this.host=C.options&&C.options.host,this.element=C.element,this.renderer=e,this.previousValue===G0?this.addRenderer():this.runRenderer(),this.previousValue=Array.isArray(t)?[...t]:t,l):l}reconnected(){this.addRenderer()}disconnected(){this.removeRenderer()}addRenderer(){throw new Error("The `addRenderer` method must be implemented.")}runRenderer(){throw new Error("The `runRenderer` method must be implemented.")}removeRenderer(){throw new Error("The `removeRenderer` method must be implemented.")}renderRenderer(C,...e){let t=this.renderer.call(this.host,...e);y1(t,C,{host:this.host})}hasChanged(C){return Array.isArray(C)?!Array.isArray(this.previousValue)||this.previousValue.length!==C.length?!0:C.some((e,t)=>e!==this.previousValue[t]):this.previousValue!==C}};var a2=Symbol("contentUpdateDebouncer"),H3=class extends F1{addRenderer(){this.element.rowDetailsRenderer=(C,e,t)=>{this.renderRenderer(C,t.item,t,e)}}runRenderer(){this.element[a2]=g.debounce(this.element[a2],E,()=>{this.element.requestContentUpdate()})}removeRenderer(){this.element.rowDetailsRenderer=null}},Le=G(H3);var n2=class extends F1{get rendererProperty(){throw new Error("The `rendererProperty` getter must be implemented.")}addRenderer(){this.element[this.rendererProperty]=(C,e)=>{this.renderRenderer(C,e)}}runRenderer(){let C=this.element._grid;C[a2]=g.debounce(C[a2],E,()=>{C.requestContentUpdate()})}removeRenderer(){this.element[this.rendererProperty]=null}},V3=class extends n2{get rendererProperty(){return"renderer"}addRenderer(){this.element[this.rendererProperty]=(C,e,t)=>{this.renderRenderer(C,t.item,t,e)}}},r3=class extends n2{get rendererProperty(){return"headerRenderer"}},i3=class extends n2{get rendererProperty(){return"footerRenderer"}},M2=G(V3),le=G(r3),pe=G(i3);var K2=G(class extends e1{constructor(V){if(super(V),V.type!==W.ATTRIBUTE||V.name!=="class"||V.strings?.length>2)throw Error("`classMap()` can only be used in the `class` attribute and must be the only part in the attribute.")}render(V){return" "+Object.keys(V).filter(C=>V[C]).join(" ")+" "}update(V,[C]){if(this.st===void 0){this.st=new Set,V.strings!==void 0&&(this.nt=new Set(V.strings.join(" ").split(/\s/).filter(t=>t!=="")));for(let t in C)C[t]&&!this.nt?.has(t)&&this.st.add(t);return this.render(C)}let e=V.element.classList;for(let t of this.st)t in C||(e.remove(t),this.st.delete(t));for(let t in C){let H=!!C[t];H===this.st.has(t)||this.nt?.has(t)||(H?(e.add(t),this.st.add(t)):(e.remove(t),this.st.delete(t)))}return B}});var Q2=h`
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
`;window.Vaadin||={};window.Vaadin.featureFlags||={};function b9(V){return V.replace(/-[a-z]/gu,C=>C[1].toUpperCase())}var r1={};function S(V,C="25.2.9"){if(Object.defineProperty(V,"version",{get(){return C}}),V.experimental){let t=typeof V.experimental=="string"?V.experimental:`${b9(V.is.split("-").slice(1).join("-"))}Component`;if(!window.Vaadin.featureFlags[t]&&!r1[t]){r1[t]=new Set,r1[t].add(V),Object.defineProperty(window.Vaadin.featureFlags,t,{get(){return r1[t].size===0},set(H){H&&r1[t].size>0&&(r1[t].forEach(r=>{customElements.define(r.is,r)}),r1[t].clear())}});return}else if(r1[t]){r1[t].add(V);return}}let e=customElements.get(V.is);if(!e)customElements.define(V.is,V);else{let t=e.version;t&&V.version&&t===V.version?console.warn(`The component ${V.is} has been loaded twice`):console.error(`Tried to define ${V.is} version ${V.version} when version ${e.version} is already in use. Something will probably break.`)}}function j0(V){let C=[];for(;V;){if(V.nodeType===Node.DOCUMENT_NODE){C.push(V);break}if(V.nodeType===Node.DOCUMENT_FRAGMENT_NODE){C.push(V),V=V.host;continue}if(V.assignedSlot){V=V.assignedSlot;continue}V=V.parentNode}return C}function L3(V,C){return C?C.closest?.(V)||L3(V,C.getRootNode().host):null}function J2(V){return V?new Set(V.split(" ")):new Set}function s2(V){return V?[...V].join(" "):""}function o3(V,C,e){let t=J2(V.getAttribute(C));t.add(e),V.setAttribute(C,s2(t))}function q0(V,C,e){let t=J2(V.getAttribute(C));if(t.delete(e),t.size===0){V.removeAttribute(C);return}V.setAttribute(C,s2(t))}function X2(V){return V.nodeType===Node.TEXT_NODE&&V.textContent.trim()===""}var w9=/\/\*[\*!]\s+vaadin-dev-mode:start([\s\S]*)vaadin-dev-mode:end\s+\*\*\//i,Y2=window.Vaadin&&window.Vaadin.Flow&&window.Vaadin.Flow.clients;function O9(){function V(){return!0}return K0(V)}function k9(){try{return T9()?!0:E9()?Y2?!R9():!O9():!1}catch{return!1}}function T9(){return localStorage.getItem("vaadin.developmentmode.force")}function E9(){return["localhost","127.0.0.1"].indexOf(window.location.hostname)>=0}function R9(){return!!(Y2&&Object.keys(Y2).map(C=>Y2[C]).filter(C=>C.productionMode).length>0)}function K0(V,C){if(typeof V!="function")return;let e=w9.exec(V.toString());if(e)try{V=new Function(e[1])}catch(t){console.log("vaadin-development-mode-detector: uncommentAndRun() failed",t)}return V(C)}window.Vaadin=window.Vaadin||{};var a3=function(V,C){if(window.Vaadin.developmentMode)return K0(V,C)};window.Vaadin.developmentMode===void 0&&(window.Vaadin.developmentMode=k9());function P9(){}var Q0=function(){if(typeof a3=="function")return a3(P9)};var i1=[];function n3(V,C,e=V.getAttribute("dir")){C?V.setAttribute("dir",C):e!=null&&V.removeAttribute("dir")}function M3(){return document.documentElement.getAttribute("dir")}function B9(){let V=M3();i1.forEach(C=>{n3(C,V)})}var F9=new MutationObserver(B9);F9.observe(document.documentElement,{attributes:!0,attributeFilter:["dir"]});var I=V=>class extends V{static get properties(){return{dir:{type:String,value:"",reflectToAttribute:!0,converter:{fromAttribute:e=>e||"",toAttribute:e=>e===""?null:e}}}}get __isRTL(){return this.getAttribute("dir")==="rtl"}connectedCallback(){super.connectedCallback(),(!this.hasAttribute("dir")||this.__restoreSubscription)&&(this.__subscribe(),n3(this,M3(),null))}attributeChangedCallback(e,t,H){if(super.attributeChangedCallback(e,t,H),e!=="dir")return;let r=M3(),i=H===r&&i1.indexOf(this)===-1,L=!H&&t&&i1.indexOf(this)===-1;i||L?(this.__subscribe(),n3(this,r,H)):H!==r&&t===r&&this.__unsubscribe()}disconnectedCallback(){super.disconnectedCallback(),this.__restoreSubscription=i1.includes(this),this.__unsubscribe()}_valueToNodeAttribute(e,t,H){H==="dir"&&t===""&&!e.hasAttribute("dir")||super._valueToNodeAttribute(e,t,H)}_attributeToProperty(e,t,H){e==="dir"&&!t?this.dir="":super._attributeToProperty(e,t,H)}__subscribe(){i1.includes(this)||i1.push(this)}__unsubscribe(){i1.includes(this)&&i1.splice(i1.indexOf(this),1)}};window.Vaadin||(window.Vaadin={});window.Vaadin.registrations||(window.Vaadin.registrations=[]);window.Vaadin.developmentModeCallback||(window.Vaadin.developmentModeCallback={});window.Vaadin.developmentModeCallback["vaadin-usage-statistics"]=function(){Q0()};var s3,J0=new Set,R=V=>class extends I(V){static _ensureRegistrations(){let{is:e}=this;if(e&&!J0.has(e)){window.Vaadin.registrations.push(this),J0.add(e);let t=window.Vaadin.developmentModeCallback;t&&(s3=g.debounce(s3,U2,()=>{t["vaadin-usage-statistics"]()}),G2(s3))}}constructor(){super(),document.doctype===null&&console.warn('Vaadin components require the "standards mode" declaration. Please add <!DOCTYPE html> to the HTML document.'),this.constructor._ensureRegistrations()}};var X0=new WeakMap;function I9(V,C){let e=C;for(;e;){if(X0.get(e)===V)return!0;e=Object.getPrototypeOf(e)}return!1}function T(V){return C=>{if(I9(V,C))return C;let e=V(C);return X0.set(e,V),e}}function w1(V,C){return V.split(".").reduce((e,t)=>e?e[t]:void 0,C)}function Y0(V,C,e){let t=V.split("."),H=t.pop(),r=t.reduce((i,L)=>i[L],e);r[H]=C}var d3={},D9=/([A-Z])/gu;function e7(V){return d3[V]||(d3[V]=V.replace(D9,"-$1").toLowerCase()),d3[V]}function C7(V){return V[0].toUpperCase()+V.substring(1)}function l3(V){let[C,e]=V.split("("),t=e.replace(")","").split(",").map(H=>H.trim());return{method:C,observerProps:t}}function p3(V,C){return Object.prototype.hasOwnProperty.call(V,C)||(V[C]=new Map(V[C])),V[C]}var $9=V=>{class C extends V{static enabledWarnings=[];static createProperty(t,H){[String,Boolean,Number,Array].includes(H)&&(H={type:H}),H?.reflectToAttribute&&(H.reflect=!0),super.createProperty(t,H)}static getOrCreateMap(t){return p3(this,t)}static finalize(){if(window.litIssuedWarnings&&(window.litIssuedWarnings.add("no-override-create-property"),window.litIssuedWarnings.add("no-override-get-property-descriptor")),super.finalize(),Array.isArray(this.observers)){let t=this.getOrCreateMap("__complexObservers");this.observers.forEach(H=>{let{method:r,observerProps:i}=l3(H);t.set(r,i)})}}static addCheckedInitializer(t){super.addInitializer(H=>{H instanceof this&&t(H)})}static getPropertyDescriptor(t,H,r){let i=super.getPropertyDescriptor(t,H,r),L=i;if(this.getOrCreateMap("__propKeys").set(t,H),r.sync&&(L={get:i.get,set(o){let n=this[t];w2(o,n)&&(this[H]=o,this.requestUpdate(t,n,r),this.hasUpdated&&this.performUpdate())},configurable:!0,enumerable:!0}),r.readOnly){let o=L.set;this.addCheckedInitializer(n=>{n[`_set${C7(t)}`]=function(s){o.call(n,s)}}),L={get:L.get,set(){},configurable:!0,enumerable:!0}}if("value"in r&&this.addCheckedInitializer(o=>{let n=typeof r.value=="function"?r.value.call(o):r.value;r.readOnly?o[`_set${C7(t)}`](n):o[t]=n}),r.observer){let o=r.observer;this.getOrCreateMap("__observers").set(t,o),this.addCheckedInitializer(n=>{n[o]||console.warn(`observer method ${o} not defined`)})}if(r.notify){if(!this.__notifyProps)this.__notifyProps=new Set;else if(!this.hasOwnProperty("__notifyProps")){let o=this.__notifyProps;this.__notifyProps=new Set(o)}this.__notifyProps.add(t)}if(r.computed){let o=`__assignComputed${t}`,n=l3(r.computed);this.prototype[o]=function(...s){this[t]=this[n.method](...s)},this.getOrCreateMap("__computedObservers").set(o,n.observerProps)}return r.attribute||(r.attribute=e7(t)),L}static get polylitConfig(){return{asyncFirstRender:!1}}connectedCallback(){super.connectedCallback();let{polylitConfig:t}=this.constructor;!this.hasUpdated&&!t.asyncFirstRender&&this.performUpdate()}firstUpdated(){super.firstUpdated(),this.$||(this.$={}),this.renderRoot.querySelectorAll("[id]").forEach(t=>{this.$[t.id]=t})}ready(){}willUpdate(t){this.constructor.__computedObservers&&this.__runComplexObservers(t,this.constructor.__computedObservers)}updated(t){let H=this.__isReadyInvoked;this.__isReadyInvoked=!0,this.constructor.__observers&&this.__runObservers(t,this.constructor.__observers),this.constructor.__complexObservers&&this.__runComplexObservers(t,this.constructor.__complexObservers),this.__dynamicPropertyObservers&&this.__runDynamicObservers(t,this.__dynamicPropertyObservers),this.__dynamicMethodObservers&&this.__runComplexObservers(t,this.__dynamicMethodObservers),this.constructor.__notifyProps&&this.__runNotifyProps(t,this.constructor.__notifyProps),H||this.ready()}setProperties(t){Object.entries(t).forEach(([H,r])=>{let i=this.constructor.__propKeys.get(H),L=this[i];this[i]=r,this.requestUpdate(H,L)}),this.hasUpdated&&this.performUpdate()}_createMethodObserver(t){let H=p3(this,"__dynamicMethodObservers"),{method:r,observerProps:i}=l3(t);H.set(r,i)}_createPropertyObserver(t,H){p3(this,"__dynamicPropertyObservers").set(H,t)}__runComplexObservers(t,H){H.forEach((r,i)=>{r.some(L=>t.has(L))&&(this[i]?this[i](...r.map(L=>this[L])):console.warn(`observer method ${i} not defined`))})}__runDynamicObservers(t,H){H.forEach((r,i)=>{t.has(r)&&this[i]&&this[i](this[r],t.get(r))})}__runObservers(t,H){t.forEach((r,i)=>{let L=H.get(i);L!==void 0&&this[L]&&this[L](this[i],r)})}__runNotifyProps(t,H){t.forEach((r,i)=>{H.has(i)&&this.dispatchEvent(new CustomEvent(`${e7(i)}-changed`,{detail:{value:this[i]}}))})}_get(t,H){return w1(t,H)}_set(t,H,r){Y0(t,H,r)}}return C},_=T($9);var Q=class{constructor(C,e,t={}){this.target=C,this.callback=e,this.forceInitial=t.forceInitial,this._storedNodes=[],this._isSlot=C instanceof HTMLSlotElement,this._connected=!1,this._scheduled=!1,this._boundSchedule=()=>{this._schedule()},this.connect(),t.syncInitial?this.flush():this._schedule()}connect(){this.target.addEventListener("slotchange",this._boundSchedule),this._connected=!0}disconnect(){this.target.removeEventListener("slotchange",this._boundSchedule),this._connected=!1}_schedule(){this._scheduled||(this._scheduled=!0,queueMicrotask(()=>{this._scheduled&&this.flush()}))}flush(){this._connected&&(this._scheduled=!1,this._processNodes())}_collectNodes(){let C=this._isSlot?[this.target]:[...this.target.querySelectorAll("slot")];return[...new Set(C.flatMap(e=>e.assignedNodes({flatten:!0})))]}_groupNodesBySlot(C){let e=new Map;return C.forEach(t=>{let H=t.assignedSlot;e.set(H,e.get(H)??[]),e.get(H).push(t)}),e}_collectMovedNodes(C){let e=this._groupNodesBySlot(C),t=this._groupNodesBySlot(this._storedNodes),H=[];return e.forEach((r,i)=>{let L=t.get(i)||[];new Set(L).difference(new Set(r)).size>0||L.forEach((o,n)=>{r.indexOf(o)!==n&&H.push(o)})}),H}_processNodes(){let C=this._collectNodes(),e=C.filter(r=>!this._storedNodes.includes(r)),t=this._storedNodes.filter(r=>!C.includes(r)),H=this._collectMovedNodes(C);(e.length||t.length||H.length||this.forceInitial)&&this.callback({addedNodes:e,currentNodes:C,movedNodes:H,removedNodes:t}),this.forceInitial&&(this.forceInitial=!1),this._storedNodes=C}};function e5(V){try{CSS.registerProperty(V)}catch(C){if(C instanceof DOMException&&C.name==="InvalidModificationError")console.warn(`The CSS property ${V.name} has already been registered.`);else throw C}}var t7=(V,...C)=>{let e=document.createElement("style");e.id=V,e.textContent=C.map(t=>t.toString()).join(`
`),document.head.insertAdjacentElement("afterbegin",e)};var C5=class V extends EventTarget{#C;#H=new Set;#e;#t=!1;constructor(C){super(),this.#C=C,this.#e=new CSSStyleSheet}#r(C){let{propertyName:e}=C;this.#H.has(e)&&this.dispatchEvent(new CustomEvent("property-changed",{detail:{propertyName:e}}))}observe(C){this.connect(),!this.#H.has(C)&&(this.#H.add(C),this.#e.replaceSync(`
      :root::before, :host::before {
        content: '' !important;
        position: absolute !important;
        top: -9999px !important;
        left: -9999px !important;
        visibility: hidden !important;
        transition: 1ms allow-discrete step-end !important;
        transition-property: ${[...this.#H].join(", ")} !important;
      }
    `))}connect(){this.#t||(this.#C.adoptedStyleSheets.unshift(this.#e),this.#V.addEventListener("transitionstart",C=>this.#r(C)),this.#V.addEventListener("transitionend",C=>this.#r(C)),this.#t=!0)}disconnect(){this.#H.clear(),this.#C.adoptedStyleSheets=this.#C.adoptedStyleSheets.filter(C=>C!==this.#e),this.#V.removeEventListener("transitionstart",this.#r),this.#V.removeEventListener("transitionend",this.#r),this.#t=!1}get#V(){return this.#C.documentElement??this.#C.host}static for(C){return C.__cssPropertyObserver||=new V(C),C.__cssPropertyObserver}};var H7=new Set;function A3(V){H7.has(V)||(H7.add(V),console.warn(V))}var V7=new WeakMap;function r7(V){try{return V.media.mediaText}catch{return A3('[LumoInjector] Browser denied to access property "mediaText" for some CSS rules, so they were skipped.'),""}}function N9(V){try{return V.cssRules}catch{return A3('[LumoInjector] Browser denied to access property "cssRules" for some CSS stylesheets, so they were skipped.'),[]}}function i7(V,C={tags:new Map,modules:new Map}){for(let e of N9(V)){if(e instanceof CSSImportRule){let t=r7(e);t.startsWith("lumo_")?C.modules.set(t,[...e.styleSheet.cssRules]):i7(e.styleSheet,C);continue}if(e instanceof CSSMediaRule){let t=r7(e);t.startsWith("lumo_")&&C.modules.set(t,[...e.cssRules]);continue}if(e instanceof CSSStyleRule&&e.cssText.includes("-inject")){for(let t of e.style){let H=t.match(/^--_lumo-(.*)-inject-modules$/u)?.[1];if(!H)continue;let r=e.style.getPropertyValue(t);C.tags.set(H,r.split(",").map(i=>i.trim().replace(/'|"/gu,"")))}continue}}return C}function L7(V){let C=new Map,e=new Map;for(let t of V){let H=V7.get(t);H||(H=i7(t),V7.set(t,H)),C=new Map([...C,...H.tags]),e=new Map([...e,...H.modules])}return{tags:C,modules:e}}function c3(V){return`--_lumo-${V.is}-inject`}var t5=class{#C;#H;#e=new Map;#t=new Map;constructor(C=document){this.#C=C,this.handlePropertyChange=this.handlePropertyChange.bind(this),this.#H=C5.for(C),this.#H.addEventListener("property-changed",this.handlePropertyChange)}disconnect(){this.#H.removeEventListener("property-changed",this.handlePropertyChange),this.#e.clear(),this.#t.values().forEach(C=>C.forEach(F2))}forceUpdate(){for(let C of this.#e.keys())this.#V(C)}componentConnected(C){let{lumoInjector:e}=C.constructor,{is:t}=e;this.#t.set(t,this.#t.get(t)??new Set),this.#t.get(t).add(C);let H=this.#e.get(t);if(H){H.cssRules.length>0&&U5(C,H);return}this.#r(t);let r=c3(e);this.#H.observe(r)}componentDisconnected(C){let{is:e}=C.constructor.lumoInjector;this.#t.get(e)?.delete(C),F2(C)}handlePropertyChange(C){let{propertyName:e}=C.detail,t=e.match(/^--_lumo-(.*)-inject$/u)?.[1];t&&this.#V(t)}#r(C){this.#e.set(C,new CSSStyleSheet),this.#V(C)}#V(C){let{tags:e,modules:t}=L7(this.#i),H=(e.get(C)??[]).flatMap(i=>t.get(i)??[]).map(i=>i.cssText).join(`
`),r=this.#e.get(C);r.replaceSync(H),this.#t.get(C)?.forEach(i=>{H?U5(i,r):F2(i)})}get#i(){let C=new Set;for(let e of[this.#C,document])C=C.union(new Set(e.styleSheets)),C=C.union(new Set(e.adoptedStyleSheets));return[...C]}};var o7=new Set;function a7(V){let C=V.getRootNode();return C.host&&C.host.constructor.version?a7(C.host):C}var w=V=>class extends V{static finalize(){super.finalize();let e=c3(this.lumoInjector);this.is&&!o7.has(e)&&(o7.add(e),e5({name:e,syntax:"<number>",inherits:!0,initialValue:"0"}))}static get lumoInjector(){return{is:this.is,includeBaseStyles:!1}}connectedCallback(){super.connectedCallback();let e=a7(this);e.__lumoInjectorDisabled||this.isConnected&&(e.__lumoInjector||=new t5(e),this.__lumoInjector=e.__lumoInjector,this.__lumoInjector.componentConnected(this))}disconnectedCallback(){super.disconnectedCallback(),this.__lumoInjector&&(this.__lumoInjector.componentDisconnected(this),this.__lumoInjector=void 0)}};["--vaadin-text-color","--vaadin-text-color-disabled","--vaadin-text-color-secondary","--vaadin-border-color","--vaadin-border-color-secondary","--vaadin-background-color"].forEach(V=>{e5({name:V,syntax:"<color>",inherits:!0,initialValue:"transparent"})});t7("vaadin-base",h`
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
  `);var n7=h`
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
`;var m3=class extends R(b(_(w(v)))){static get is(){return"vaadin-badge"}static get styles(){return[n7,Q2]}static get lumoInjector(){return{...super.lumoInjector,includeBaseStyles:!0}}static get properties(){return{number:{type:Number}}}render(){let C=(this._theme||"").split(" "),e=C.includes("icon-only"),t=C.includes("number-only"),H=C.includes("dot");return M`
      <div part="icon" class="${K2({"sr-only":t||H})}">
        <slot name="icon"></slot>
      </div>
      <div part="number" class="${K2({"sr-only":e||H})}">${this.number}</div>
      <div part="content" class="${K2({"sr-only":t||e||H})}">
        <slot></slot>
      </div>
    `}willUpdate(C){super.willUpdate(C),C.has("number")&&this.toggleAttribute("has-number",this.number!=null)}firstUpdated(){super.firstUpdated();let C=this.shadowRoot.querySelector("slot:not([name])");this.__slotObserver=new Q(C,({currentNodes:t})=>{this.toggleAttribute("has-content",t.filter(H=>!X2(H)).length>0)},{syncInitial:!0});let e=this.shadowRoot.querySelector('slot[name="icon"]');this.__iconSlotObserver=new Q(e,({currentNodes:t})=>{this.toggleAttribute("has-icon",t.length>0)},{syncInitial:!0})}};S(m3);var z9=0;function H5(){return z9++}var P=class extends EventTarget{static generateId(C,e="default"){return`${e}-${C.localName}-${H5()}`}constructor(C,e,t,H={}){super();let{initializer:r,multiple:i,observe:L,useUniqueId:o,uniqueIdPrefix:n}=H;this.host=C,this.slotName=e,this.tagName=t,this.observe=typeof L=="boolean"?L:!0,this.multiple=typeof i=="boolean"?i:!1,this.slotInitializer=r,i&&(this.nodes=[]),o&&(this.defaultId=this.constructor.generateId(C,n||e))}hostConnected(){this.initialized||(this.multiple?this.initMultiple():this.initSingle(),this.observe&&this.observeSlot(),this.initialized=!0)}initSingle(){let C=this.getSlotChild();C?(this.node=C,this.initAddedNode(C)):(C=this.attachDefaultNode(),this.initNode(C))}initMultiple(){let C=this.getSlotChildren();if(C.length===0){let e=this.attachDefaultNode();e&&(this.nodes=[e],this.initNode(e))}else this.nodes=C,C.forEach(e=>{this.initAddedNode(e)})}attachDefaultNode(){let{host:C,slotName:e,tagName:t}=this,H=this.defaultNode;return!H&&t&&(H=document.createElement(t),H instanceof Element&&(e!==""&&H.setAttribute("slot",e),this.defaultNode=H)),H&&(this.node=H,C.appendChild(H)),H}getSlotChildren(){let{slotName:C}=this;return Array.from(this.host.childNodes).filter(e=>e.nodeType===Node.ELEMENT_NODE&&e.hasAttribute("data-slot-ignore")?!1:e.nodeType===Node.ELEMENT_NODE&&e.slot===C||e.nodeType===Node.TEXT_NODE&&e.textContent.trim()&&C==="")}getSlotChild(){return this.getSlotChildren()[0]}initNode(C){let{slotInitializer:e}=this;e&&e(C,this.host)}initCustomNode(C){}teardownNode(C){}initAddedNode(C){C!==this.defaultNode&&(this.initCustomNode(C),this.initNode(C))}observeSlot(){let{slotName:C}=this,e=C===""?"slot:not([name])":`slot[name=${C}]`,t=this.host.shadowRoot.querySelector(e);this.__slotObserver=new Q(t,({addedNodes:H,removedNodes:r})=>{let i=this.multiple?this.nodes:[this.node],L=H.filter(o=>!X2(o)&&!i.includes(o)&&!(o.nodeType===Node.ELEMENT_NODE&&o.hasAttribute("data-slot-ignore")));r.length&&(this.nodes=i.filter(o=>!r.includes(o)),r.forEach(o=>{this.teardownNode(o)})),L?.length>0&&(this.multiple?(this.defaultNode&&this.defaultNode.remove(),this.nodes=[...i,...L].filter(o=>o!==this.defaultNode),L.forEach(o=>{this.initAddedNode(o)})):(this.node&&this.node.remove(),this.node=L[0],this.initAddedNode(this.node)))})}};var D=class extends P{constructor(C){super(C,"tooltip"),this.setTarget(C),this.__onContentChange=this.__onContentChange.bind(this)}initCustomNode(C){C.target=this.target,this.ariaTarget!==void 0&&(C.ariaTarget=this.ariaTarget),this.context!==void 0&&(C.context=this.context),this.manual!==void 0&&(C.manual=this.manual),this.position!==void 0&&(C._position=this.position),this.shouldShow!==void 0&&(C.shouldShow=this.shouldShow),this.manual||this.host.setAttribute("has-tooltip",""),this.__notifyChange(C),C.addEventListener("content-changed",this.__onContentChange)}teardownNode(C){this.manual||this.host.removeAttribute("has-tooltip"),C.removeEventListener("content-changed",this.__onContentChange),this.__notifyChange(null)}setAriaTarget(C){this.ariaTarget=C;let e=this.node;e&&(e.ariaTarget=C)}setContext(C){this.context=C;let e=this.node;e&&(e.context=C)}setManual(C){this.manual=C;let e=this.node;e&&(e.manual=C)}setPosition(C){this.position=C;let e=this.node;e&&(e._position=C)}setShouldShow(C){this.shouldShow=C;let e=this.node;e&&(e.shouldShow=C)}setTarget(C){this.target=C;let e=this.node;e&&(e.target=C)}open(C){let e=this.node;e?.isConnected&&e._stateController.open(C)}close(C){let e=this.node;e&&e._stateController.close(C)}__onContentChange(C){this.__notifyChange(C.target)}__notifyChange(C){this.dispatchEvent(new CustomEvent("tooltip-changed",{detail:{node:C}}))}};var M7=h`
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
`;var W9=!1,U9=V=>V,f3=typeof document.head.style.touchAction=="string",v3="__polymerGestures",h3="__polymerGesturesHandled",x3="__polymerGesturesTouchAction",s7=25,d7=5,G9=2,j9=["mousedown","mousemove","mouseup","click"],q9=[0,1,4,2],K9=(function(){try{return new MouseEvent("test",{buttons:1}).buttons===1}catch{return!1}})();function g3(V){return j9.indexOf(V)>-1}var A7=!1;(function(){try{let V=Object.defineProperty({},"passive",{get(){A7=!0}});window.addEventListener("test",null,V),window.removeEventListener("test",null,V)}catch{}})();function Q9(V){if(!(g3(V)||V==="touchend")&&f3&&A7&&W9)return{passive:!0}}var J9=navigator.userAgent.match(/iP(?:[oa]d|hone)|Android/u),X9={button:!0,command:!0,fieldset:!0,input:!0,keygen:!0,optgroup:!0,option:!0,select:!0,textarea:!0};function k1(V){let C=V.type;if(!g3(C))return!1;if(C==="mousemove"){let t=V.buttons??1;return V instanceof window.MouseEvent&&!K9&&(t=q9[V.which]||0),!!(t&1)}return(V.button??0)===0}function Y9(V){if(V.type==="click"){if(V.detail===0)return!0;let C=d1(V);if(!C.nodeType||C.nodeType!==Node.ELEMENT_NODE)return!0;let e=C.getBoundingClientRect(),t=V.pageX,H=V.pageY;return!(t>=e.left&&t<=e.right&&H>=e.top&&H<=e.bottom)}return!1}var L1={mouse:{target:null,mouseIgnoreJob:null},touch:{x:0,y:0,id:-1,scrollDecided:!1}};function e6(V){let C="auto",e=m7(V);for(let t=0,H;t<e.length;t++)if(H=e[t],H[x3]){C=H[x3];break}return C}function c7(V,C,e){V.movefn=C,V.upfn=e,document.addEventListener("mousemove",C),document.addEventListener("mouseup",e)}function I1(V){document.removeEventListener("mousemove",V.movefn),document.removeEventListener("mouseup",V.upfn),V.movefn=null,V.upfn=null}var m7=window.ShadyDOM&&window.ShadyDOM.noPatch?window.ShadyDOM.composedPath:V=>V.composedPath&&V.composedPath()||[],Z3={},O1=[];function C6(V,C){let e=document.elementFromPoint(V,C),t=e;for(;t?.shadowRoot&&!window.ShadyDOM;){let H=t;if(t=t.shadowRoot.elementFromPoint(V,C),H===t)break;t&&(e=t)}return e}function d1(V){let C=m7(V);return C.length>0?C[0]:V.target}function t6(V){let C=V.type,t=V.currentTarget[v3];if(!t)return;let H=t[C];if(!H)return;if(!V[h3]&&(V[h3]={},C.startsWith("touch"))){let i=V.changedTouches[0];if(C==="touchstart"&&V.touches.length===1&&(L1.touch.id=i.identifier),L1.touch.id!==i.identifier)return;f3||(C==="touchstart"||C==="touchmove")&&H6(V)}let r=V[h3];if(!r.skip){for(let i=0,L;i<O1.length;i++)L=O1[i],H[L.name]&&!r[L.name]&&L.flow&&L.flow.start.indexOf(V.type)>-1&&L.reset&&L.reset();for(let i=0,L;i<O1.length;i++)L=O1[i],H[L.name]&&!r[L.name]&&(r[L.name]=!0,L[C](V))}}function H6(V){let C=V.changedTouches[0],e=V.type;if(e==="touchstart")L1.touch.x=C.clientX,L1.touch.y=C.clientY,L1.touch.scrollDecided=!1;else if(e==="touchmove"){if(L1.touch.scrollDecided)return;L1.touch.scrollDecided=!0;let t=e6(V),H=!1,r=Math.abs(L1.touch.x-C.clientX),i=Math.abs(L1.touch.y-C.clientY);V.cancelable&&(t==="none"?H=!0:t==="pan-x"?H=i>r:t==="pan-y"&&(H=r>i)),H?V.preventDefault():V5("track")}}function T1(V,C,e){return Z3[C]?(V6(V,C,e),!0):!1}function V6(V,C,e){let t=Z3[C],H=t.deps,r=t.name,i=V[v3];i||(V[v3]=i={});for(let L=0,o,n;L<H.length;L++)o=H[L],!(J9&&g3(o)&&o!=="click")&&(n=i[o],n||(i[o]=n={_count:0}),n._count===0&&V.addEventListener(o,t6,Q9(o)),n[r]=(n[r]||0)+1,n._count=(n._count||0)+1);V.addEventListener(C,e),t.touchAction&&r5(V,t.touchAction)}function S3(V){O1.push(V),V.emits.forEach(C=>{Z3[C]=V})}function r6(V){for(let C=0,e;C<O1.length;C++){e=O1[C];for(let t=0,H;t<e.emits.length;t++)if(H=e.emits[t],H===V)return e}return null}function r5(V,C){f3&&V instanceof HTMLElement&&E.run(()=>{V.style.touchAction=C}),V[x3]=C}function _3(V,C,e){let t=new Event(C,{bubbles:!0,cancelable:!0,composed:!0});if(t.detail=e,U9(V).dispatchEvent(t),t.defaultPrevented){let H=e.preventer||e.sourceEvent;H?.preventDefault&&H.preventDefault()}}function V5(V){let C=r6(V);C.info&&(C.info.prevent=!0)}S3({name:"downup",deps:["mousedown","touchstart","touchend"],flow:{start:["mousedown","touchstart"],end:["mouseup","touchend"]},emits:["down","up"],info:{movefn:null,upfn:null},reset(){I1(this.info)},mousedown(V){if(!k1(V))return;let C=d1(V),e=this,t=r=>{k1(r)||(d2("up",C,r),I1(e.info))},H=r=>{k1(r)&&d2("up",C,r),I1(e.info)};c7(this.info,t,H),d2("down",C,V)},touchstart(V){d2("down",d1(V),V.changedTouches[0],V)},touchend(V){d2("up",d1(V),V.changedTouches[0],V)}});function d2(V,C,e,t){C&&_3(C,V,{x:e.clientX,y:e.clientY,sourceEvent:e,preventer:t,prevent(H){return V5(H)}})}S3({name:"track",touchAction:"none",deps:["mousedown","touchstart","touchmove","touchend"],flow:{start:["mousedown","touchstart"],end:["mouseup","touchend"]},emits:["track"],info:{x:0,y:0,state:"start",started:!1,moves:[],addMove(V){this.moves.length>G9&&this.moves.shift(),this.moves.push(V)},movefn:null,upfn:null,prevent:!1},reset(){this.info.state="start",this.info.started=!1,this.info.moves=[],this.info.x=0,this.info.y=0,this.info.prevent=!1,I1(this.info)},mousedown(V){if(!k1(V))return;let C=d1(V),e=this,t=r=>{let i=r.clientX,L=r.clientY;l7(e.info,i,L)&&(e.info.state=e.info.started?r.type==="mouseup"?"end":"track":"start",e.info.state==="start"&&V5("tap"),e.info.addMove({x:i,y:L}),k1(r)||(e.info.state="end",I1(e.info)),C&&u3(e.info,C,r),e.info.started=!0)},H=r=>{e.info.started&&t(r),I1(e.info)};c7(this.info,t,H),this.info.x=V.clientX,this.info.y=V.clientY},touchstart(V){let C=V.changedTouches[0];this.info.x=C.clientX,this.info.y=C.clientY},touchmove(V){let C=d1(V),e=V.changedTouches[0],t=e.clientX,H=e.clientY;l7(this.info,t,H)&&(this.info.state==="start"&&V5("tap"),this.info.addMove({x:t,y:H}),u3(this.info,C,e),this.info.state="track",this.info.started=!0)},touchend(V){let C=d1(V),e=V.changedTouches[0];this.info.started&&(this.info.state="end",this.info.addMove({x:e.clientX,y:e.clientY}),u3(this.info,C,e))}});function l7(V,C,e){if(V.prevent)return!1;if(V.started)return!0;let t=Math.abs(V.x-C),H=Math.abs(V.y-e);return t>=d7||H>=d7}function u3(V,C,e){if(!C)return;let t=V.moves[V.moves.length-2],H=V.moves[V.moves.length-1],r=H.x-V.x,i=H.y-V.y,L,o=0;t&&(L=H.x-t.x,o=H.y-t.y),_3(C,"track",{state:V.state,x:e.clientX,y:e.clientY,dx:r,dy:i,ddx:L,ddy:o,sourceEvent:e,hover(){return C6(e.clientX,e.clientY)}})}S3({name:"tap",deps:["mousedown","click","touchstart","touchend"],flow:{start:["mousedown","touchstart"],end:["click","touchend"]},emits:["tap"],info:{x:NaN,y:NaN,prevent:!1},reset(){this.info.x=NaN,this.info.y=NaN,this.info.prevent=!1},mousedown(V){k1(V)&&(this.info.x=V.clientX,this.info.y=V.clientY)},click(V){k1(V)&&p7(this.info,V)},touchstart(V){let C=V.changedTouches[0];this.info.x=C.clientX,this.info.y=C.clientY},touchend(V){p7(this.info,V.changedTouches[0],V)}});function p7(V,C,e){let t=Math.abs(C.clientX-V.x),H=Math.abs(C.clientY-V.y),r=d1(e||C);!r||X9[r.localName]&&r.hasAttribute("disabled")||(isNaN(t)||isNaN(H)||t<=s7&&H<=s7||Y9(C))&&(V.prevent||_3(r,"tap",{x:C.clientX,y:C.clientY,sourceEvent:C,preventer:e}))}var i6=V=>class extends V{static get properties(){return{disabled:{type:Boolean,value:!1,observer:"_disabledChanged",reflectToAttribute:!0,sync:!0}}}_disabledChanged(e){this._setAriaDisabled(e)}_setAriaDisabled(e){e?this.setAttribute("aria-disabled","true"):this.removeAttribute("aria-disabled")}click(){this.disabled||super.click()}},D1=T(i6);var L6=V=>class extends V{ready(){super.ready(),this.addEventListener("keydown",e=>{this._onKeyDown(e)}),this.addEventListener("keyup",e=>{this._onKeyUp(e)})}_onKeyDown(e){switch(e.key){case"Enter":this._onEnter(e);break;case"Escape":this._onEscape(e);break;default:break}}_onKeyUp(e){}_onEnter(e){}_onEscape(e){}},C1=T(L6);var $1=V=>class extends D1(C1(V)){get _activeKeys(){return[" "]}ready(){super.ready(),T1(this,"down",e=>{this._shouldSetActive(e)&&this._setActive(!0)}),T1(this,"up",()=>{this._setActive(!1)})}disconnectedCallback(){super.disconnectedCallback(),this._setActive(!1)}_shouldSetActive(e){return!this.disabled}_onKeyDown(e){super._onKeyDown(e),this._shouldSetActive(e)&&this._activeKeys.includes(e.key)&&(this._setActive(!0),document.addEventListener("keyup",t=>{this._activeKeys.includes(t.key)&&this._setActive(!1)},{once:!0}))}_setActive(e){this.toggleAttribute("active",e)}};var b3=!1;window.addEventListener("keydown",()=>{b3=!0},{capture:!0});window.addEventListener("mousedown",()=>{b3=!1},{capture:!0});function l2(){let V=document.activeElement||document.body;for(;V.shadowRoot&&V.shadowRoot.activeElement;)V=V.shadowRoot.activeElement;return V}function t1(){return b3}function h7(V){let C=V.style;if(C.visibility==="hidden"||C.display==="none")return!0;let e=window.getComputedStyle(V);return e.visibility==="hidden"||e.display==="none"}function o6(V,C){let e=Math.max(V.tabIndex,0),t=Math.max(C.tabIndex,0);return e===0||t===0?t>e:e>t}function a6(V,C){let e=[];for(;V.length>0&&C.length>0;)o6(V[0],C[0])?e.push(C.shift()):e.push(V.shift());return e.concat(V,C)}function y3(V){let C=V.length;if(C<2)return V;let e=Math.ceil(C/2),t=y3(V.slice(0,e)),H=y3(V.slice(e));return a6(t,H)}function o1(V){return V.checkVisibility?!V.checkVisibility({visibilityProperty:!0}):V.offsetParent===null&&V.clientWidth===0&&V.clientHeight===0?!0:h7(V)}function w3(V){return V.matches('[tabindex="-1"]')?!1:V.matches("input, select, textarea, button, object")?V.matches(":not([disabled])"):V.matches("a[href], area[href], iframe, [tabindex], [contentEditable]")}function N1(V){return V.getRootNode().activeElement===V}function n6(V){if(!w3(V))return-1;let C=V.getAttribute("tabindex")||0;return Number(C)}function u7(V,C){if(V.nodeType!==Node.ELEMENT_NODE||h7(V))return!1;let e=V,t=n6(e),H=t>0;t>=0&&C.push(e);let r=[];return e.localName==="slot"?r=e.assignedNodes({flatten:!0}):r=(e.shadowRoot||e).children,[...r].forEach(i=>{H=u7(i,C)||H}),H}function v7(V){let C=[];return u7(V,C)?y3(C):C}var M6=V=>class extends V{get _keyboardActive(){return t1()}ready(){this.addEventListener("focusin",e=>{this._shouldSetFocus(e)&&this._setFocused(!0)}),this.addEventListener("focusout",e=>{this._shouldRemoveFocus(e)&&this._setFocused(!1)}),super.ready()}disconnectedCallback(){super.disconnectedCallback(),this.hasAttribute("focused")&&this._setFocused(!1)}focus(e){super.focus(e),e?.focusVisible!==!1&&this.setAttribute("focus-ring","")}_setFocused(e){this.toggleAttribute("focused",e),this.toggleAttribute("focus-ring",e&&this._keyboardActive)}_shouldSetFocus(e){return!0}_shouldRemoveFocus(e){return!0}},z1=T(M6);var W1=V=>class extends D1(V){static get properties(){return{tabindex:{type:Number,reflectToAttribute:!0,observer:"_tabindexChanged",sync:!0},_lastTabIndex:{type:Number}}}_disabledChanged(e,t){super._disabledChanged(e,t),!this.__shouldAllowFocusWhenDisabled()&&(e?(this.tabindex!==void 0&&(this._lastTabIndex=this.tabindex),this.setAttribute("tabindex","-1")):t&&(this._lastTabIndex!==void 0?this.setAttribute("tabindex",this._lastTabIndex):this.tabindex=void 0))}_tabindexChanged(e){this.__shouldAllowFocusWhenDisabled()||this.disabled&&e!==-1&&(this._lastTabIndex=e,this.setAttribute("tabindex","-1"))}focus(e){(!this.disabled||this.__shouldAllowFocusWhenDisabled())&&super.focus(e)}__shouldAllowFocusWhenDisabled(){return!1}};var s6=["mousedown","mouseup","click","dblclick","keypress","keydown","keyup"],U1=V=>class extends $1(W1(z1(V))){constructor(){super(),this.__onInteractionEvent=this.__onInteractionEvent.bind(this),s6.forEach(e=>{this.addEventListener(e,this.__onInteractionEvent,!0)}),this.tabindex=0}get _activeKeys(){return["Enter"," "]}ready(){super.ready(),this.hasAttribute("role")||this.setAttribute("role","button"),this.__shouldAllowFocusWhenDisabled()&&this.style.setProperty("--_vaadin-button-disabled-pointer-events","auto")}_onKeyDown(e){super._onKeyDown(e),!(e.altKey||e.shiftKey||e.ctrlKey||e.metaKey)&&this._activeKeys.includes(e.key)&&(e.preventDefault(),this.click())}__onInteractionEvent(e){this.__shouldSuppressInteractionEvent(e)&&e.stopImmediatePropagation()}__shouldSuppressInteractionEvent(e){return this.disabled}};var O3=class extends U1(R(b(_(w(v))))){static get is(){return"vaadin-button"}static get styles(){return M7}static get properties(){return{disabled:{type:Boolean,value:!1,observer:"_disabledChanged",reflectToAttribute:!0,sync:!0}}}render(){return M`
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
    `}ready(){super.ready(),this._tooltipController=new D(this),this.addController(this._tooltipController)}__shouldAllowFocusWhenDisabled(){return window.Vaadin.featureFlags.accessibleDisabledButtons}};S(O3);var x7=(V,C=V)=>h`
  :host {
    align-items: baseline;
    column-gap: var(--vaadin-${u(C)}-gap, var(--vaadin-gap-s));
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

  [part='${u(V)}'],
  ::slotted(input),
  [part='label'],
  ::slotted(label) {
    grid-row: 1;
  }

  [part='label'],
  ::slotted(label) {
    font-size: var(--vaadin-${u(C)}-label-font-size, var(--vaadin-input-field-label-font-size, inherit));
    line-height: var(--vaadin-${u(C)}-label-line-height, var(--vaadin-input-field-label-line-height, inherit));
    font-weight: var(--vaadin-${u(C)}-label-font-weight, var(--vaadin-input-field-label-font-weight, 500));
    color: var(--vaadin-${u(C)}-label-color, var(--vaadin-input-field-label-color, var(--vaadin-text-color)));
    word-break: break-word;
    cursor: var(--_cursor);
  }

  [part='${u(V)}'],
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
    margin-inline-end: calc(min(0px, (24px - 100%) / -2) - var(--vaadin-${u(C)}-gap, var(--vaadin-gap-s))) !important;
  }

  /* Control container (checkbox, radio button) */
  [part='${u(V)}'] {
    background: var(--vaadin-${u(C)}-background, var(--vaadin-background-color));
    border-color: var(--vaadin-${u(C)}-border-color, var(--vaadin-input-field-border-color, var(--vaadin-border-color)));
    border-radius: var(--vaadin-${u(C)}-border-radius, var(--vaadin-radius-s));
    border-style: var(--_border-style, solid);
    --_border-width: var(--vaadin-${u(C)}-border-width, var(--vaadin-input-field-border-width, 1px));
    border-width: var(--_border-width);
    box-sizing: border-box;
    --_color: var(--vaadin-${u(C)}-marker-color, var(--vaadin-${u(C)}-background, var(--vaadin-background-color)));
    color: var(--_color);
    height: var(--vaadin-${u(C)}-size, 1lh);
    width: var(--vaadin-${u(C)}-size, 1lh);
    position: relative;
    cursor: var(--_cursor);
    display: flex;
    align-items: center;
    justify-content: center;
  }

  :host(:is([checked], [indeterminate])) {
    --vaadin-${u(C)}-background: var(--vaadin-text-color);
    --vaadin-${u(C)}-border-color: transparent;
  }

  :host([disabled]) {
    --vaadin-${u(C)}-background: var(--vaadin-input-field-disabled-background, var(--vaadin-background-container-strong));
    --vaadin-${u(C)}-border-color: transparent;
    --vaadin-${u(C)}-marker-color: var(--vaadin-text-color-disabled);
  }

  /* Focus ring */
  :host([focus-ring]) [part='${u(V)}'] {
    outline: var(--vaadin-focus-ring-width) solid var(--vaadin-focus-ring-color);
    outline-offset: calc(var(--_border-width) * -1);
  }

  :host([focus-ring]:is([checked], [indeterminate])) [part='${u(V)}'] {
    outline-offset: 1px;
  }

  :host([readonly][focus-ring]) [part='${u(V)}'] {
    --vaadin-${u(C)}-border-color: transparent;
    outline-offset: calc(var(--_border-width) * -1);
    outline-style: dashed;
  }

  /* Checked indicator (checkmark, dot) */
  [part='${u(V)}']::after {
    content: '\\2003' / '';
    background: currentColor;
    border-radius: inherit;
    display: flex;
    align-items: center;
    --_filter: var(--vaadin-${u(C)}-marker-color, saturate(0) invert(1) hue-rotate(180deg) contrast(100) brightness(100));
    filter: var(--_filter);
  }

  :host(:not([checked], [indeterminate])) [part='${u(V)}']::after {
    opacity: 0;
  }

  @media (forced-colors: active) {
    :host(:is([checked], [indeterminate])) {
      --vaadin-${u(C)}-border-color: CanvasText !important;
    }

    :host(:is([checked], [indeterminate])) [part='${u(V)}'] {
      background: SelectedItem !important;
    }

    :host(:is([checked], [indeterminate])) [part='${u(V)}']::after {
      background: SelectedItemText !important;
    }

    :host([readonly]) [part='${u(V)}']::after {
      background: CanvasText !important;
    }

    :host([disabled]) {
      --vaadin-${u(C)}-border-color: GrayText !important;
    }

    :host([disabled]) [part='${u(V)}']::after {
      background: GrayText !important;
    }
  }
`;var i5=h`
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
`;var d6=h`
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
`,f7=[i5,x7("checkbox"),d6];var l6=V=>class extends z1(W1(V)){static get properties(){return{autofocus:{type:Boolean},focusElement:{type:Object,readOnly:!0,observer:"_focusElementChanged",sync:!0},_lastTabIndex:{value:0}}}constructor(){super(),this._boundOnBlur=this._onBlur.bind(this),this._boundOnFocus=this._onFocus.bind(this)}ready(){super.ready(),this.autofocus&&!this.disabled&&requestAnimationFrame(()=>{this.focus()})}focus(e){this.focusElement&&!this.disabled&&(this.focusElement.focus(),e?.focusVisible!==!1&&this.setAttribute("focus-ring",""))}blur(){this.focusElement&&this.focusElement.blur()}click(){this.focusElement&&!this.disabled&&this.focusElement.click()}_focusElementChanged(e,t){e?(e.disabled=this.disabled,this._addFocusListeners(e),this.__forwardTabIndex(this.tabindex)):t&&this._removeFocusListeners(t)}_addFocusListeners(e){e.addEventListener("blur",this._boundOnBlur),e.addEventListener("focus",this._boundOnFocus)}_removeFocusListeners(e){e.removeEventListener("blur",this._boundOnBlur),e.removeEventListener("focus",this._boundOnFocus)}_onFocus(e){e.stopPropagation(),this.dispatchEvent(new Event("focus"))}_onBlur(e){e.stopPropagation(),this.dispatchEvent(new Event("blur"))}_shouldSetFocus(e){return e.target===this.focusElement}_shouldRemoveFocus(e){return e.target===this.focusElement}_disabledChanged(e,t){super._disabledChanged(e,t),this.focusElement&&(this.focusElement.disabled=e),e&&this.blur()}_tabindexChanged(e){this.__forwardTabIndex(e)}__forwardTabIndex(e){e!==void 0&&this.focusElement&&(this.focusElement.tabIndex=e,e!==-1&&(this.tabindex=void 0)),this.disabled&&e&&(e!==-1&&(this._lastTabIndex=e),this.tabindex=void 0),e===void 0&&this.hasAttribute("tabindex")&&this.removeAttribute("tabindex")}},l1=T(l6);var k3=new WeakMap;function p6(V){return k3.has(V)||k3.set(V,new Set),k3.get(V)}function A6(V,C){let e=document.createElement("style");e.textContent=V,C===document?document.head.appendChild(e):C.insertBefore(e,C.firstChild)}var c6=V=>class extends V{get slotStyles(){return[]}connectedCallback(){super.connectedCallback(),this.__applySlotStyles()}__applySlotStyles(){let e=this.getRootNode(),t=p6(e);this.slotStyles.forEach(H=>{t.has(H)||(A6(H,e),t.add(H))})}},L5=T(c6);var m6=V=>class extends V{static get properties(){return{stateTarget:{type:Object,observer:"_stateTargetChanged"}}}static get delegateAttrs(){return[]}static get delegateProps(){return[]}ready(){super.ready(),this._createDelegateAttrsObserver(),this._createDelegatePropsObserver()}_stateTargetChanged(e){e&&(this._ensureAttrsDelegated(),this._ensurePropsDelegated())}_createDelegateAttrsObserver(){this._createMethodObserver(`_delegateAttrsChanged(${this.constructor.delegateAttrs.join(", ")})`)}_createDelegatePropsObserver(){this._createMethodObserver(`_delegatePropsChanged(${this.constructor.delegateProps.join(", ")})`)}_ensureAttrsDelegated(){this.constructor.delegateAttrs.forEach(e=>{this._delegateAttribute(e,this[e])})}_ensurePropsDelegated(){this.constructor.delegateProps.forEach(e=>{this._delegateProperty(e,this[e])})}_delegateAttrsChanged(...e){this.constructor.delegateAttrs.forEach((t,H)=>{this._delegateAttribute(t,e[H])})}_delegatePropsChanged(...e){this.constructor.delegateProps.forEach((t,H)=>{this._delegateProperty(t,e[H])})}_delegateAttribute(e,t){this.stateTarget&&(e==="invalid"&&this._delegateAttribute("aria-invalid",t?"true":!1),typeof t=="boolean"?this.stateTarget.toggleAttribute(e,t):t?this.stateTarget.setAttribute(e,t):this.stateTarget.removeAttribute(e))}_delegateProperty(e,t){this.stateTarget&&(this.stateTarget[e]=t)}},p1=T(m6);var h6=V=>class extends V{static get properties(){return{inputElement:{type:Object,readOnly:!0,observer:"_inputElementChanged",sync:!0},type:{type:String,readOnly:!0},value:{type:String,value:"",observer:"_valueChanged",notify:!0,sync:!0}}}constructor(){super(),this._boundOnInput=this._onInput.bind(this),this._boundOnChange=this._onChange.bind(this)}get _hasValue(){return this.value!=null&&this.value!==""}get _inputElementValueProperty(){return"value"}get _inputElementValue(){return this.inputElement?this.inputElement[this._inputElementValueProperty]:void 0}set _inputElementValue(e){this.inputElement&&(this.inputElement[this._inputElementValueProperty]=e)}clear(){this.value="",this._inputElementValue=""}_addInputListeners(e){e.addEventListener("input",this._boundOnInput),e.addEventListener("change",this._boundOnChange)}_removeInputListeners(e){e.removeEventListener("input",this._boundOnInput),e.removeEventListener("change",this._boundOnChange)}_forwardInputValue(e){this.inputElement&&(this._inputElementValue=e??"")}_inputElementChanged(e,t){e?this._addInputListeners(e):t&&this._removeInputListeners(t)}_onInput(e){let t=e.composedPath()[0];this.__userInput=e.isTrusted,this.value=t.value,this.__userInput=!1}_onChange(e){}_toggleHasValue(e){this.toggleAttribute("has-value",e)}_valueChanged(e,t){this._toggleHasValue(this._hasValue),!(e===""&&t===void 0)&&(this.__userInput||this._forwardInputValue(e))}},G1=T(h6);var g7=V=>class extends p1(D1(G1(V))){static get properties(){return{checked:{type:Boolean,value:!1,notify:!0,reflectToAttribute:!0,sync:!0}}}static get delegateProps(){return[...super.delegateProps,"checked"]}_onChange(e){let t=e.target;this._toggleChecked(t.checked)}_toggleChecked(e){this.checked=e}};var T3=new Map;function E3(V){return T3.has(V)||T3.set(V,new WeakMap),T3.get(V)}function Z7(V,C){V&&V.removeAttribute(C)}function S7(V,C){if(!V||!C)return;let e=E3(C);if(e.has(V))return;let t=J2(V.getAttribute(C));e.set(V,new Set(t))}function _7(V,C){if(!V||!C)return;let e=E3(C),t=e.get(V);!t||t.size===0?V.removeAttribute(C):o3(V,C,s2(t)),e.delete(V)}function A1(V,C,e={newId:null,oldId:null,fromUser:!1}){if(!V||!C)return;let{newId:t,oldId:H,fromUser:r}=e,i=E3(C),L=i.get(V);if(!r&&L){H&&L.delete(H),t&&L.add(t);return}r&&(L?t||i.delete(V):S7(V,C),Z7(V,C)),q0(V,C,H);let o=t||s2(L);o&&o3(V,C,o)}function y7(V,C){S7(V,C),Z7(V,C)}var o5=class{constructor(C){this.host=C,this.__required=!1}setTarget(C){this.__target=C,this.__setAriaRequiredAttribute(this.__required),this.__setLabelIdToAriaAttribute(this.__labelId,this.__labelId),this.__labelIdFromUser!=null&&this.__setLabelIdToAriaAttribute(this.__labelIdFromUser,this.__labelIdFromUser,!0),this.__setErrorIdToAriaAttribute(this.__errorId),this.__setHelperIdToAriaAttribute(this.__helperId),this.setAriaLabel(this.__label)}setRequired(C){this.__setAriaRequiredAttribute(C),this.__required=C}setAriaLabel(C){this.__setAriaLabelToAttribute(C),this.__label=C}setLabelId(C,e=!1){let t=e?this.__labelIdFromUser:this.__labelId;this.__setLabelIdToAriaAttribute(C,t,e),e?this.__labelIdFromUser=C:this.__labelId=C}setErrorId(C){this.__setErrorIdToAriaAttribute(C,this.__errorId),this.__errorId=C}setHelperId(C){this.__setHelperIdToAriaAttribute(C,this.__helperId),this.__helperId=C}__setAriaLabelToAttribute(C){this.__target&&(C?(y7(this.__target,"aria-labelledby"),this.__target.setAttribute("aria-label",C)):this.__label&&(_7(this.__target,"aria-labelledby"),this.__target.removeAttribute("aria-label")))}__setLabelIdToAriaAttribute(C,e,t){A1(this.__target,"aria-labelledby",{newId:C,oldId:e,fromUser:t})}__setErrorIdToAriaAttribute(C,e){A1(this.__target,"aria-describedby",{newId:C,oldId:e,fromUser:!1})}__setHelperIdToAriaAttribute(C,e){A1(this.__target,"aria-describedby",{newId:C,oldId:e,fromUser:!1})}__setAriaRequiredAttribute(C){this.__target&&(["input","textarea"].includes(this.__target.localName)||(C?this.__target.setAttribute("aria-required","true"):this.__target.removeAttribute("aria-required")))}};var J=document.createElement("div");J.style.position="fixed";J.style.clip="rect(0px, 0px, 0px, 0px)";J.setAttribute("aria-live","polite");document.body.appendChild(J);var a5;function b7(V,C={}){let e=C.mode||"polite",t=C.timeout??150;e==="alert"?(J.removeAttribute("aria-live"),J.removeAttribute("role"),a5=g.debounce(a5,K,()=>{J.setAttribute("role","alert")})):(a5&&a5.cancel(),J.removeAttribute("role"),J.setAttribute("aria-live",e)),J.textContent="",setTimeout(()=>{J.textContent=V},t)}var q=class extends P{constructor(C,e,t,H={}){super(C,e,t,{...H,useUniqueId:!0})}initCustomNode(C){this.__updateNodeId(C),this.__notifyChange(C)}teardownNode(C){let e=this.getSlotChild();e&&e!==this.defaultNode?this.__notifyChange(e):(this.restoreDefaultNode(),this.updateDefaultNode(this.node))}attachDefaultNode(){let C=super.attachDefaultNode();return C&&this.__updateNodeId(C),C}restoreDefaultNode(){}updateDefaultNode(C){this.__notifyChange(C)}observeNode(C){this.__nodeObserver&&this.__nodeObserver.disconnect(),this.__nodeObserver=new MutationObserver(e=>{e.forEach(t=>{let H=t.target,r=H===this.node;t.type==="attributes"?r&&this.__updateNodeId(H):(r||H.parentElement===this.node)&&this.__notifyChange(this.node)})}),this.__nodeObserver.observe(C,{attributes:!0,attributeFilter:["id"],childList:!0,subtree:!0,characterData:!0})}__hasContent(C){return C?C.nodeType===Node.ELEMENT_NODE&&(customElements.get(C.localName)||C.children.length>0)||C.textContent&&C.textContent.trim()!=="":!1}__notifyChange(C){this.dispatchEvent(new CustomEvent("slot-content-changed",{detail:{hasContent:this.__hasContent(C),node:C}}))}__updateNodeId(C){let e=!this.nodes||C===this.nodes[0];C.nodeType===Node.ELEMENT_NODE&&(!this.multiple||e)&&!C.id&&(C.id=this.defaultId)}};var n5=class extends q{constructor(C){super(C,"error-message","div")}setErrorMessage(C){this.errorMessage=C,this.updateDefaultNode(this.node)}setInvalid(C){this.invalid=C,this.updateDefaultNode(this.node)}initAddedNode(C){C!==this.defaultNode&&this.initCustomNode(C)}initNode(C){this.updateDefaultNode(C)}initCustomNode(C){C.textContent&&!this.errorMessage&&(this.errorMessage=C.textContent.trim()),super.initCustomNode(C)}restoreDefaultNode(){this.attachDefaultNode()}updateDefaultNode(C){let{errorMessage:e,invalid:t}=this,H=!!(t&&e&&e.trim()!=="");C&&(C.textContent=H?e:"",C.hidden=!H,H&&b7(e,{mode:"assertive"})),super.updateDefaultNode(C)}};var M5=class extends q{constructor(C){super(C,"helper",null)}setHelperText(C){this.helperText=C,this.getSlotChild()||this.restoreDefaultNode(),this.node===this.defaultNode&&this.updateDefaultNode(this.node)}restoreDefaultNode(){let{helperText:C}=this;if(C&&C.trim()!==""){this.tagName="div";let e=this.attachDefaultNode();this.observeNode(e)}}updateDefaultNode(C){C&&(C.textContent=this.helperText),super.updateDefaultNode(C)}initCustomNode(C){super.initCustomNode(C),this.observeNode(C)}};var j1=class extends q{constructor(C){super(C,"label","label")}setLabel(C){this.label=C,this.getSlotChild()||this.restoreDefaultNode(),this.node===this.defaultNode&&this.updateDefaultNode(this.node)}restoreDefaultNode(){let{label:C}=this;if(C&&C.trim()!==""){let e=this.attachDefaultNode();this.observeNode(e)}}updateDefaultNode(C){C&&(C.textContent=this.label),super.updateDefaultNode(C)}initCustomNode(C){super.initCustomNode(C),this.observeNode(C)}};var w7=V=>class extends V{static get properties(){return{label:{type:String,observer:"_labelChanged"}}}constructor(){super(),this._labelController=new j1(this),this._labelController.addEventListener("slot-content-changed",e=>{this.toggleAttribute("has-label",e.detail.hasContent)})}get _labelId(){return this._labelNode?.id}get _labelNode(){return this._labelController.node}ready(){super.ready(),this.addController(this._labelController)}_labelChanged(e){this._labelController.setLabel(e)}};var u6=V=>class extends V{static get properties(){return{invalid:{type:Boolean,reflectToAttribute:!0,notify:!0,value:!1,sync:!0},manualValidation:{type:Boolean,value:!1},required:{type:Boolean,reflectToAttribute:!0,sync:!0}}}validate(){let C=this.checkValidity();return this._setInvalid(!C),this.dispatchEvent(new CustomEvent("validated",{detail:{valid:C}})),C}checkValidity(){return!this.required||!!this.value}_setInvalid(C){this._shouldSetInvalid(C)&&(this.invalid=C)}_shouldSetInvalid(C){return!0}_requestValidation(){this.manualValidation||this.validate()}},s5=T(u6);var q1=V=>class extends s5(w7(V)){static get properties(){return{ariaTarget:{type:Object,observer:"_ariaTargetChanged"},errorMessage:{type:String,observer:"_errorMessageChanged"},helperText:{type:String,observer:"_helperTextChanged"},accessibleName:{type:String,observer:"_accessibleNameChanged"},accessibleNameRef:{type:String,observer:"_accessibleNameRefChanged"}}}static get observers(){return["_invalidChanged(invalid)","_requiredChanged(required)"]}constructor(){super(),this._fieldAriaController=new o5(this),this._helperController=new M5(this),this._errorController=new n5(this),this._errorController.addEventListener("slot-content-changed",e=>{this.toggleAttribute("has-error-message",e.detail.hasContent)}),this._labelController.addEventListener("slot-content-changed",e=>{let{hasContent:t,node:H}=e.detail;this.__labelChanged(t,H)}),this._helperController.addEventListener("slot-content-changed",e=>{let{hasContent:t,node:H}=e.detail;this.toggleAttribute("has-helper",t),this.__helperChanged(t,H)})}get _errorNode(){return this._errorController.node}get _helperNode(){return this._helperController.node}ready(){super.ready(),this.addController(this._fieldAriaController),this.addController(this._helperController),this.addController(this._errorController)}__helperChanged(e,t){e?this._fieldAriaController.setHelperId(t.id):this._fieldAriaController.setHelperId(null)}_accessibleNameChanged(e){this._fieldAriaController.setAriaLabel(e)}_accessibleNameRefChanged(e){this._fieldAriaController.setLabelId(e,!0)}__labelChanged(e,t){e?this._fieldAriaController.setLabelId(t.id):this._fieldAriaController.setLabelId(null)}_errorMessageChanged(e){this._errorController.setErrorMessage(e)}_helperTextChanged(e){this._helperController.setHelperText(e)}_ariaTargetChanged(e){e&&this._fieldAriaController.setTarget(e)}_requiredChanged(e){this._fieldAriaController.setRequired(e)}_invalidChanged(e){this._errorController.setInvalid(e),setTimeout(()=>{if(e){let t=this._errorNode;this._fieldAriaController.setErrorId(t?.id)}else this._fieldAriaController.setErrorId(null)})}};var K1=class extends P{constructor(C,e,t={}){let{uniqueIdPrefix:H}=t;super(C,"input","input",{initializer:(r,i)=>{i.value&&(r.value=i.value),i.type&&r.setAttribute("type",i.type),r.id=this.defaultId,typeof e=="function"&&e(r)},useUniqueId:!0,uniqueIdPrefix:H})}};var c1=class{constructor(C,e){this.input=C,this.__preventDuplicateLabelClick=this.__preventDuplicateLabelClick.bind(this),e.addEventListener("slot-content-changed",t=>{this.__initLabel(t.detail.node)}),this.__initLabel(e.node)}__initLabel(C){C&&(C.addEventListener("click",this.__preventDuplicateLabelClick),this.input&&C.setAttribute("for",this.input.id))}__preventDuplicateLabelClick(){let C=e=>{e.stopImmediatePropagation(),this.input.removeEventListener("click",C)};this.input.addEventListener("click",C)}};var O7=V=>class extends L5(q1(g7(l1($1(V))))){static get properties(){return{indeterminate:{type:Boolean,notify:!0,value:!1,reflectToAttribute:!0},name:{type:String,value:""},readonly:{type:Boolean,value:!1,reflectToAttribute:!0}}}static get observers(){return["__readonlyChanged(readonly, inputElement)"]}static get delegateProps(){return[...super.delegateProps,"indeterminate"]}static get delegateAttrs(){return[...super.delegateAttrs,"name","invalid","required"]}constructor(){super(),this._setType("checkbox"),this._boundOnInputClick=this._onInputClick.bind(this),this.value="on",this.tabindex=0}get slotStyles(){return[`
          ${this.localName} > input[slot='input'] {
            opacity: 0;
          }
        `]}ready(){super.ready(),this.addController(new K1(this,e=>{this._setInputElement(e),this._setFocusElement(e),this.stateTarget=e,this.ariaTarget=e})),this.addController(new c1(this.inputElement,this._labelController)),this._createPropertyObserver("checked","_checkedChanged")}_shouldSetActive(e){let[t]=e.composedPath(),H=t===this.inputElement||t.part.contains("required-indicator")||this._labelNode.contains(t)&&!t.closest("a");return this.readonly||!H?!1:super._shouldSetActive(e)}_addInputListeners(e){super._addInputListeners(e),e.addEventListener("click",this._boundOnInputClick)}_removeInputListeners(e){super._removeInputListeners(e),e.removeEventListener("click",this._boundOnInputClick)}_onInputClick(e){this.readonly&&e.preventDefault()}__readonlyChanged(e,t){t&&(e?t.setAttribute("aria-readonly","true"):t.removeAttribute("aria-readonly"))}_toggleChecked(e){this.indeterminate&&(this.indeterminate=!1),super._toggleChecked(e)}checkValidity(){return!this.required||!!this.checked}_setFocused(e){super._setFocused(e),!e&&document.hasFocus()&&this._requestValidation()}_checkedChanged(e,t){(e||t)&&this._requestValidation()}_requiredChanged(e){super._requiredChanged(e),e===!1&&this._requestValidation()}_onRequiredIndicatorClick(){this._labelNode.click()}};var R3=class extends O7(R(b(_(w(v))))){static get is(){return"vaadin-checkbox"}static get styles(){return f7}render(){return M`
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
    `}ready(){super.ready(),this._tooltipController=new D(this),this._tooltipController.setAriaTarget(this.inputElement),this.addController(this._tooltipController)}};S(R3);var d5=V=>V.test(navigator.userAgent),P3=V=>V.test(navigator.platform),v6=V=>V.test(navigator.vendor),B3=d5(/Android/u),p2=d5(/Chrome/u)&&v6(/Google Inc/u),k7=d5(/Firefox/u),x6=P3(/^iPad/u)||P3(/^Mac/u)&&navigator.maxTouchPoints>1,f6=P3(/^iPhone/u),A2=f6||x6,Q1=d5(/^((?!chrome|android).)*safari/iu),J1=(()=>{try{return document.createEvent("TouchEvent"),!0}catch{return!1}})();var l5=class{saveFocus(C){this.focusNode=C||l2()}restoreFocus(C){let e=this.focusNode;if(!e)return;let t={preventScroll:C?C.preventScroll:!1,focusVisible:C?C.focusVisible:!1};l2()===document.body?setTimeout(()=>e.focus(t)):e.focus(t),this.focusNode=null}};var F3=[];var p5=class{constructor(C){this.host=C,this.__trapNode=null,this.__onKeyDown=this.__onKeyDown.bind(this)}get __focusableElements(){return v7(this.__trapNode)}get __focusedElementIndex(){let C=this.__focusableElements;return C.indexOf(C.filter(N1).pop())}hostConnected(){document.addEventListener("keydown",this.__onKeyDown)}hostDisconnected(){document.removeEventListener("keydown",this.__onKeyDown)}trapFocus(C){if(this.__trapNode=C,this.__focusableElements.length===0)throw this.__trapNode=null,new Error("The trap node should have at least one focusable descendant or be focusable itself.");F3.push(this),this.__focusedElementIndex===-1&&this.__focusableElements[0].focus({focusVisible:t1()})}releaseFocus(){this.__trapNode=null,F3.pop()}__onKeyDown(C){if(this.__trapNode&&this===Array.from(F3).pop()&&C.key==="Tab"){if(C.defaultPrevented)return;C.preventDefault();let e=C.shiftKey;this.__focusNextElement(e)}}__focusNextElement(C=!1){let e=this.__focusableElements,t=C?-1:1,H=this.__focusedElementIndex,r=(e.length+H+t)%e.length,i=e[r];i.focus({focusVisible:!0}),i.localName==="input"&&i.select()}};var T7=V=>class extends V{static get properties(){return{focusTrap:{type:Boolean,value:!1},restoreFocusOnClose:{type:Boolean,value:!1},restoreFocusNode:{type:HTMLElement}}}constructor(){super(),this.__focusTrapController=new p5(this),this.__focusRestorationController=new l5}get _contentRoot(){return this}ready(){super.ready(),this.addController(this.__focusTrapController),this.addController(this.__focusRestorationController)}get _focusTrapRoot(){return this.$.overlay}_resetFocus(){if(this.focusTrap&&this.__focusTrapController.releaseFocus(),this.restoreFocusOnClose&&this._shouldRestoreFocus()){let e=t1(),t=!e;this.__focusRestorationController.restoreFocus({preventScroll:t,focusVisible:e})}}_saveFocus(){this.restoreFocusOnClose&&this.__focusRestorationController.saveFocus(this.restoreFocusNode)}_trapFocus(){this.focusTrap&&!o1(this._focusTrapRoot)&&this.__focusTrapController.trapFocus(this._focusTrapRoot)}_shouldRestoreFocus(){let e=l2();return e===document.body||this._deepContains(e)}_deepContains(e){if(this._contentRoot.contains(e))return!0;let t=e,H=e.ownerDocument;for(;t&&t!==H&&t!==this._contentRoot;)t=t.parentNode||t.host;return t===this._contentRoot}};var A5=new Set,c5=()=>[...A5].filter(V=>!V.hasAttribute("closing")),g6=V=>{let C=c5(),e=C.indexOf(V);return e===-1?[]:C.slice(e+1)},Z6=(V,C)=>V._deepContains(C),E7=(V,C=e=>!0)=>{let e=c5().filter(C);return V===e.pop()},R7=V=>class extends V{get _last(){return E7(this)}get _isAttached(){return A5.has(this)}bringToFront(){if(E7(this))return;let e=g6(this),t=e.filter(H=>H._hasOverlayPositionMixin&&Z6(this,H));t.length!==e.length&&[this,...t].forEach(H=>{H.matches(":popover-open")&&(H.hidePopover(),H.showPopover()),H._removeAttachedInstance(),H._appendAttachedInstance()})}_enterModalState(){document.body.style.pointerEvents!=="none"&&(this._previousDocumentPointerEvents=document.body.style.pointerEvents,document.body.style.pointerEvents="none"),c5().forEach(e=>{e!==this&&e.toggleAttribute("suppressed",!0)})}_exitModalState(){this._previousDocumentPointerEvents!==void 0&&(document.body.style.pointerEvents=this._previousDocumentPointerEvents,delete this._previousDocumentPointerEvents);let e=c5(),t;for(;(t=e.pop())&&!(t!==this&&(t.toggleAttribute("suppressed",!1),!t.modeless)););}_appendAttachedInstance(){A5.add(this)}_removeAttachedInstance(){this._isAttached&&A5.delete(this)}};function P7(V,C){let e=null,t,H=document.documentElement;function r(){t&&clearTimeout(t),e?.disconnect(),e=null}function i(L=!1,o=1){r();let{left:n,top:s,width:a,height:d}=V.getBoundingClientRect();if(L||C(),!a||!d)return;let p=Math.floor(s),c=Math.floor(H.clientWidth-(n+a)),A=Math.floor(H.clientHeight-(s+d)),f=Math.floor(n),Z={rootMargin:`${-p}px ${-c}px ${-A}px ${-f}px`,threshold:Math.max(0,Math.min(1,o))||1},k=!0;function M1(Y){let v1=Y[0].intersectionRatio;if(v1!==o){if(!k)return i();v1?i(!1,v1):t=setTimeout(()=>{i(!1,1e-7)},1e3)}k=!1}e=new IntersectionObserver(M1,Z),e.observe(V)}return i(!0),r}function $(V,C,e){let t=[V];V.owner&&t.push(V.owner),typeof e=="string"?t.forEach(H=>{H.setAttribute(C,e)}):e?t.forEach(H=>{H.setAttribute(C,"")}):t.forEach(H=>{H.removeAttribute(C)})}var m5=V=>class extends T7(R7(V)){static get properties(){return{opened:{type:Boolean,notify:!0,observer:"_openedChanged",reflectToAttribute:!0,sync:!0},owner:{type:Object,sync:!0},model:{type:Object,sync:!0},renderer:{type:Object,sync:!0},modeless:{type:Boolean,value:!1,reflectToAttribute:!0,observer:"_modelessChanged",sync:!0},hidden:{type:Boolean,reflectToAttribute:!0,observer:"_hiddenChanged",sync:!0},withBackdrop:{type:Boolean,value:!1,reflectToAttribute:!0,observer:"_withBackdropChanged",sync:!0}}}static get observers(){return["_rendererOrDataChanged(renderer, owner, model, opened)"]}get _rendererRoot(){return this}constructor(){super(),this._boundMouseDownListener=this._mouseDownListener.bind(this),this._boundMouseUpListener=this._mouseUpListener.bind(this),this._boundOutsideClickListener=this._outsideClickListener.bind(this),this._boundKeydownListener=this._keydownListener.bind(this),A2&&(this._boundIosResizeListener=()=>this._detectIosNavbar())}firstUpdated(){super.firstUpdated(),this.popover="manual",this.addEventListener("click",()=>{}),this.$.backdrop&&this.$.backdrop.addEventListener("click",()=>{}),this.addEventListener("mouseup",()=>{document.activeElement===document.body&&this.$.overlay.getAttribute("tabindex")==="0"&&this.$.overlay.focus()}),this.addEventListener("animationcancel",()=>{this._flushAnimation("opening"),this._flushAnimation("closing")})}connectedCallback(){super.connectedCallback(),this._boundIosResizeListener&&(this._detectIosNavbar(),window.addEventListener("resize",this._boundIosResizeListener)),this.opened&&this._attachOverlay()}disconnectedCallback(){super.disconnectedCallback(),this.__scheduledOpen&&(cancelAnimationFrame(this.__scheduledOpen),this.__scheduledOpen=null),this._boundIosResizeListener&&window.removeEventListener("resize",this._boundIosResizeListener)}requestContentUpdate(){this.renderer&&this.renderer.call(this.owner,this._rendererRoot,this.owner,this.model)}close(e){let t=new CustomEvent("vaadin-overlay-close",{bubbles:!0,cancelable:!0,detail:{overlay:this,sourceEvent:e}});this.dispatchEvent(t),document.body.dispatchEvent(t),t.defaultPrevented||(this.opened=!1)}setBounds(e,t=!0){let H=this.$.overlay,r={...e};t&&H.style.position!=="absolute"&&(H.style.position="absolute"),Object.keys(r).forEach(i=>{r[i]!==null&&!isNaN(r[i])&&(r[i]=`${r[i]}px`)}),Object.assign(H.style,r)}_detectIosNavbar(){if(!this.opened)return;let e=window.innerHeight,H=window.innerWidth>e,r=document.documentElement.clientHeight;H&&r>e?this.style.setProperty("--vaadin-overlay-viewport-bottom",`${r-e}px`):this.style.setProperty("--vaadin-overlay-viewport-bottom","0px")}_shouldAddGlobalListeners(){return!this.modeless}_addGlobalListeners(){this.__hasGlobalListeners||(this.__hasGlobalListeners=!0,document.addEventListener("mousedown",this._boundMouseDownListener),document.addEventListener("mouseup",this._boundMouseUpListener),document.documentElement.addEventListener("click",this._boundOutsideClickListener,!0))}_removeGlobalListeners(){this.__hasGlobalListeners&&(this.__hasGlobalListeners=!1,document.removeEventListener("mousedown",this._boundMouseDownListener),document.removeEventListener("mouseup",this._boundMouseUpListener),document.documentElement.removeEventListener("click",this._boundOutsideClickListener,!0))}_rendererOrDataChanged(e,t,H,r){let i=this._oldOwner!==t||this._oldModel!==H;this._oldModel=H,this._oldOwner=t;let L=this._oldRenderer!==e,o=this._oldRenderer!==void 0;this._oldRenderer=e;let n=this._oldOpened!==r;this._oldOpened=r,L&&o&&(this._rendererRoot.innerHTML="",delete this._rendererRoot._$litPart$),r&&e&&(L||n||i)&&this.requestContentUpdate()}_modelessChanged(e){this.opened&&(this._shouldAddGlobalListeners()?this._addGlobalListeners():this._removeGlobalListeners()),e?this._exitModalState():this.opened&&this._enterModalState(),$(this,"modeless",e)}_withBackdropChanged(e){$(this,"with-backdrop",e)}_openedChanged(e,t){if(e){if(!this.isConnected){this.opened=!1;return}this._saveFocus(),this._animatedOpening(),this.__scheduledOpen=requestAnimationFrame(()=>{setTimeout(()=>{this._trapFocus();let H=new CustomEvent("vaadin-overlay-open",{detail:{overlay:this},bubbles:!0});this.dispatchEvent(H),document.body.dispatchEvent(H)})}),document.addEventListener("keydown",this._boundKeydownListener),this._shouldAddGlobalListeners()&&this._addGlobalListeners()}else t&&(this.__scheduledOpen&&(cancelAnimationFrame(this.__scheduledOpen),this.__scheduledOpen=null),this._resetFocus(),this._animatedClosing(),document.removeEventListener("keydown",this._boundKeydownListener),this._shouldAddGlobalListeners()&&this._removeGlobalListeners())}_hiddenChanged(e){e&&this.hasAttribute("closing")&&this._flushAnimation("closing")}_shouldAnimate(){let e=getComputedStyle(this),t=e.getPropertyValue("animation-name");return!(e.getPropertyValue("display")==="none")&&t&&t!=="none"}_enqueueAnimation(e,t){let H=`__${e}Handler`,r=i=>{i&&i.target!==this||(t(),this.removeEventListener("animationend",r),delete this[H])};this[H]=r,this.addEventListener("animationend",r)}_flushAnimation(e){let t=`__${e}Handler`;typeof this[t]=="function"&&this[t]()}_animatedOpening(){this._isAttached&&this.hasAttribute("closing")&&this._flushAnimation("closing"),this._attachOverlay(),this._appendAttachedInstance(),this.bringToFront(),this.modeless||this._enterModalState(),$(this,"opening",!0),this._shouldAnimate()?this._enqueueAnimation("opening",()=>{this._finishOpening()}):this._finishOpening()}_attachOverlay(){this.matches(":popover-open")||this.showPopover()}_finishOpening(){$(this,"opening",!1)}_finishClosing(){this._detachOverlay(),this._removeAttachedInstance(),this.toggleAttribute("suppressed",!1),$(this,"closing",!1),this.dispatchEvent(new CustomEvent("vaadin-overlay-closed"))}_animatedClosing(){this.hasAttribute("opening")&&this._flushAnimation("opening"),this._isAttached&&(this._exitModalState(),$(this,"closing",!0),this.dispatchEvent(new CustomEvent("vaadin-overlay-closing")),this._shouldAnimate()?this._enqueueAnimation("closing",()=>{this._finishClosing()}):this._finishClosing())}_detachOverlay(){this.hidePopover()}_mouseDownListener(e){this._mouseDownInside=e.composedPath().indexOf(this.$.overlay)>=0}_mouseUpListener(e){this._mouseUpInside=e.composedPath().indexOf(this.$.overlay)>=0}_shouldCloseOnOutsideClick(e){return this._last}_outsideClickListener(e){if(e.composedPath().includes(this.$.overlay)||this._mouseDownInside||this._mouseUpInside){this._mouseDownInside=!1,this._mouseUpInside=!1;return}if(!this._shouldCloseOnOutsideClick(e))return;let t=new CustomEvent("vaadin-overlay-outside-click",{cancelable:!0,detail:{sourceEvent:e}});this.dispatchEvent(t),this.opened&&!t.defaultPrevented&&(this.close(e),!this.opened&&!this.modeless&&e.preventDefault())}_keydownListener(e){if(!(!this._last||e.defaultPrevented)&&!(!this._shouldAddGlobalListeners()&&!e.composedPath().includes(this._focusTrapRoot))&&e.key==="Escape"){let t=new CustomEvent("vaadin-overlay-escape-press",{cancelable:!0,detail:{sourceEvent:e}});this.dispatchEvent(t),this.opened&&!t.defaultPrevented&&this.close(e)}}};var c2=h`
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
`;var B7=h`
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
`,_V=h`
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
`;var S6=h`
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
`,F7=[c2,B7,S6];var I3=class extends m5(I(b(_(w(v))))){static get is(){return"vaadin-confirm-dialog-overlay"}static get styles(){return F7}static get properties(){return{cancelButtonVisible:{type:Boolean,value:!1},rejectButtonVisible:{type:Boolean,value:!1}}}render(){return M`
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
    `}ready(){super.ready(),this.setAttribute("has-header",""),this.setAttribute("has-footer","")}get _contentRoot(){return this.owner}get _focusTrapRoot(){return this.owner}};S(I3);var X=V=>V??l;var I7=V=>class extends V{static get properties(){return{width:{type:String},height:{type:String}}}static get observers(){return["__sizeChanged(width, height)"]}__sizeChanged(e,t){requestAnimationFrame(()=>this.$.overlay.setBounds({width:e,height:t},!1))}};var D7=V=>class extends I7(V){static get properties(){return{accessibleDescriptionRef:{type:String},opened:{type:Boolean,reflectToAttribute:!0,value:!1,notify:!0,sync:!0},header:{type:String,value:""},message:{type:String,value:""},confirmText:{type:String,value:"Confirm"},confirmTheme:{type:String,value:"primary"},noCloseOnEsc:{type:Boolean,value:!1},rejectButtonVisible:{type:Boolean,reflectToAttribute:!0,value:!1},rejectText:{type:String,value:"Reject"},rejectTheme:{type:String,value:"error tertiary"},cancelButtonVisible:{type:Boolean,reflectToAttribute:!0,value:!1},cancelText:{type:String,value:"Cancel"},cancelTheme:{type:String,value:"tertiary"},_cancelButton:{type:Object},_confirmButton:{type:Object},_headerNode:{type:Object},_messageNodes:{type:Array,value:()=>[]},_rejectButton:{type:Object}}}static get observers(){return["__updateConfirmButton(_confirmButton, confirmText, confirmTheme)","__updateCancelButton(_cancelButton, cancelText, cancelTheme, cancelButtonVisible)","__updateHeaderNode(_headerNode, header)","__updateMessageNodes(_messageNodes, message)","__updateRejectButton(_rejectButton, rejectText, rejectTheme, rejectButtonVisible)","__accessibleDescriptionRefChanged(_messageNodes, accessibleDescriptionRef)"]}constructor(){super(),this.__cancel=this.__cancel.bind(this),this.__confirm=this.__confirm.bind(this),this.__reject=this.__reject.bind(this)}connectedCallback(){super.connectedCallback(),this.__restoreOpened&&(this.opened=!0)}disconnectedCallback(){super.disconnectedCallback(),setTimeout(()=>{this.isConnected||(this.__restoreOpened=this.opened,this.opened=!1)})}ready(){super.ready(),this.role="alertdialog",this.setAttribute("aria-modal","true"),this.setAttribute("tabindex","0"),this._headerController=new P(this,"header","h3",{initializer:e=>{this._headerNode=e}}),this.addController(this._headerController),this._messageController=new P(this,"","div",{multiple:!0,observe:!1,initializer:e=>{this._messageNodes=[...this._messageNodes,e]}}),this.addController(this._messageController),this._cancelController=new P(this,"cancel-button","vaadin-button",{initializer:e=>{this.__setupSlottedButton("cancel",e)}}),this.addController(this._cancelController),this._rejectController=new P(this,"reject-button","vaadin-button",{initializer:e=>{this.__setupSlottedButton("reject",e)}}),this.addController(this._rejectController),this._confirmController=new P(this,"confirm-button","vaadin-button",{initializer:e=>{this.__setupSlottedButton("confirm",e)}}),this.addController(this._confirmController),this._overlayElement=this.$.overlay}updated(e){super.updated(e),e.has("header")&&(this.ariaLabel=this.header||"confirmation")}__onDialogOpened(){this._confirmButton&&this._confirmButton.focus()}__onDialogClosed(){this.dispatchEvent(new CustomEvent("closed"))}__accessibleDescriptionRefChanged(e,t){if(e){if(t)this.removeAttribute("aria-description"),A1(this,"aria-describedby",{newId:t,oldId:this.__oldAccessibleDescriptionRef,fromUser:!0});else{this.removeAttribute("aria-describedby");let H=e.map(r=>r.textContent.trim()).join(" ");this.setAttribute("aria-description",H)}this.__oldAccessibleDescriptionRef=t}}__setupSlottedButton(e,t){let H=`_${e}Button`,r=`__${e}`;this[H]&&this[H]!==t&&this[H].remove(),t.addEventListener("click",this[r]),this[H]=t}__updateCancelButton(e,t,H,r){e&&(e===this._cancelController.defaultNode&&(e.textContent=t,e.setAttribute("theme",H)),e.toggleAttribute("hidden",!r))}__updateConfirmButton(e,t,H){e&&e===this._confirmController.defaultNode&&(e.textContent=t,e.setAttribute("theme",H))}__updateHeaderNode(e,t){e&&e===this._headerController.defaultNode&&(e.textContent=t)}__updateMessageNodes(e,t){if(e?.length>0){let H=e.find(r=>r===this._messageController.defaultNode);H&&(H.textContent=t)}}__updateRejectButton(e,t,H,r){e&&(e===this._rejectController.defaultNode&&(e.textContent=t,e.setAttribute("theme",H)),e.toggleAttribute("hidden",!r))}_onOverlayEscapePress(e){this.noCloseOnEsc?e.preventDefault():this.__cancel()}_onOverlayOutsideClick(e){e.preventDefault()}__confirm(){this.dispatchEvent(new CustomEvent("confirm")),this.opened=!1}__cancel(){this.dispatchEvent(new CustomEvent("cancel")),this.opened=!1}__reject(){this.dispatchEvent(new CustomEvent("reject")),this.opened=!1}};var D3=class extends D7(R(I2(_(v)))){static get is(){return"vaadin-confirm-dialog"}static get styles(){return h`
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
    `}render(){return M`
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
    `}_onOpenedChanged(C){this.opened=C.detail.value}};S(D3);var $7=(V="vaadin-details-summary")=>h`
  :host {
    align-items: center;
    background: var(--${u(V)}-background, transparent);
    background-origin: border-box;
    border: var(--${u(V)}-border-width, 0) solid
      var(--${u(V)}-border-color, var(--vaadin-border-color-secondary));
    border-radius: var(--${u(V)}-border-radius, var(--vaadin-radius-m));
    box-sizing: border-box;
    color: var(--${u(V)}-text-color, var(--vaadin-text-color));
    cursor: var(--vaadin-clickable-cursor);
    display: flex;
    font-size: var(--${u(V)}-font-size, inherit);
    font-weight: var(--${u(V)}-font-weight, 500);
    gap: var(--${u(V)}-gap, 0 var(--vaadin-gap-s));
    height: var(--${u(V)}-height, auto);
    outline: calc(var(--vaadin-focus-ring-width) * var(--_focus-ring, 0)) solid var(--vaadin-focus-ring-color);
    outline-offset: 1px;
    padding: var(
      --${u(V)}-padding,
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
`;var $3=class extends U1(I(b(_(w(v))))){static get is(){return"vaadin-details-summary"}static get styles(){return $7()}static get lumoInjector(){return{...super.lumoInjector,includeBaseStyles:!0}}static get properties(){return{opened:{type:Boolean,reflectToAttribute:!0}}}render(){return M`
      <span part="toggle" aria-hidden="true"></span>
      <div part="content"><slot></slot></div>
    `}};S($3);var h5=class extends q{static generateId(C){return super.generateId(C,"content")}constructor(C){super(C,"",null,{multiple:!0})}};var N7=V=>class extends V{static get properties(){return{opened:{type:Boolean,value:!1,reflectToAttribute:!0,notify:!0},_contentElements:{type:Array}}}static get observers(){return["_openedOrContentChanged(opened, _contentElements)"]}constructor(){super(),this._contentController=new h5(this),this._contentController.addEventListener("slot-content-changed",e=>{let t=e.target.nodes||[];this._contentElements=t.filter(H=>H.parentNode===this)})}ready(){super.ready(),this.addController(this._contentController),this.addEventListener("click",({target:e})=>{if(this.disabled||e.localName==="a")return;let t=this.focusElement;t&&(e===t||t.contains(e))&&(this.opened=!this.opened)})}_openedOrContentChanged(e,t){t&&t.forEach(H=>{H.setAttribute("aria-hidden",e?"false":"true")})}};var u5=class extends q{constructor(C,e){super(C,"summary",e)}initSingle(){super.initSingle(),this.node&&this.node===this.defaultNode&&this.__notifyChange(this.node)}setSummary(C){this.summary=C,this.getSlotChild()||this.restoreDefaultNode(),this.node===this.defaultNode&&this.updateDefaultNode(this.node)}restoreDefaultNode(){let{summary:C}=this;C&&C.trim()!==""&&this.attachDefaultNode()}updateDefaultNode(C){C&&(C.textContent=this.summary),super.updateDefaultNode(C)}};var z7=V=>class extends N7(l1(p1(V))){static get properties(){return{summary:{type:String,observer:"_summaryChanged"}}}static get observers(){return["__updateAriaControls(focusElement, _contentElements)","__updateAriaExpanded(focusElement, opened)"]}static get delegateProps(){return["disabled","opened","_theme"]}constructor(){super(),this._summaryController=new u5(this,"vaadin-details-summary"),this._summaryController.addEventListener("slot-content-changed",e=>{let{node:t}=e.target;this._setFocusElement(t),this.stateTarget=t,this._tooltipController.setTarget(t)}),this._tooltipController=new D(this),this._tooltipController.setPosition("bottom-start")}ready(){super.ready(),this.addController(this._summaryController),this.addController(this._tooltipController)}_delegateProperty(e,t){if(this.stateTarget){if(e==="_theme"){this._delegateAttribute("theme",t);return}super._delegateProperty(e,t)}}_setAriaDisabled(){}_summaryChanged(e){this._summaryController.setSummary(e)}__updateAriaControls(e,t){if(e&&t){let H=t[0];H?.id?e.setAttribute("aria-controls",H.id):e.removeAttribute("aria-controls")}}__updateAriaExpanded(e,t){e&&e.setAttribute("aria-expanded",t?"true":"false")}};var N3=class extends z7(R(b(_(w(v))))){static get is(){return"vaadin-details"}static get styles(){return h`
      :host {
        display: block;
      }

      :host([hidden]),
      :host(:not([opened])) [part='content'] {
        display: none !important;
      }
    `}static get lumoInjector(){return{...super.lumoInjector,includeBaseStyles:!0}}render(){return M`
      <slot name="summary"></slot>

      <div part="content">
        <slot></slot>
      </div>

      <slot name="tooltip"></slot>
    `}};S(N3);function j(V){return V.__cells||Array.from(V.querySelectorAll('[part~="cell"]:not([part~="details-cell"])'))}function U(V,C){[...V.children].forEach(C)}function a1(V,C){j(V).forEach(C),V.__detailsCell&&C(V.__detailsCell)}function W7(V,C,e){let t=1;V.forEach(H=>{t%10===0&&(t+=1),H._order=e+t*C,t+=1})}function h2(V,C,e){switch(typeof e){case"boolean":V.toggleAttribute(C,e);break;case"string":V.setAttribute(C,e);break;default:V.removeAttribute(C);break}}function O(V,C,e){V.classList.toggle(C,e||e===""),V.part.toggle(C,e||e===""),V.part.length===0&&V.removeAttribute("part")}function m2(V,C,e){V.forEach(t=>{O(t,C,e)})}function m1(V,C){let e=j(V);Object.entries(C).forEach(([t,H])=>{h2(V,t,H);let r=`${t}-row`;O(V,r,H),m2(e,`${r}-cell`,H)})}function z3(V,C){let e=j(V);Object.entries(C).forEach(([t,H])=>{let r=V.getAttribute(t);if(h2(V,t,H),r){let i=`${t}-${r}-row`;O(V,i,!1),m2(e,`${i}-cell`,!1)}if(H){let i=`${t}-${H}-row`;O(V,i,H),m2(e,`${i}-cell`,H)}})}function n1(V,C,e,t,H){h2(V,C,e),H&&O(V,H,!1),O(V,t||`${C}-cell`,e)}function U7(V){return j(V).find(C=>C._content.querySelector("vaadin-grid-tree-toggle"))}var X1=class V{constructor(C,e){this.__host=C,this.__callback=e,this.__currentSlots=[],this.__onMutation=this.__onMutation.bind(this),this.__observer=new MutationObserver(this.__onMutation),this.__observer.observe(C,{childList:!0}),this.__initialCallDebouncer=g.debounce(this.__initialCallDebouncer,E,()=>this.__onMutation())}disconnect(){this.__observer.disconnect(),this.__initialCallDebouncer.cancel(),this.__toggleSlotChangeListeners(!1)}flush(){this.__onMutation()}__toggleSlotChangeListeners(C){this.__currentSlots.forEach(e=>{C?e.addEventListener("slotchange",this.__onMutation):e.removeEventListener("slotchange",this.__onMutation)})}__onMutation(){let C=!this.__currentColumns;this.__currentColumns||=[];let e=V.getColumns(this.__host),t=e.filter(L=>!this.__currentColumns.includes(L)),H=this.__currentColumns.filter(L=>!e.includes(L)),r=this.__currentColumns.some((L,o)=>L!==e[o]);this.__currentColumns=e,this.__toggleSlotChangeListeners(!1),this.__currentSlots=[...this.__host.children].filter(L=>L instanceof HTMLSlotElement),this.__toggleSlotChangeListeners(!0),(C||t.length||H.length||r)&&this.__callback(t,H)}static __isColumnElement(C){return C.nodeType===Node.ELEMENT_NODE&&/\bcolumn\b/u.test(C.localName)}static getColumns(C){let e=[],t=C._isColumnElement||V.__isColumnElement;return[...C.children].forEach(H=>{t(H)?e.push(H):H instanceof HTMLSlotElement&&[...H.assignedElements({flatten:!0})].filter(r=>t(r)).forEach(r=>e.push(r))}),e}};var G7=V=>class extends V{static get properties(){return{resizable:{type:Boolean,sync:!0,value(){if(this.localName==="vaadin-grid-column-group")return;let e=this.parentNode;return e?.localName==="vaadin-grid-column-group"&&e.resizable||!1}},frozen:{type:Boolean,value:!1,sync:!0},frozenToEnd:{type:Boolean,value:!1,sync:!0},rowHeader:{type:Boolean,value:!1,sync:!0},hidden:{type:Boolean,value:!1,sync:!0},header:{type:String,sync:!0},textAlign:{type:String,sync:!0},headerPartName:{type:String,sync:!0},footerPartName:{type:String,sync:!0},_lastFrozen:{type:Boolean,value:!1,sync:!0},_bodyContentHidden:{type:Boolean,value:!1,sync:!0},_firstFrozenToEnd:{type:Boolean,value:!1,sync:!0},_order:{type:Number,sync:!0},_reorderStatus:{type:Boolean,sync:!0},_emptyCells:Array,_headerCell:{type:Object,sync:!0},_footerCell:{type:Object,sync:!0},_grid:Object,__initialized:{type:Boolean,value:!0},headerRenderer:{type:Function,sync:!0},_headerRenderer:{type:Function,computed:"_computeHeaderRenderer(headerRenderer, header, __initialized)"},footerRenderer:{type:Function,sync:!0},_footerRenderer:{type:Function,computed:"_computeFooterRenderer(footerRenderer, __initialized)"},__gridColumnElement:{type:Boolean,value:!0}}}static get observers(){return["_widthChanged(width, _headerCell, _footerCell, _cells)","_frozenChanged(frozen, _headerCell, _footerCell, _cells)","_frozenToEndChanged(frozenToEnd, _headerCell, _footerCell, _cells)","_flexGrowChanged(flexGrow, _headerCell, _footerCell, _cells)","_textAlignChanged(textAlign, _cells, _headerCell, _footerCell)","_lastFrozenChanged(_lastFrozen)","_firstFrozenToEndChanged(_firstFrozenToEnd)","_onRendererOrBindingChanged(_renderer, _cells, _bodyContentHidden, path)","_onHeaderRendererOrBindingChanged(_headerRenderer, _headerCell, path, header)","_onFooterRendererOrBindingChanged(_footerRenderer, _footerCell)","_resizableChanged(resizable, _headerCell)","_reorderStatusChanged(_reorderStatus, _headerCell, _footerCell, _cells)","_hiddenChanged(hidden, _headerCell, _footerCell, _cells)","_rowHeaderChanged(rowHeader, _cells)","__headerFooterPartNameChanged(_headerCell, _footerCell, headerPartName, footerPartName)"]}get _grid(){return this._gridValue||(this._gridValue=this._findHostGrid()),this._gridValue}get _allCells(){return[].concat(this._cells||[]).concat(this._emptyCells||[]).concat(this._headerCell).concat(this._footerCell).filter(e=>e)}connectedCallback(){super.connectedCallback(),requestAnimationFrame(()=>{this._grid&&this._allCells.forEach(e=>{e._content.parentNode||this._grid.appendChild(e._content)})})}disconnectedCallback(){super.disconnectedCallback(),requestAnimationFrame(()=>{this._grid||this._allCells.forEach(e=>{e._content.parentNode&&e._content.parentNode.removeChild(e._content)})}),this._gridValue=void 0}_findHostGrid(){let e=this;for(;e&&!/^vaadin.*grid(-pro)?$/u.test(e.localName);)e=e.assignedSlot?e.assignedSlot.parentNode:e.parentNode;return e||void 0}_renderHeaderAndFooter(){this._renderHeaderCellContent(this._headerRenderer,this._headerCell),this._renderFooterCellContent(this._footerRenderer,this._footerCell)}_flexGrowChanged(e){this.parentElement&&this.parentElement._columnPropChanged&&this.parentElement._columnPropChanged("flexGrow"),this._allCells.forEach(t=>{t.style.flexGrow=e})}_widthChanged(e){this.parentElement&&this.parentElement._columnPropChanged&&this.parentElement._columnPropChanged("width"),this._allCells.forEach(t=>{t.style.width=e})}_frozenChanged(e){this.parentElement&&this.parentElement._columnPropChanged&&this.parentElement._columnPropChanged("frozen",e),this._allCells.forEach(t=>{n1(t,"frozen",e)}),this._grid&&this._grid._frozenCellsChanged&&this._grid._frozenCellsChanged()}_frozenToEndChanged(e){this.parentElement&&this.parentElement._columnPropChanged&&this.parentElement._columnPropChanged("frozenToEnd",e),this._allCells.forEach(t=>{this._grid&&t.parentElement===this._grid.$.sizer||n1(t,"frozen-to-end",e)}),this._grid&&this._grid._frozenCellsChanged&&this._grid._frozenCellsChanged()}_lastFrozenChanged(e){this._allCells.forEach(t=>{n1(t,"last-frozen",e)}),this.parentElement&&this.parentElement._columnPropChanged&&(this.parentElement._lastFrozen=e)}_firstFrozenToEndChanged(e){this._allCells.forEach(t=>{this._grid&&t.parentElement===this._grid.$.sizer||n1(t,"first-frozen-to-end",e)}),this.parentElement&&this.parentElement._columnPropChanged&&(this.parentElement._firstFrozenToEnd=e)}_rowHeaderChanged(e,t){t&&t.forEach(H=>{H.setAttribute("role",e?"rowheader":"gridcell")})}_generateHeader(e){return e.substr(e.lastIndexOf(".")+1).replace(/([A-Z])/gu,"-$1").toLowerCase().replace(/-/gu," ").replace(/^./u,t=>t.toUpperCase())}_reorderStatusChanged(e){let t=this.__previousReorderStatus,H=t?`reorder-${t}-cell`:"",r=`reorder-${e}-cell`;this._allCells.forEach(i=>{n1(i,"reorder-status",e,r,H)}),this.__previousReorderStatus=e}_resizableChanged(e,t){e===void 0||t===void 0||t&&[t].concat(this._emptyCells).forEach(H=>{if(H){let r=H.querySelector('[part~="resize-handle"]');if(r&&H.removeChild(r),e){let i=document.createElement("div");O(i,"resize-handle",!0),H.appendChild(i)}}})}_textAlignChanged(e){if(!(e===void 0||this._grid===void 0)){if(["start","end","center"].indexOf(e)===-1){console.warn('textAlign can only be set as "start", "end" or "center"');return}this._allCells.forEach(t=>{t._content.style.textAlign=e})}}_hiddenChanged(e){this.parentElement&&this.parentElement._columnPropChanged&&this.parentElement._columnPropChanged("hidden",e),!!e!=!!this._previousHidden&&this._grid&&(e===!0&&this._allCells.forEach(t=>{t._content.parentNode&&t._content.parentNode.removeChild(t._content)}),this._grid._debouncerHiddenChanged=g.debounce(this._grid._debouncerHiddenChanged,K,()=>{this._grid&&this._grid._renderColumnTree&&this._grid._renderColumnTree(this._grid._columnTree)}),this._grid._debounceUpdateFrozenColumn&&this._grid._debounceUpdateFrozenColumn(),this._grid._resetKeyboardNavigation&&this._grid._resetKeyboardNavigation()),this._previousHidden=e}_runRenderer(e,t,H){let r=H?.item&&!t.parentElement.hidden;if(!(r||e===this._headerRenderer||e===this._footerRenderer))return;let L=[t._content,this];r&&L.push(H),e.apply(this,L)}__renderCellsContent(e,t){this.hidden||!this._grid||t.forEach(H=>{if(!H.parentElement)return;let r=this._grid.__getRowModel(H.parentElement);e&&(H._renderer!==e&&this._clearCellContent(H),H._renderer=e,this._runRenderer(e,H,r))})}_clearCellContent(e){e._content.innerHTML="",delete e._content._$litPart$}_renderHeaderCellContent(e,t){!t||!e||(this.__renderCellsContent(e,[t]),this._grid&&t.parentElement&&this._grid.__debounceUpdateHeaderFooterRowVisibility(t.parentElement))}_onHeaderRendererOrBindingChanged(e,t,...H){this._renderHeaderCellContent(e,t)}__headerFooterPartNameChanged(e,t,H,r){[{cell:e,partName:H},{cell:t,partName:r}].forEach(({cell:i,partName:L})=>{if(i){let o=i.__customParts||[];i.part.remove(...o),i.__customParts=L?L.trim().split(" "):[],i.part.add(...i.__customParts)}})}_renderBodyCellsContent(e,t){!t||!e||this.__renderCellsContent(e,t)}_onRendererOrBindingChanged(e,t,...H){this._renderBodyCellsContent(e,t)}_renderFooterCellContent(e,t){!t||!e||(this.__renderCellsContent(e,[t]),this._grid&&t.parentElement&&this._grid.__debounceUpdateHeaderFooterRowVisibility(t.parentElement))}_onFooterRendererOrBindingChanged(e,t){this._renderFooterCellContent(e,t)}__setTextContent(e,t){e.textContent!==t&&(e.textContent=t)}__textHeaderRenderer(){this.__setTextContent(this._headerCell._content,this.header)}_defaultHeaderRenderer(){this.path&&this.__setTextContent(this._headerCell._content,this._generateHeader(this.path))}_defaultRenderer(e,t,{item:H}){this.path&&this.__setTextContent(e,w1(this.path,H))}_defaultFooterRenderer(){}_computeHeaderRenderer(e,t){return e||(t!=null?this.__textHeaderRenderer:this._defaultHeaderRenderer)}_computeRenderer(e){return e||this._defaultRenderer}_computeFooterRenderer(e){return e||this._defaultFooterRenderer}},j7=V=>class extends G7(I(V)){static get properties(){return{width:{type:String,value:"100px",sync:!0},flexGrow:{type:Number,value:1,sync:!0},renderer:{type:Function,sync:!0},_renderer:{type:Function,computed:"_computeRenderer(renderer, __initialized)"},path:{type:String,sync:!0},autoWidth:{type:Boolean,value:!1},_focusButtonMode:{type:Boolean,value:!1},_cells:{type:Array,sync:!0}}}};var W3=class extends j7(_(v)){static get is(){return"vaadin-grid-column"}};S(W3);var q7=h`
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
`;var K7=navigator.userAgent.match(/iP(?:hone|ad;(?: U;)? CPU) OS (\d+)/u),_6=K7&&K7[1]>=8,Q7=3,J7={_ratio:.5,_scrollerPaddingTop:0,_scrollPosition:0,_physicalSize:0,_physicalAverage:0,_physicalAverageCount:0,_physicalTop:0,_virtualCount:0,_estScrollHeight:0,_scrollHeight:0,_viewportHeight:0,_viewportWidth:0,_physicalItems:null,_physicalSizes:null,_firstVisibleIndexVal:null,_lastVisibleIndexVal:null,_maxPages:2,_templateCost:0,get _physicalBottom(){return this._physicalTop+this._physicalSize},get _scrollBottom(){return this._scrollPosition+this._viewportHeight},get _virtualEnd(){return this._virtualStart+this._physicalCount-1},get _hiddenContentSize(){return this._physicalSize-this._viewportHeight},get _maxScrollTop(){return this._estScrollHeight-this._viewportHeight+this._scrollOffset},get _maxVirtualStart(){let V=this._virtualCount;return Math.max(0,V-this._physicalCount)},get _virtualStart(){return this._virtualStartVal||0},set _virtualStart(V){V=this._clamp(V,0,this._maxVirtualStart),this._virtualStartVal=V},get _physicalStart(){return this._physicalStartVal||0},set _physicalStart(V){V%=this._physicalCount,V<0&&(V=this._physicalCount+V),this._physicalStartVal=V},get _physicalEnd(){return(this._physicalStart+this._physicalCount-1)%this._physicalCount},get _physicalCount(){return this._physicalCountVal||0},set _physicalCount(V){this._physicalCountVal=V},get _optPhysicalSize(){return this._viewportHeight===0?1/0:this._viewportHeight*this._maxPages},get _isVisible(){return!!(this.offsetWidth||this.offsetHeight)},get firstVisibleIndex(){let V=this._firstVisibleIndexVal;if(V==null){let C=this._physicalTop+this._scrollOffset;V=this._iterateItems((e,t)=>{if(C+=this._getPhysicalSizeIncrement(e),C>this._scrollPosition)return t})||0,this._firstVisibleIndexVal=V}return V},get lastVisibleIndex(){let V=this._lastVisibleIndexVal;if(V==null){let C=this._physicalTop+this._scrollOffset;this._iterateItems((e,t)=>{C<this._scrollBottom&&(V=t),C+=this._getPhysicalSizeIncrement(e)}),this._lastVisibleIndexVal=V}return V},get _scrollOffset(){return this._scrollerPaddingTop+this.scrollOffset},_scrollHandler(){let V=Math.max(0,Math.min(this._maxScrollTop,this._scrollTop)),C=V-this._scrollPosition,e=C>=0;if(this._scrollPosition=V,this._firstVisibleIndexVal=null,this._lastVisibleIndexVal=null,Math.abs(C)>this._physicalSize&&this._physicalSize>0){C-=this._scrollOffset;let t=Math.round(C/this._physicalAverage);this._virtualStart+=t,this._physicalStart+=t,this._physicalTop=Math.min(Math.floor(this._virtualStart)*this._physicalAverage,this._scrollPosition),this._update()}else if(this._physicalCount>0){let t=this._getReusables(e);e?(this._physicalTop=t.physicalTop,this._virtualStart+=t.indexes.length,this._physicalStart+=t.indexes.length):(this._virtualStart-=t.indexes.length,this._physicalStart-=t.indexes.length),this._update(t.indexes,e?null:t.indexes),this._debounce("_increasePoolIfNeeded",this._increasePoolIfNeeded.bind(this,0),E)}},_getReusables(V){let C,e,t,H=[],r=this._hiddenContentSize*this._ratio,i=this._virtualStart,L=this._virtualEnd,o=this._physicalCount,n=this._physicalTop+this._scrollOffset,s=this._physicalBottom+this._scrollOffset,a=this._scrollPosition,d=this._scrollBottom;for(V?(C=this._physicalStart,e=a-n):(C=this._physicalEnd,e=s-d);t=this._getPhysicalSizeIncrement(C),e-=t,!(H.length>=o||e<=r);)if(V){if(L+H.length+1>=this._virtualCount||n+t>=a-this._scrollOffset)break;H.push(C),n+=t,C=(C+1)%o}else{if(i-H.length<=0||n+this._physicalSize-t<=d)break;H.push(C),n-=t,C=C===0?o-1:C-1}return{indexes:H,physicalTop:n-this._scrollOffset}},_update(V,C){if(!(V&&V.length===0||this._physicalCount===0)){if(this._assignModels(V),this._updateMetrics(V),C)for(;C.length;){let e=C.pop();this._physicalTop-=this._getPhysicalSizeIncrement(e)}this._positionItems(),this._updateScrollerSize()}},_isClientFull(){return this._scrollBottom!==0&&this._physicalBottom-1>=this._scrollBottom&&this._physicalTop<=this._scrollPosition},_increasePoolIfNeeded(V){let e=this._clamp(this._physicalCount+V,Q7,this._virtualCount-this._virtualStart)-this._physicalCount,t=Math.round(this._physicalCount*.5);if(!(e<0)){if(e>0){let H=window.performance.now();[].push.apply(this._physicalItems,this._createPool(e));for(let r=0;r<e;r++)this._physicalSizes.push(0);this._physicalCount+=e,this._physicalStart>this._physicalEnd&&this._isIndexRendered(this._focusedVirtualIndex)&&this._getPhysicalIndex(this._focusedVirtualIndex)<this._physicalEnd&&(this._physicalStart+=e),this._update(),this._templateCost=(window.performance.now()-H)/e,t=Math.round(this._physicalCount*.5)}this._virtualEnd>=this._virtualCount-1||t===0||(this._isClientFull()?this._physicalSize<this._optPhysicalSize&&this._debounce("_increasePoolIfNeeded",this._increasePoolIfNeeded.bind(this,this._clamp(Math.round(50/this._templateCost),1,t)),U2):this._debounce("_increasePoolIfNeeded",this._increasePoolIfNeeded.bind(this,t),E))}},_render(){if(!(!this.isAttached||!this._isVisible))if(this._physicalCount!==0){let V=this._getReusables(!0);this._physicalTop=V.physicalTop,this._virtualStart+=V.indexes.length,this._physicalStart+=V.indexes.length,this._update(V.indexes),this._update(),this._increasePoolIfNeeded(0)}else this._virtualCount>0&&(this.updateViewportBoundaries(),this._increasePoolIfNeeded(Q7))},_itemsChanged(V){V.path==="items"&&(this._virtualStart=0,this._physicalTop=0,this._virtualCount=this.items?this.items.length:0,this._physicalIndexForKey={},this._firstVisibleIndexVal=null,this._lastVisibleIndexVal=null,this._physicalItems||(this._physicalItems=[]),this._physicalSizes||(this._physicalSizes=[]),this._physicalStart=0,this._scrollTop>this._scrollOffset&&this._resetScrollPosition(0),this._debounce("_render",this._render,K))},_iterateItems(V,C){let e,t,H,r;if(arguments.length===2&&C){for(r=0;r<C.length;r++)if(e=C[r],t=this._computeVidx(e),(H=V.call(this,e,t))!=null)return H}else{for(e=this._physicalStart,t=this._virtualStart;e<this._physicalCount;e++,t++)if((H=V.call(this,e,t))!=null)return H;for(e=0;e<this._physicalStart;e++,t++)if((H=V.call(this,e,t))!=null)return H}},_computeVidx(V){return V>=this._physicalStart?this._virtualStart+(V-this._physicalStart):this._virtualStart+(this._physicalCount-this._physicalStart)+V},_positionItems(){this._adjustScrollPosition();let V=this._physicalTop;this._iterateItems(C=>{this.translate3d(0,`${V}px`,0,this._physicalItems[C]),V+=this._physicalSizes[C]})},_getPhysicalSizeIncrement(V){return this._physicalSizes[V]},_adjustScrollPosition(){let V=this._virtualStart===0?this._physicalTop:Math.min(this._scrollPosition+this._physicalTop,0);if(V!==0){this._physicalTop-=V;let C=this._scrollPosition;!_6&&C>0&&this._resetScrollPosition(C-V)}},_resetScrollPosition(V){this.scrollTarget&&V>=0&&(this._scrollTop=V,this._scrollPosition=this._scrollTop)},_updateScrollerSize(V){let C=this._physicalBottom+Math.max(this._virtualCount-this._physicalCount-this._virtualStart,0)*this._physicalAverage;this._estScrollHeight=C,(V||this._scrollHeight===0||this._scrollPosition>=C-this._physicalSize||Math.abs(C-this._scrollHeight)>=this._viewportHeight)&&(this.$.items.style.height=`${C}px`,this._scrollHeight=C)},scrollToIndex(V){if(typeof V!="number"||V<0||V>this.items.length-1||(b1(),this._physicalCount===0))return;V=this._clamp(V,0,this._virtualCount-1),(!this._isIndexRendered(V)||V>=this._maxVirtualStart)&&(this._virtualStart=V-1),this._assignModels(),this._updateMetrics(),this._physicalTop=this._virtualStart*this._physicalAverage;let C=this._physicalStart,e=this._virtualStart,t=0,H=this._hiddenContentSize;for(;e<V&&t<=H;)t+=this._getPhysicalSizeIncrement(C),C=(C+1)%this._physicalCount,e+=1;this._updateScrollerSize(!0),this._positionItems(),this._resetScrollPosition(this._physicalTop+this._scrollOffset+t),this._increasePoolIfNeeded(0),this._firstVisibleIndexVal=null,this._lastVisibleIndexVal=null},_resetAverage(){this._physicalAverage=0,this._physicalAverageCount=0},_resizeHandler(){this._debounce("_render",()=>{this._firstVisibleIndexVal=null,this._lastVisibleIndexVal=null,this._isVisible?(this.updateViewportBoundaries(),this.toggleScrollListener(!0),this._resetAverage(),this._render()):this.toggleScrollListener(!1)},K)},_isIndexRendered(V){return V>=this._virtualStart&&V<=this._virtualEnd},_getPhysicalIndex(V){return(this._physicalStart+(V-this._virtualStart))%this._physicalCount},_clamp(V,C,e){return Math.min(e,Math.max(C,V))},_debounce(V,C,e){this._debouncers||(this._debouncers={}),this._debouncers[V]=g.debounce(this._debouncers[V],e,C.bind(this)),G2(this._debouncers[V])}};var y6=1e5,U3=1e3,u2=class{constructor({createElements:C,updateElement:e,scrollTarget:t,scrollContainer:H,reorderElements:r,elementsContainer:i,__disableHeightPlaceholder:L}){this.isAttached=!0,this._vidxOffset=0,this.createElements=C,this.updateElement=e,this.scrollTarget=t,this.scrollContainer=H,this.reorderElements=r,this.elementsContainer=i||H,this.__disableHeightPlaceholder=L??!1,this._maxPages=1.3,this.__placeholderHeight=200,this.__elementHeightQueue=Array(10),this.timeouts={SCROLL_REORDER:500,PREVENT_OVERSCROLL:500,FIX_INVALID_ITEM_POSITIONING:100},this.__resizeObserver=new ResizeObserver(()=>this._resizeHandler()),getComputedStyle(this.scrollTarget).overflow==="visible"&&(this.scrollTarget.style.overflow="auto"),getComputedStyle(this.scrollContainer).position==="static"&&(this.scrollContainer.style.position="relative"),this.__resizeObserver.observe(this.scrollTarget),this.scrollTarget.addEventListener("scroll",()=>this._scrollHandler()),new ResizeObserver(([{contentRect:n}])=>{let s=n.width===0&&n.height===0;!s&&this.__scrollTargetHidden&&this.scrollTarget.scrollTop!==this._scrollPosition&&(this.scrollTarget.scrollTop=this._scrollPosition),this.__scrollTargetHidden=s}).observe(this.scrollTarget),this.scrollTarget.addEventListener("virtualizer-element-focused",n=>this.__onElementFocused(n)),this.elementsContainer.addEventListener("focusin",()=>{this.scrollTarget.dispatchEvent(new CustomEvent("virtualizer-element-focused",{detail:{element:this.__getFocusedElement()}}))}),this.reorderElements&&(this.scrollTarget.addEventListener("mousedown",n=>{n.target===this.scrollTarget&&(this.__mouseDown=!0)}),this.scrollTarget.addEventListener("mouseup",()=>{this.__mouseDown=!1,this.__pendingReorder&&this.__reorderElements()}))}get scrollOffset(){return 0}get adjustedFirstVisibleIndex(){return this.firstVisibleIndex+this._vidxOffset}get adjustedLastVisibleIndex(){return this.lastVisibleIndex+this._vidxOffset}get _maxVirtualIndexOffset(){return this.size-this._virtualCount}__hasPlaceholders(){return this.__getVisibleElements().some(C=>C.__virtualizerPlaceholder)}scrollToIndex(C){if(typeof C!="number"||isNaN(C)||this.size===0||!this.scrollTarget.offsetHeight)return;delete this.__pendingScrollToIndex,this._physicalCount<=3&&this.flush(),C=this._clamp(C,0,this.size-1);let e=this.__getVisibleElements().length,t=Math.floor(C/this.size*this._virtualCount);this._virtualCount-t<e?(t=this._virtualCount-(this.size-C),this._vidxOffset=this._maxVirtualIndexOffset):t<e?C<U3?(t=C,this._vidxOffset=0):(t=U3,this._vidxOffset=C-t):this._vidxOffset=C-t,this.__skipNextVirtualIndexAdjust=!0,super.scrollToIndex(t),this.adjustedFirstVisibleIndex!==C&&this._scrollTop<this._maxScrollTop&&!this.grid&&(this._scrollTop-=this.__getIndexScrollOffset(C)||0),this._scrollHandler(),this.__hasPlaceholders()&&(this.__pendingScrollToIndex=C)}flush(){this.scrollTarget.offsetHeight!==0&&(this._resizeHandler(),b1(),this._scrollHandler(),this.__fixInvalidItemPositioningDebouncer&&this.__fixInvalidItemPositioningDebouncer.flush(),this.__scrollReorderDebouncer&&this.__scrollReorderDebouncer.flush(),this.__debouncerWheelAnimationFrame&&this.__debouncerWheelAnimationFrame.flush())}hostConnected(){this.scrollTarget.offsetParent&&this.scrollTarget.scrollTop!==this._scrollPosition&&(this.scrollTarget.scrollTop=this._scrollPosition)}update(C=0,e=this.size-1){let t=[];this.__getVisibleElements().forEach(H=>{H.__virtualIndex>=C&&H.__virtualIndex<=e&&(this.__updateElement(H,H.__virtualIndex,!0),t.push(H))}),this.__afterElementsUpdated(t)}_updateMetrics(C){b1();let e=0,t=0,H=this._physicalAverageCount,r=this._physicalAverage;this._iterateItems((i,L)=>{t+=this._physicalSizes[i];let o=this._physicalSizes[i];this._physicalSizes[i]=Math.ceil(this.__getBorderBoxHeight(this._physicalItems[i])),this._physicalSizes[i]!==o&&(this.__resizeObserver.unobserve(this._physicalItems[i]),this.__resizeObserver.observe(this._physicalItems[i],{box:"border-box"})),e+=this._physicalSizes[i],this._physicalAverageCount+=this._physicalSizes[i]?1:0},C),this._physicalSize=this._physicalSize+e-t,this._physicalAverageCount!==H&&(this._physicalAverage=Math.round((r*H+e)/this._physicalAverageCount))}__getBorderBoxHeight(C){let e=getComputedStyle(C),t=parseFloat(e.height)||0;if(e.boxSizing==="border-box")return t;let H=parseFloat(e.paddingBottom)||0,r=parseFloat(e.paddingTop)||0,i=parseFloat(e.borderBottomWidth)||0,L=parseFloat(e.borderTopWidth)||0;return t+H+r+i+L}__updateElement(C,e,t){C.__virtualizerPlaceholder&&(C.style.paddingTop="",C.style.opacity="",C.__virtualizerPlaceholder=!1),!this.__preventElementUpdates&&(C.__lastUpdatedIndex!==e||t)&&(this.updateElement(C,e),C.__lastUpdatedIndex=e)}__afterElementsUpdated(C){this.__disableHeightPlaceholder||C.forEach(e=>{let t=e.offsetHeight;if(t===0)e.style.paddingTop=`${this.__placeholderHeight}px`,e.style.opacity="0",e.__virtualizerPlaceholder=!0,this.__placeholderClearDebouncer=g.debounce(this.__placeholderClearDebouncer,K,()=>this._resizeHandler());else{this.__elementHeightQueue.push(t),this.__elementHeightQueue.shift();let H=this.__elementHeightQueue.filter(r=>r!==void 0);this.__placeholderHeight=Math.round(H.reduce((r,i)=>r+i,0)/H.length)}}),this.__pendingScrollToIndex!==void 0&&!this.__hasPlaceholders()&&this.scrollToIndex(this.__pendingScrollToIndex)}__getIndexScrollOffset(C){let e=this.__getVisibleElements().find(t=>t.__virtualIndex===C);return e?this.scrollTarget.getBoundingClientRect().top-e.getBoundingClientRect().top:void 0}__restoreScrollOffset(C,e){let t=this.__getIndexScrollOffset(C);e!==void 0&&t!==void 0&&(this._scrollTop+=e-t)}get size(){return this.__size}set size(C){if(C===this.size)return;this.__fixInvalidItemPositioningDebouncer&&this.__fixInvalidItemPositioningDebouncer.cancel(),this._debouncers&&this._debouncers._increasePoolIfNeeded&&this._debouncers._increasePoolIfNeeded.cancel();let e=C>0&&this._scrollTop>0,t,H;e&&(t=this.adjustedFirstVisibleIndex,H=this.__getIndexScrollOffset(t)),this.__size=C,this.__preventElementUpdates=e,this._itemsChanged({path:"items"}),b1(),e&&(t=Math.min(t,C-1),this.scrollToIndex(t),this.__restoreScrollOffset(t,H)),this.__preventElementUpdates=!1,this._isVisible||this._assignModels(),this.elementsContainer.children.length||requestAnimationFrame(()=>this._resizeHandler()),this._updateScrollerSize(!0),this._resizeHandler(),b1(),this._debounce("_update",this._update,E)}get _scrollTop(){return this.scrollTarget.scrollTop}set _scrollTop(C){this.scrollTarget.scrollTop=C}get items(){return{length:Math.min(this.size,y6)}}get offsetHeight(){return this.scrollTarget.offsetHeight}get $(){return{items:this.scrollContainer}}updateViewportBoundaries(){let C=window.getComputedStyle(this.scrollTarget);this._scrollerPaddingTop=this.scrollTarget===this?0:parseInt(C["padding-top"],10),this._isRTL=C.direction==="rtl",this._viewportWidth=this.elementsContainer.offsetWidth,this._viewportHeight=this.scrollTarget.offsetHeight}setAttribute(){}_createPool(C){let e=this.createElements(C),t=document.createDocumentFragment();return e.forEach(H=>{H.style.position="absolute",t.appendChild(H),this.__resizeObserver.observe(H,{box:"border-box"})}),this.elementsContainer.appendChild(t),e}_assignModels(C){let e=[];this._iterateItems((t,H)=>{let r=this._physicalItems[t];r.hidden=H>=this.size,r.hidden?delete r.__lastUpdatedIndex:(r.__virtualIndex=H+(this._vidxOffset||0),this.__updateElement(r,r.__virtualIndex),e.push(r))},C),this.__afterElementsUpdated(e)}_isClientFull(){return setTimeout(()=>{this.__clientFull=!0}),this.__clientFull||super._isClientFull()}translate3d(C,e,t,H){H.style.transform=`translateY(${e})`}toggleScrollListener(){}__getFocusedElement(C=this.__getVisibleElements()){let e=document.activeElement;for(;e?.shadowRoot?.activeElement;)e=e.shadowRoot.activeElement;for(;e&&!C.includes(e);)e=e.assignedSlot||e.parentNode||e.host;return e}__nextFocusableSiblingMissing(C,e){return e.indexOf(C)===e.length-1&&this.size>C.__virtualIndex+1}__previousFocusableSiblingMissing(C,e){return e.indexOf(C)===0&&C.__virtualIndex>0}__onElementFocused(C){if(!this.reorderElements)return;let e=C.detail.element;if(!e)return;let t=this.__getVisibleElements();(this.__previousFocusableSiblingMissing(e,t)||this.__nextFocusableSiblingMissing(e,t))&&this.flush();let H=this.__getVisibleElements();this.__nextFocusableSiblingMissing(e,H)?(this._scrollTop+=Math.ceil(e.getBoundingClientRect().bottom)-Math.floor(this.scrollTarget.getBoundingClientRect().bottom-1),this.flush()):this.__previousFocusableSiblingMissing(e,H)&&(this._scrollTop-=Math.ceil(this.scrollTarget.getBoundingClientRect().top+1)-Math.floor(e.getBoundingClientRect().top),this.flush())}_scrollHandler(){if(this.scrollTarget.offsetHeight===0)return;this._adjustVirtualIndexOffset(this._scrollTop-this._scrollPosition);let C=this._scrollTop-this._scrollPosition;if(super._scrollHandler(),this._physicalCount!==0){let e=C>=0,t=this._getReusables(!e);t.indexes.length&&(this._physicalTop=t.physicalTop,e?(this._virtualStart-=t.indexes.length,this._physicalStart-=t.indexes.length):(this._virtualStart+=t.indexes.length,this._physicalStart+=t.indexes.length),this._resizeHandler())}C&&(this.__fixInvalidItemPositioningDebouncer=g.debounce(this.__fixInvalidItemPositioningDebouncer,F.after(this.timeouts.FIX_INVALID_ITEM_POSITIONING),()=>this.__fixInvalidItemPositioning()),this.__overscrollDebouncer?.isActive()||(this.scrollTarget.style.overscrollBehavior="none"),this.__overscrollDebouncer=g.debounce(this.__overscrollDebouncer,F.after(this.timeouts.PREVENT_OVERSCROLL),()=>{this.scrollTarget.style.overscrollBehavior=null})),this.reorderElements&&(this.__scrollReorderDebouncer=g.debounce(this.__scrollReorderDebouncer,F.after(this.timeouts.SCROLL_REORDER),()=>this.__reorderElements())),this._scrollPosition===0&&this.firstVisibleIndex!==0&&Math.abs(C)>0&&this.scrollToIndex(0)}_resizeHandler(){super._resizeHandler();let C=this.adjustedLastVisibleIndex===this.size-1,e=this._physicalTop-this._scrollPosition;if(C&&e>0){let t=Math.ceil(e/this._physicalAverage);this._virtualStart=Math.max(0,this._virtualStart-t),this._physicalStart=Math.max(0,this._physicalStart-t),super.scrollToIndex(this._virtualCount-1),this.scrollTarget.scrollTop=this.scrollTarget.scrollHeight-this.scrollTarget.clientHeight}}__fixInvalidItemPositioning(){if(!this.scrollTarget.isConnected)return;let C=this._physicalTop>this._scrollTop,e=this._physicalBottom<this._scrollBottom,t=this.adjustedFirstVisibleIndex===0,H=this.adjustedLastVisibleIndex===this.size-1;if(C&&!t||e&&!H){let r=e,i=this._ratio;this._ratio=0,this._scrollPosition=this._scrollTop+(r?-1:1),this._scrollHandler(),this._ratio=i}}_increasePoolIfNeeded(C){if(this._physicalCount>2&&this._physicalAverage>0&&C>0){let t=Math.ceil(this._optPhysicalSize/this._physicalAverage)-this._physicalCount;super._increasePoolIfNeeded(Math.max(C,Math.min(100,t)))}else super._increasePoolIfNeeded(C)}get _optPhysicalSize(){let C=super._optPhysicalSize;return C<=0||this.__hasPlaceholders()?C:C+this.__getItemHeightBuffer()}__getItemHeightBuffer(){if(this._physicalCount===0)return 0;let C=Math.ceil(this._viewportHeight*(this._maxPages-1)/2),e=Math.max(...this._physicalSizes);return e>Math.min(...this._physicalSizes)?Math.max(0,e-C):0}__getVisibleElements(){return Array.from(this.elementsContainer.children).filter(C=>!C.hidden)}__reorderElements(){if(this.__mouseDown){this.__pendingReorder=!0;return}this.__pendingReorder=!1;let C=this._virtualStart+(this._vidxOffset||0),e=this.__getVisibleElements(),t=this.__getFocusedElement(e)||e[0];if(!t)return;let H=t.__virtualIndex-C,r=e.indexOf(t)-H;if(r>0)for(let i=0;i<r;i++)this.elementsContainer.appendChild(e[i]);else if(r<0)for(let i=e.length+r;i<e.length;i++)this.elementsContainer.insertBefore(e[i],e[0]);if(Q1){let{transform:i}=this.scrollTarget.style;this.scrollTarget.style.transform="translateZ(0)",setTimeout(()=>{this.scrollTarget.style.transform=i})}}_adjustVirtualIndexOffset(C){let e=this._maxVirtualIndexOffset;if(this._virtualCount>=this.size)this._vidxOffset=0;else if(this.__skipNextVirtualIndexAdjust)this.__skipNextVirtualIndexAdjust=!1;else if(Math.abs(C)>1e4){let t=this._scrollTop/(this.scrollTarget.scrollHeight-this.scrollTarget.clientHeight);this._vidxOffset=Math.round(t*e)}else{let t=this._vidxOffset,H=U3,r=100,i,L,o=()=>{i=this.adjustedFirstVisibleIndex,L=this.__getIndexScrollOffset(i)};this._scrollTop===0?t!==0&&(o(),this._vidxOffset=0,super.scrollToIndex(0)):this.firstVisibleIndex<H&&this._vidxOffset>0&&(o(),this._vidxOffset-=Math.min(this._vidxOffset,r),super.scrollToIndex(this.firstVisibleIndex+(t-this._vidxOffset))),this._scrollTop>=this._maxScrollTop&&this._maxScrollTop>0?t!==e&&(o(),this._vidxOffset=e,super.scrollToIndex(this._virtualCount-1)):this.firstVisibleIndex>this._virtualCount-H&&this._vidxOffset<e&&(o(),this._vidxOffset+=Math.min(e-this._vidxOffset,r),super.scrollToIndex(this.firstVisibleIndex-(this._vidxOffset-t))),i!==void 0&&this.__restoreScrollOffset(i,L)}}};Object.setPrototypeOf(u2.prototype,J7);var v5=class{constructor(C){this.__adapter=new u2(C)}get firstVisibleIndex(){return this.__adapter.adjustedFirstVisibleIndex}get lastVisibleIndex(){return this.__adapter.adjustedLastVisibleIndex}get size(){return this.__adapter.size}set size(C){this.__adapter.size=C}scrollToIndex(C){this.__adapter.scrollToIndex(C)}update(C=0,e=this.size-1){this.__adapter.update(C,e)}flush(){this.__adapter.flush()}hostConnected(){this.__adapter.hostConnected()}};var X7=V=>class extends V{static get properties(){return{accessibleName:{type:String}}}static get observers(){return["__a11yUpdateGridSize(size, _columnTree, __emptyState)"]}__a11yGetHeaderRowCount(e){return e.filter(t=>t.some(H=>H.headerRenderer||H.path&&H.header!==null||H.header)).length}__a11yGetFooterRowCount(e){return e.filter(t=>t.some(H=>H.footerRenderer)).length}__a11yUpdateGridSize(e,t,H){if(e===void 0||t===void 0)return;let r=this.__a11yGetHeaderRowCount(t),i=this.__a11yGetFooterRowCount(t),o=(H?1:e)+r+i;this.$.table.setAttribute("aria-rowcount",o);let n=t[t.length-1],s=H?1:o&&n?.length||0;this.$.table.setAttribute("aria-colcount",s),this.__a11yUpdateHeaderRows(),this.__a11yUpdateFooterRows()}__a11yUpdateHeaderRows(){U(this.$.header,(e,t)=>{e.setAttribute("aria-rowindex",t+1)})}__a11yUpdateFooterRows(){U(this.$.footer,(e,t)=>{e.setAttribute("aria-rowindex",this.__a11yGetHeaderRowCount(this._columnTree)+this.size+t+1)})}__a11yUpdateRowRowindex(e){e.setAttribute("aria-rowindex",e.index+this.__a11yGetHeaderRowCount(this._columnTree)+1)}__a11yUpdateRowSelected(e,t){e.setAttribute("aria-selected",!!t),a1(e,H=>{H.setAttribute("aria-selected",!!t)})}__a11yUpdateRowExpanded(e){let t=U7(e);this.__isRowExpandable(e)?(e.setAttribute("aria-expanded","false"),t&&t.setAttribute("aria-expanded","false")):this.__isRowCollapsible(e)?(e.setAttribute("aria-expanded","true"),t&&t.setAttribute("aria-expanded","true")):(e.removeAttribute("aria-expanded"),t&&t.removeAttribute("aria-expanded"))}__a11yUpdateRowLevel(e,t){t>0||this.__isRowCollapsible(e)||this.__isRowExpandable(e)?e.setAttribute("aria-level",t+1):e.removeAttribute("aria-level")}__a11ySetRowDetailsCell(e,t){a1(e,H=>{H!==t&&H.setAttribute("aria-controls",t.id)})}__a11yUpdateCellColspan(e,t){e.setAttribute("aria-colspan",Number(t))}__a11yUpdateSorters(){Array.from(this.querySelectorAll("vaadin-grid-sorter")).forEach(e=>{let t=e.parentNode;for(;t&&t.localName!=="vaadin-grid-cell-content";)t=t.parentNode;t?.assignedSlot&&t.assignedSlot.parentNode.setAttribute("aria-sort",{asc:"ascending",desc:"descending"}[String(e.direction)]||"none")})}};var b6=V=>V.offsetParent&&!V.part.contains("body-cell")&&w3(V)&&getComputedStyle(V).visibility!=="hidden",Y7=V=>class extends V{static get properties(){return{activeItem:{type:Object,notify:!0,value:null,sync:!0}}}ready(){super.ready(),this.$.scroller.addEventListener("click",this._onClick.bind(this)),this.addEventListener("cell-activate",this._activateItem.bind(this)),this.addEventListener("row-activate",this._activateItem.bind(this))}_activateItem(e){let t=e.detail.model,H=t?t.item:null;H&&(this.activeItem=this._itemsEqual(this.activeItem,H)?null:H)}_shouldPreventCellActivationOnClick(e){let{cell:t}=this._getGridEventLocation(e);return e.defaultPrevented||e.skipCellActivate||!t||t.part.contains("details-cell")||t===this.$.emptystatecell||t._content.contains(this.getRootNode().activeElement)||this._isFocusable(e.target)||e.target instanceof HTMLLabelElement}_onClick(e){if(this._shouldPreventCellActivationOnClick(e))return;let{cell:t}=this._getGridEventLocation(e);t&&this.dispatchEvent(new CustomEvent("cell-activate",{detail:{model:this.__getRowModel(t.parentElement)}}))}_isFocusable(e){return b6(e)}};function Y1(V,C){return V.split(".").reduce((e,t)=>e[t],C)}function e4(V,C,e){if(e.length===0)return!1;let t=!0;return V.forEach(({path:H})=>{if(!H||H.indexOf(".")===-1)return;let r=H.replace(/\.[^.]*$/u,"");Y1(r,e[0])===void 0&&(console.warn(`Path "${H}" used for ${C} does not exist in all of the items, ${C} is disabled.`),t=!1)}),t}function x5(V){return[void 0,null].indexOf(V)>=0?"":isNaN(V)?V.toString():V}function C4(V,C){return V=x5(V),C=x5(C),V<C?-1:V>C?1:0}function w6(V,C){return V.sort((e,t)=>C.map(H=>H.direction==="asc"?C4(Y1(H.path,e),Y1(H.path,t)):H.direction==="desc"?C4(Y1(H.path,t),Y1(H.path,e)):0).reduce((H,r)=>H!==0?H:r,0))}function O6(V,C){return V.filter(e=>C.every(t=>{let H=x5(Y1(t.path,e)),r=x5(t.value).toString().toLowerCase();return H.toString().toLowerCase().includes(r)}))}var t4=V=>(C,e)=>{let t=V?[...V]:[];C.filters&&e4(C.filters,"filtering",t)&&(t=O6(t,C.filters)),Array.isArray(C.sortOrders)&&C.sortOrders.length&&e4(C.sortOrders,"sorting",t)&&(t=w6(t,C.sortOrders));let H=Math.min(t.length,C.pageSize),r=C.page*H,i=r+H,L=t.slice(r,i);e(L,t.length)};var H4=V=>class extends V{static get properties(){return{items:{type:Array,sync:!0}}}static get observers(){return["__dataProviderOrItemsChanged(dataProvider, items, isAttached, items.*)"]}__setArrayDataProvider(e){let t=t4(this.items,{});t.__items=e,this._arrayDataProvider=t,this.size=e.length,this.dataProvider=t}_onDataProviderPageReceived(){super._onDataProviderPageReceived(),this._arrayDataProvider&&(this.size=this._flatSize)}__dataProviderOrItemsChanged(e,t,H){H&&(this._arrayDataProvider?e!==this._arrayDataProvider?(this._arrayDataProvider=void 0,this.items=void 0):t?this._arrayDataProvider.__items===t?this.clearCache():this.__setArrayDataProvider(t):(this._arrayDataProvider=void 0,this.dataProvider=void 0,this.size=0,this.clearCache()):t&&this.__setArrayDataProvider(t))}};var V4=V=>class extends V{static get properties(){return{__pendingRecalculateColumnWidths:{type:Boolean,value:!0}}}static get observers(){return["__dataProviderChangedAutoWidth(dataProvider)","__columnTreeChangedAutoWidth(_columnTree)","__flatSizeChangedAutoWidth(_flatSize)"]}updated(C){super.updated(C),C.has("__hostVisible")&&!C.get("__hostVisible")&&this.__tryToRecalculateColumnWidthsIfPending()}__dataProviderChangedAutoWidth(C){this.__hasHadRenderedRowsForColumnWidthCalculation||this.recalculateColumnWidths()}__columnTreeChangedAutoWidth(C){queueMicrotask(()=>this.recalculateColumnWidths())}__flatSizeChangedAutoWidth(C){requestAnimationFrame(()=>{C&&!this.__hasHadRenderedRowsForColumnWidthCalculation?this.recalculateColumnWidths():this.__tryToRecalculateColumnWidthsIfPending()})}_onDataProviderPageLoaded(){super._onDataProviderPageLoaded(),this.__tryToRecalculateColumnWidthsIfPending()}_updateFrozenColumn(){super._updateFrozenColumn(),this.__tryToRecalculateColumnWidthsIfPending()}__getIntrinsicWidth(C){return this.__intrinsicWidthCache.has(C)||this.__calculateAndCacheIntrinsicWidths([C]),this.__intrinsicWidthCache.get(C)}__getDistributedWidth(C,e){if(C==null||C===this)return 0;let t=Math.max(this.__getIntrinsicWidth(C),this.__getDistributedWidth(this.__getParentColumnGroup(C),C));if(!e)return t;let H=C,r=t,i=H._visibleChildColumns.map(s=>this.__getIntrinsicWidth(s)).reduce((s,a)=>s+a,0),L=Math.max(0,r-i),n=this.__getIntrinsicWidth(e)/i*L;return this.__getIntrinsicWidth(e)+n}_recalculateColumnWidths(){this.__virtualizer.flush(),[...this.$.header.children,...this.$.footer.children].forEach(r=>{r.__debounceUpdateHeaderFooterRowVisibility&&r.__debounceUpdateHeaderFooterRowVisibility.flush()}),this.__hasHadRenderedRowsForColumnWidthCalculation||=this._getRenderedRows().length>0,this.__intrinsicWidthCache=new Map;let C=this._firstVisibleIndex,e=this._lastVisibleIndex;this.__viewportRowsCache=this._getRenderedRows().filter(r=>r.index>=C&&r.index<=e);let t=this.__getAutoWidthColumns(),H=new Set;for(let r of t){let i=this.__getParentColumnGroup(r);for(;i&&!H.has(i);)H.add(i),i=this.__getParentColumnGroup(i)}this.__calculateAndCacheIntrinsicWidths([...t,...H]),t.forEach(r=>{r.width=`${this.__getDistributedWidth(r)}px`}),this.__intrinsicWidthCache.clear()}__getParentColumnGroup(C){let e=(C.assignedSlot||C).parentElement;return e&&e!==this?e:null}__setVisibleCellContentAutoWidth(C,e){C._allCells.filter(t=>this.$.items.contains(t)?this.__viewportRowsCache.includes(t.parentElement):!0).forEach(t=>{t.__measuringAutoWidth=e,t.__measuringAutoWidth?(t.__originalWidth=t.style.width,t.style.width="auto",t.style.position="absolute"):(t.style.width=t.__originalWidth,delete t.__originalWidth,t.style.position="")}),e?this.$.scroller.setAttribute("measuring-auto-width",""):this.$.scroller.removeAttribute("measuring-auto-width")}__getAutoWidthCellsMaxWidth(C){return C._allCells.reduce((e,t)=>t.__measuringAutoWidth?Math.max(e,t.offsetWidth+1):e,0)}__calculateAndCacheIntrinsicWidths(C){C.forEach(e=>this.__setVisibleCellContentAutoWidth(e,!0)),C.forEach(e=>{let t=this.__getAutoWidthCellsMaxWidth(e);this.__intrinsicWidthCache.set(e,t)}),C.forEach(e=>this.__setVisibleCellContentAutoWidth(e,!1))}recalculateColumnWidths(){if(!this.__isReadyForColumnWidthCalculation()){this.__pendingRecalculateColumnWidths=!0;return}this._recalculateColumnWidths()}__tryToRecalculateColumnWidthsIfPending(){this.__pendingRecalculateColumnWidths&&(this.__pendingRecalculateColumnWidths=!1,this.recalculateColumnWidths())}__getAutoWidthColumns(){return this._getColumns().filter(C=>!C.hidden&&C.autoWidth)}__isReadyForColumnWidthCalculation(){if(!this._columnTree)return!1;let C=this.__getAutoWidthColumns().filter(i=>!customElements.get(i.localName));if(C.length)return Promise.all(C.map(i=>customElements.whenDefined(i.localName))).then(()=>{this.__tryToRecalculateColumnWidthsIfPending()}),!1;let e=[...this.$.items.children].some(i=>i.index===void 0),t=this._debouncerHiddenChanged&&this._debouncerHiddenChanged.isActive(),H=this.__debounceUpdateFrozenColumn&&this.__debounceUpdateFrozenColumn.isActive(),r=this.clientHeight>0;return!this._dataProviderController.isLoading()&&!e&&!o1(this)&&!t&&!H&&r}};var r4=V=>class extends V{static get properties(){return{columnReorderingAllowed:{type:Boolean,value:!1},_orderBaseScope:{type:Number,value:1e7}}}static get observers(){return["_updateOrders(_columnTree)"]}ready(){super.ready(),T1(this,"track",this._onTrackEvent),this._reorderGhost=this.shadowRoot.querySelector('[part="reorder-ghost"]'),this.addEventListener("touchstart",this._onTouchStart.bind(this)),this.addEventListener("touchmove",this._onTouchMove.bind(this)),this.addEventListener("touchend",this._onTouchEnd.bind(this)),this.addEventListener("contextmenu",this._onContextMenu.bind(this))}_onContextMenu(e){this.hasAttribute("reordering")&&(e.preventDefault(),J1||this._onTrackEnd())}_cancelReorderForMultiTouch(e){return e.touches.length>1?(clearTimeout(this._startTouchReorderTimeout),this._draggedColumn&&this._onTrackEnd(),!0):!1}_onTouchStart(e){this._cancelReorderForMultiTouch(e)||(this._startTouchReorderTimeout=setTimeout(()=>{this._onTrackStart({detail:{x:e.touches[0].clientX,y:e.touches[0].clientY}})},100))}_onTouchMove(e){this._cancelReorderForMultiTouch(e)||(this._draggedColumn&&e.preventDefault(),clearTimeout(this._startTouchReorderTimeout))}_onTouchEnd(){clearTimeout(this._startTouchReorderTimeout),this._onTrackEnd()}_onTrackEvent(e){if(e.detail.state==="start"){let t=e.composedPath(),H=t[t.indexOf(this.$.header)-2];if(!H||!H._content||H._content.contains(this.getRootNode().activeElement)||this.$.scroller.hasAttribute("column-resizing"))return;this._touchDevice||this._onTrackStart(e)}else e.detail.state==="track"?this._onTrack(e):e.detail.state==="end"&&this._onTrackEnd(e)}_onTrackStart(e){if(!this.columnReorderingAllowed)return;let t=e.composedPath?.();if(t?.slice(0,Math.max(0,t.indexOf(this))).some(r=>r.draggable))return;let H=this._cellFromPoint(e.detail.x,e.detail.y);if(!(!H||!H.part.contains("header-cell"))){for(this.toggleAttribute("reordering",!0),this._draggedColumn=H._column;this._draggedColumn.parentElement.childElementCount===1;)this._draggedColumn=this._draggedColumn.parentElement;this._setSiblingsReorderStatus(this._draggedColumn,"allowed"),this._draggedColumn._reorderStatus="dragging",this._updateGhost(H),this._reorderGhost.style.visibility="visible",this._updateGhostPosition(e.detail.x,this._touchDevice?e.detail.y-50:e.detail.y),this._autoScroller()}}_onTrack(e){if(!this._draggedColumn)return;let t=this._cellFromPoint(e.detail.x,e.detail.y);if(!t)return;let H=this._getTargetColumn(t,this._draggedColumn);if(this._isSwapAllowed(this._draggedColumn,H)&&this._isSwappableByPosition(H,e.detail.x)){let r=this._columnTree.findIndex(s=>s.includes(H)),i=this._getColumnsInOrder(r),L=i.indexOf(this._draggedColumn),o=i.indexOf(H),n=L<o?1:-1;for(let s=L;s!==o;s+=n)this._swapColumnOrders(this._draggedColumn,i[s+n])}this._updateGhostPosition(e.detail.x,this._touchDevice?e.detail.y-50:e.detail.y),this._lastDragClientX=e.detail.x}_onTrackEnd(){this._draggedColumn&&(this.toggleAttribute("reordering",!1),this._draggedColumn._reorderStatus="",this._setSiblingsReorderStatus(this._draggedColumn,""),this._draggedColumn=null,this._lastDragClientX=null,this._reorderGhost.style.visibility="hidden",this.dispatchEvent(new CustomEvent("column-reorder",{detail:{columns:this._getColumnsInOrder()}})))}_getColumnsInOrder(e=this._columnTree.length-1){return this._columnTree[e].filter(t=>!t.hidden).sort((t,H)=>t._order-H._order)}_cellFromPoint(e=0,t=0){this._draggedColumn||this.$.scroller.toggleAttribute("no-content-pointer-events",!0);let H=this.shadowRoot.elementFromPoint(e,t);return this.$.scroller.toggleAttribute("no-content-pointer-events",!1),this._getCellFromElement(H)}_getCellFromElement(e){if(e){if(e._column)return e;let{parentElement:t}=e;if(t?._focusButton===e)return t}return null}_updateGhostPosition(e,t){let H=this._reorderGhost.getBoundingClientRect(),r=e-H.width/2,i=t-H.height/2,L=parseInt(this._reorderGhost._left||0),o=parseInt(this._reorderGhost._top||0);this._reorderGhost._left=L-(H.left-r),this._reorderGhost._top=o-(H.top-i),this._reorderGhost.style.transform=`translate(${this._reorderGhost._left}px, ${this._reorderGhost._top}px)`}_updateGhost(e){let t=this._reorderGhost;t.textContent=e._content.innerText;let H=window.getComputedStyle(e);return["boxSizing","display","width","height","background","alignItems","padding","border","flex-direction","overflow"].forEach(r=>{t.style[r]=H[r]}),t}_updateOrders(e){e!==void 0&&(e[0].forEach(t=>{t._order=0}),W7(e[0],this._orderBaseScope,0))}_resetColumnOrder(){this._columnTree===void 0||this._columnTree.every(t=>t.every((H,r)=>r===0||H._order>=t[r-1]._order))||(this._columnTree=this._getColumnTree())}_setSiblingsReorderStatus(e,t){U(e.parentNode,H=>{/column/u.test(H.localName)&&this._isSwapAllowed(H,e)&&(H._reorderStatus=t)})}_autoScroller(){if(this._lastDragClientX){let e=this._lastDragClientX-this.getBoundingClientRect().right+50,t=this.getBoundingClientRect().left-this._lastDragClientX+50;e>0?this.$.table.scrollLeft+=e/10:t>0&&(this.$.table.scrollLeft-=t/10)}this._draggedColumn&&setTimeout(()=>this._autoScroller(),10)}_isSwapAllowed(e,t){if(e&&t){let H=e!==t,r=e.parentElement===t.parentElement,i=e.frozen&&t.frozen||e.frozenToEnd&&t.frozenToEnd||!e.frozen&&!e.frozenToEnd&&!t.frozen&&!t.frozenToEnd;return H&&r&&i}}_isSwappableByPosition(e,t){let H=Array.from(this.$.header.querySelectorAll('tr:not([hidden]) [part~="cell"]')).find(L=>e.contains(L._column)),r=this.$.header.querySelector("tr:not([hidden]) [reorder-status=dragging]").getBoundingClientRect(),i=H.getBoundingClientRect();return i.left>r.left?t>i.right-r.width:t<i.left+r.width}_swapColumnOrders(e,t){[e._order,t._order]=[t._order,e._order];let[H,r]=e._order<t._order?[e,t]:[t,e];[...this.$.header.children,...this.$.footer.children,...this.$.items.children,this.$.sizer].forEach(i=>{let L=j(i),o=L.filter(s=>H.contains(s._column)),n=L.find(s=>r.contains(s._column));o.forEach(s=>n.before(s)),i.__cells&&(i.__cells=i.__cells.toSorted((s,a)=>s._column._order-a._column._order))}),this._debounceUpdateFrozenColumn(),this._updateFirstAndLastColumn()}_getTargetColumn(e,t){if(e&&t){let H=e._column;for(;H.parentElement!==t.parentElement&&H!==this;)H=H.parentElement;return H.parentElement===t.parentElement?H:e._column}}};var i4=V=>class extends V{ready(){super.ready();let e=this.$.scroller;T1(e,"track",this._onHeaderTrack.bind(this)),e.addEventListener("touchstart",t=>{t.touches.length>1&&e.removeAttribute("column-resizing")}),e.addEventListener("touchmove",t=>{if(t.touches.length>1){e.removeAttribute("column-resizing");return}e.hasAttribute("column-resizing")&&t.preventDefault()}),e.addEventListener("contextmenu",t=>t.target.part.contains("resize-handle")&&t.preventDefault()),e.addEventListener("mousedown",t=>t.target.part.contains("resize-handle")&&t.preventDefault())}_onHeaderTrack(e){let t=e.target;if(t.part.contains("resize-handle")){if(e.detail.state!=="start"&&!this.$.scroller.hasAttribute("column-resizing"))return;let r=t.parentElement._column;for(this.$.scroller.toggleAttribute("column-resizing",!0);r.localName==="vaadin-grid-column-group";)r=r._childColumns.slice(0).sort((a,d)=>a._order-d._order).filter(a=>!a.hidden).pop();let i=this.__isRTL,L=e.detail.x,o=Array.from(this.$.header.querySelectorAll('[part~="row"]:last-child [part~="cell"]')),n=o.find(a=>a._column===r);if(n.offsetWidth){let a=getComputedStyle(n._content),d=10+parseInt(a.paddingLeft)+parseInt(a.paddingRight)+parseInt(a.borderLeftWidth)+parseInt(a.borderRightWidth)+parseInt(a.marginLeft)+parseInt(a.marginRight),p,c=n.offsetWidth,A=n.getBoundingClientRect();n.hasAttribute("frozen-to-end")?p=c+(i?L-A.right:A.left-L):p=c+(i?A.left-L:L-A.right),r.width=`${Math.max(d,p)}px`,r.flexGrow=0}o.slice(0,o.indexOf(n)).forEach(a=>{a._column.width=`${a.offsetWidth}px`,a._column.flexGrow=0});let s=this._frozenToEndCells[0];if(s&&this.$.table.scrollWidth>this.$.table.offsetWidth){let a=s.getBoundingClientRect(),d=L-(i?a.right:a.left);(i&&d<=0||!i&&d>=0)&&(this.$.table.scrollLeft+=d)}e.detail.state==="end"&&(this.$.scroller.toggleAttribute("column-resizing",!1),this.dispatchEvent(new CustomEvent("column-resize",{detail:{resizedColumn:r}}))),this._resizeHandler()}}};var f5=class V{context;items=[];pendingRequests={};#C={};#H;#e=0;#t=0;constructor(C,e,t,H,r){this.context=C,this.pageSize=e,this.size=t,this.parentCache=H,this.parentCacheIndex=r,this.#t=t||0}get parentItem(){return this.parentCache&&this.parentCache.items[this.parentCacheIndex]}get subCaches(){return Object.values(this.#C)}get isLoading(){return Object.keys(this.pendingRequests).length>0?!0:this.subCaches.some(C=>C.isLoading)}get flatSize(){return this.#t}get pageSize(){return this.#H}set pageSize(C){this.#H=C,this.pendingRequests={},this.subCaches.forEach(e=>{e.pageSize=C})}get size(){return this.#e}set size(C){if(this.#e!==C){if(this.#e=C,this.context.placeholder!==void 0){this.items.length=C||0;for(let t=0;t<C;t++)this.items[t]||=this.context.placeholder}this.items.length>C&&(this.items.length=C||0),Object.keys(this.pendingRequests).forEach(t=>{parseInt(t)*this.pageSize>=this.size&&delete this.pendingRequests[t]})}}recalculateFlatSize(){this.#t=!this.parentItem||this.context.isExpanded(this.parentItem)?this.size+this.subCaches.reduce((C,e)=>(e.recalculateFlatSize(),C+e.flatSize),0):0}setPage(C,e){let t=C*this.pageSize;e.forEach((H,r)=>{let i=t+r;(this.size===void 0||i<this.size)&&(this.items[i]=H)})}getSubCache(C){return this.#C[C]}removeSubCache(C){delete this.#C[C]}removeSubCaches(){this.#C={}}createSubCache(C){let e=new V(this.context,this.pageSize,0,this,C);return this.#C[C]=e,e}getFlatIndex(C){let e=Math.max(0,Math.min(this.size-1,C));return this.subCaches.reduce((t,H)=>{let r=H.parentCacheIndex;return e>r?t+H.flatSize:t},e)}};function G3(V,C,e=0){let t=C;for(let H of V.subCaches){let r=H.parentCacheIndex;if(t<=r)break;if(t<=r+H.flatSize)return G3(H,t-r-1,e+1);t-=H.flatSize}return{cache:V,item:V.items[t],index:t,page:Math.floor(t/V.pageSize),level:e}}function j3({getItemId:V},C,e,t=0,H=0){for(let r=0;r<C.items.length;r++){let i=C.items[r];if(i&&V(i)===V(e))return{cache:C,level:t,item:i,index:r,page:Math.floor(r/C.pageSize),subCache:C.getSubCache(r),flatIndex:H+C.getFlatIndex(r)}}for(let r of C.subCaches){let i=H+C.getFlatIndex(r.parentCacheIndex),L=j3({getItemId:V},r,e,t+1,i+1);if(L)return L}}function q3(V,[C,...e],t=0){C===1/0&&(C=V.size-1);let H=V.getFlatIndex(C),r=V.getSubCache(C);return r?.flatSize>0&&e.length?q3(r,e,t+H+1):t+H}var g5=class extends EventTarget{host;dataProvider;dataProviderParams;isExpanded;getItemId;rootCache;placeholder;isPlaceholder;constructor(C,{size:e,pageSize:t,isExpanded:H,getItemId:r,isPlaceholder:i,placeholder:L,dataProvider:o,dataProviderParams:n}){super(),this.host=C,this.getItemId=r,this.isExpanded=H,this.placeholder=L,this.isPlaceholder=i,this.dataProvider=o,this.dataProviderParams=n,this.rootCache=this.#H(t,e)}get flatSize(){return this.rootCache.flatSize}get pageSize(){return this.rootCache.pageSize}get#C(){return{isExpanded:this.isExpanded,placeholder:this.placeholder}}isLoading(){return this.rootCache.isLoading}setPageSize(C){this.rootCache.pageSize=C}setDataProvider(C){this.dataProvider=C}recalculateFlatSize(){this.rootCache.recalculateFlatSize()}clearCache(){this.rootCache=this.#H(this.rootCache.pageSize,this.rootCache.size)}getFlatIndexContext(C){return G3(this.rootCache,C)}getItemContext(C){return j3({getItemId:this.getItemId},this.rootCache,C)}getFlatIndexByPath(C){return q3(this.rootCache,C)}ensureFlatIndexLoaded(C){let{cache:e,page:t,item:H}=this.getFlatIndexContext(C);this.#t(H)||this.#e(e,t)}ensureFlatIndexHierarchy(C){let{cache:e,item:t,index:H}=this.getFlatIndexContext(C);if(this.#t(t)&&this.isExpanded(t)&&!e.getSubCache(H)){let r=e.createSubCache(H);this.#e(r,0)}}loadFirstPage(){this.#e(this.rootCache,0)}_shouldLoadCachePage(C,e){return!0}#H(C,e){return new f5(this.#C,C,e)}#e(C,e){if(!this.dataProvider||C.pendingRequests[e]||!this._shouldLoadCachePage(C,e))return;let t={page:e,pageSize:C.pageSize,parentItem:C.parentItem};this.dataProviderParams&&(t={...t,...this.dataProviderParams()});let H=(r,i)=>{C.pendingRequests[e]===H&&(i!==void 0?C.size=i:t.parentItem&&(C.size=r.length),C.setPage(e,r),this.recalculateFlatSize(),this.dispatchEvent(new CustomEvent("page-received")),delete C.pendingRequests[e],this.dispatchEvent(new CustomEvent("page-loaded")))};C.pendingRequests[e]=H,this.dispatchEvent(new CustomEvent("page-requested")),this.dataProvider(t,H)}#t(C){return this.isPlaceholder?!this.isPlaceholder(C):this.placeholder?C!==this.placeholder:!!C}};var L4=V=>class extends V{static get properties(){return{size:{type:Number,notify:!0,sync:!0},_flatSize:{type:Number,sync:!0},pageSize:{type:Number,value:50,observer:"_pageSizeChanged",sync:!0},dataProvider:{type:Object,notify:!0,observer:"_dataProviderChanged",sync:!0},loading:{type:Boolean,notify:!0,readOnly:!0,reflectToAttribute:!0},_hasData:{type:Boolean,value:!1,sync:!0},itemHasChildrenPath:{type:String,value:"children",observer:"__itemHasChildrenPathChanged",sync:!0},itemIdPath:{type:String,value:null,sync:!0},expandedItems:{type:Object,notify:!0,value:()=>[],sync:!0},__expandedKeys:{type:Object,computed:"__computeExpandedKeys(itemIdPath, expandedItems)"}}}static get observers(){return["_sizeChanged(size)","_expandedItemsChanged(expandedItems)"]}constructor(){super(),this._dataProviderController=new g5(this,{size:this.size||0,pageSize:this.pageSize,getItemId:this.getItemId.bind(this),isExpanded:this._isExpanded.bind(this),dataProvider:this.dataProvider?this.dataProvider.bind(this):null,dataProviderParams:()=>({sortOrders:this._mapSorters(),filters:this._mapFilters()})}),this._dataProviderController.addEventListener("page-requested",this._onDataProviderPageRequested.bind(this)),this._dataProviderController.addEventListener("page-received",this._onDataProviderPageReceived.bind(this)),this._dataProviderController.addEventListener("page-loaded",this._onDataProviderPageLoaded.bind(this))}_sizeChanged(e){this._dataProviderController.rootCache.size=e,this._dataProviderController.recalculateFlatSize(),this._flatSize=this._dataProviderController.flatSize}__itemHasChildrenPathChanged(e,t){!t&&e==="children"||this.requestContentUpdate()}__getRowLevel(e){let{level:t}=this._dataProviderController.getFlatIndexContext(e.index);return t}__getRowItem(e){let{item:t}=this._dataProviderController.getFlatIndexContext(e.index);return t}__ensureRowItem(e){this._dataProviderController.ensureFlatIndexLoaded(e.index)}__ensureRowHierarchy(e){this._dataProviderController.ensureFlatIndexHierarchy(e.index)}getItemId(e){return this.itemIdPath?w1(this.itemIdPath,e):e}_isExpanded(e){return this.__expandedKeys&&this.__expandedKeys.has(this.getItemId(e))}_hasChildren(e){return this.itemHasChildrenPath&&e&&!!w1(this.itemHasChildrenPath,e)}_expandedItemsChanged(){this._dataProviderController.recalculateFlatSize(),this._flatSize=this._dataProviderController.flatSize,this.__updateVisibleRows()}__computeExpandedKeys(e,t){let H=t||[],r=new Set;return H.forEach(i=>{r.add(this.getItemId(i))}),r}expandItem(e){this._isExpanded(e)||(this.expandedItems=[...this.expandedItems,e])}collapseItem(e){this._isExpanded(e)&&(this.expandedItems=this.expandedItems.filter(t=>!this._itemsEqual(t,e)))}_onDataProviderPageRequested(){this._setLoading(!0)}_onDataProviderPageReceived(){this._flatSize!==this._dataProviderController.flatSize&&(this._shouldLoadAllRenderedRowsAfterPageLoad=!0,this._flatSize=this._dataProviderController.flatSize),this._getRenderedRows().forEach(e=>this.__ensureRowHierarchy(e)),this._hasData=!0}_onDataProviderPageLoaded(){this._debouncerApplyCachedData=g.debounce(this._debouncerApplyCachedData,F.after(0),()=>{this._setLoading(!1);let e=this._shouldLoadAllRenderedRowsAfterPageLoad;this._shouldLoadAllRenderedRowsAfterPageLoad=!1,this._getRenderedRows().forEach(t=>{this.__updateRow(t),e&&this.__ensureRowItem(t)}),this.__scrollToPendingIndexes(),this.__dispatchPendingBodyCellFocus()}),this._dataProviderController.isLoading()||this._debouncerApplyCachedData.flush()}__debounceClearCache(){this.__clearCacheDebouncer=g.debounce(this.__clearCacheDebouncer,E,()=>this.clearCache())}clearCache(){this._dataProviderController.clearCache(),this._dataProviderController.rootCache.size=this.size||0,this._dataProviderController.recalculateFlatSize(),this._hasData=!1,this.__updateVisibleRows(),(!this.__virtualizer||!this.__virtualizer.size)&&this._dataProviderController.loadFirstPage()}_pageSizeChanged(e,t){this._dataProviderController.setPageSize(e),t!==void 0&&e!==t&&this.clearCache()}_checkSize(){this.size===void 0&&this._flatSize===0&&console.warn("The <vaadin-grid> needs the total number of items in order to display rows, which you can specify either by setting the `size` property, or by providing it to the second argument of the `dataProvider` function `callback` call.")}_dataProviderChanged(e,t){this._dataProviderController.setDataProvider(e?e.bind(this):null),t!==void 0&&this.clearCache(),this._ensureFirstPageLoaded(),this._debouncerCheckSize=g.debounce(this._debouncerCheckSize,F.after(2e3),this._checkSize.bind(this))}_ensureFirstPageLoaded(){this._hasData||this._dataProviderController.loadFirstPage()}_itemsEqual(e,t){return this.getItemId(e)===this.getItemId(t)}scrollToIndex(...e){if(!this.__virtualizer||!this.clientHeight||!this._columnTree){this.__pendingScrollToIndexes=e;return}let t;for(;t!==(t=this._dataProviderController.getFlatIndexByPath(e));)this._scrollToFlatIndex(t);this._dataProviderController.isLoading()&&(this.__pendingScrollToIndexes=e)}__scrollToPendingIndexes(){if(this.__pendingScrollToIndexes&&this.$.items.children.length){let e=this.__pendingScrollToIndexes;delete this.__pendingScrollToIndexes,this.scrollToIndex(...e)}}};var v2={BETWEEN:"between",ON_TOP:"on-top",ON_TOP_OR_BETWEEN:"on-top-or-between",ON_GRID:"on-grid"},h1={ON_TOP:"on-top",ABOVE:"above",BELOW:"below",EMPTY:"empty"},o4=V=>class extends V{static get properties(){return{dropMode:{type:String,sync:!0},rowsDraggable:{type:Boolean,sync:!0},dragFilter:{type:Function,sync:!0},dropFilter:{type:Function,sync:!0},__dndAutoScrollThreshold:{value:50},__draggedItems:{value:()=>[]}}}static get observers(){return["_dragDropAccessChanged(rowsDraggable, dropMode, dragFilter, dropFilter, loading)"]}constructor(){super(),this.__onDocumentDragStart=this.__onDocumentDragStart.bind(this)}ready(){super.ready(),this.$.table.addEventListener("dragstart",this._onDragStart.bind(this)),this.$.table.addEventListener("dragend",this._onDragEnd.bind(this)),this.$.table.addEventListener("dragover",this._onDragOver.bind(this)),this.$.table.addEventListener("dragleave",this._onDragLeave.bind(this)),this.$.table.addEventListener("drop",this._onDrop.bind(this)),this.$.table.addEventListener("dragenter",e=>{this.dropMode&&(e.preventDefault(),e.stopPropagation())})}connectedCallback(){super.connectedCallback(),document.addEventListener("dragstart",this.__onDocumentDragStart,{capture:!0})}disconnectedCallback(){super.disconnectedCallback(),document.removeEventListener("dragstart",this.__onDocumentDragStart,{capture:!0})}_onDragStart(e){if(this.rowsDraggable){let t=e.target;if(t.localName==="vaadin-grid-cell-content"&&(t=t.assignedSlot.parentNode.parentNode),t.parentNode!==this.$.items)return;if(e.stopPropagation(),this.toggleAttribute("dragging-rows",!0),this._safari){let L=t.style.transform;t.style.top=/translateY\((.*)\)/u.exec(L)[1],t.style.transform="none",requestAnimationFrame(()=>{t.style.top="",t.style.transform=L})}let H=t.getBoundingClientRect();e.dataTransfer.setDragImage(t,e.clientX-H.left,e.clientY-H.top);let r=[t];this._isSelected(t._item)&&(r=this.__getViewportRows().filter(L=>this._isSelected(L._item)).filter(L=>!this.dragFilter||this.dragFilter(this.__getRowModel(L)))),this.__draggedItems=r.map(L=>L._item),e.dataTransfer.setData("text",this.__formatDefaultTransferData(r)),m1(t,{dragstart:r.length>1?`${r.length}`:""}),this.style.setProperty("--_grid-drag-start-x",`${e.clientX-H.left+20}px`),this.style.setProperty("--_grid-drag-start-y",`${e.clientY-H.top+10}px`),requestAnimationFrame(()=>{m1(t,{dragstart:!1}),this.style.setProperty("--_grid-drag-start-x",""),this.style.setProperty("--_grid-drag-start-y",""),this.requestContentUpdate()});let i=new CustomEvent("grid-dragstart",{detail:{draggedItems:[...this.__draggedItems],setDragData:(L,o)=>e.dataTransfer.setData(L,o),setDraggedItemsCount:L=>t.setAttribute("dragstart",L)}});i.originalEvent=e,this.dispatchEvent(i)}}_onDragEnd(e){this.toggleAttribute("dragging-rows",!1),e.stopPropagation();let t=new CustomEvent("grid-dragend");t.originalEvent=e,this.dispatchEvent(t),this.__draggedItems=[],this.requestContentUpdate()}_onDragLeave(e){this.dropMode&&(e.stopPropagation(),this._clearDragStyles())}_onDragOver(e){if(this.dropMode){if(this._dropLocation=void 0,this._dragOverItem=void 0,this.__dndAutoScroll(e.clientY)){this._clearDragStyles();return}let t=e.composedPath().find(H=>H.localName==="tr");if(this.__updateRowScrollPositionProperty(t),!this._flatSize||this.dropMode===v2.ON_GRID)this._dropLocation=h1.EMPTY;else if(!t||t.parentNode!==this.$.items){if(t)return;if(this.dropMode===v2.BETWEEN||this.dropMode===v2.ON_TOP_OR_BETWEEN)t=Array.from(this.$.items.children).filter(H=>!H.hidden).pop(),this._dropLocation=h1.BELOW;else return}else{let H=t.getBoundingClientRect();if(this._dropLocation=h1.ON_TOP,this.dropMode===v2.BETWEEN){let r=e.clientY-H.top<H.bottom-e.clientY;this._dropLocation=r?h1.ABOVE:h1.BELOW}else this.dropMode===v2.ON_TOP_OR_BETWEEN&&(e.clientY-H.top<H.height/3?this._dropLocation=h1.ABOVE:e.clientY-H.top>H.height/3*2&&(this._dropLocation=h1.BELOW))}if(t?.hasAttribute("drop-disabled")){this._dropLocation=void 0;return}e.stopPropagation(),e.preventDefault(),this._dropLocation===h1.EMPTY?this.toggleAttribute("dragover",!0):t?(this._dragOverItem=t._item,t.getAttribute("dragover")!==this._dropLocation&&z3(t,{dragover:this._dropLocation})):this._clearDragStyles()}}__onDocumentDragStart(e){if(e.target.contains(this)){let t=[e.target,this.$.items,this.$.scroller],H=t.map(r=>r.style.cssText);this.$.table.scrollHeight>2e4&&(this.$.scroller.style.display="none"),p2&&(e.target.style.willChange="transform"),Q1&&(this.$.items.style.flexShrink=1),requestAnimationFrame(()=>{t.forEach((r,i)=>{r.style.cssText=H[i]})})}}__dndAutoScroll(e){if(this.__dndAutoScrolling)return!0;let t=this.$.header.getBoundingClientRect().bottom,H=this.$.footer.getBoundingClientRect().top,r=t-e+this.__dndAutoScrollThreshold,i=e-H+this.__dndAutoScrollThreshold,L=0;if(i>0?L=i*2:r>0&&(L=-r*2),L){let o=this.$.table.scrollTop;if(this.$.table.scrollTop+=L,o!==this.$.table.scrollTop)return this.__dndAutoScrolling=!0,setTimeout(()=>{this.__dndAutoScrolling=!1},20),!0}}__getViewportRows(){let e=this.$.header.getBoundingClientRect().bottom,t=this.$.footer.getBoundingClientRect().top;return Array.from(this.$.items.children).filter(H=>{let r=H.getBoundingClientRect();return r.bottom>e&&r.top<t})}_clearDragStyles(){this.removeAttribute("dragover"),U(this.$.items,e=>{z3(e,{dragover:null})})}__updateDragSourceParts(e,t){m1(e,{"drag-source":this.__draggedItems.includes(t.item)})}_onDrop(e){if(this.dropMode&&this._dropLocation){e.stopPropagation(),e.preventDefault();let t=e.dataTransfer.types&&Array.from(e.dataTransfer.types).map(r=>({type:r,data:e.dataTransfer.getData(r)}));this._clearDragStyles();let H=new CustomEvent("grid-drop",{bubbles:e.bubbles,cancelable:e.cancelable,detail:{dropTargetItem:this._dragOverItem,dropLocation:this._dropLocation,dragData:t}});H.originalEvent=e,this.dispatchEvent(H)}}__formatDefaultTransferData(e){return e.map(t=>j(t).filter(H=>!H.hidden).map(H=>H._content.textContent.trim()).filter(H=>H).join("	")).join(`
`)}_dragDropAccessChanged(){this.filterDragAndDrop()}filterDragAndDrop(){U(this.$.items,e=>{e.hidden||this._filterDragAndDrop(e,this.__getRowModel(e))})}_filterDragAndDrop(e,t){let H=this.loading||e.hasAttribute("loading"),r=!this.rowsDraggable||H||this.dragFilter&&!this.dragFilter(t),i=!this.dropMode||H||this.dropFilter&&!this.dropFilter(t),L=p2?"draggable-source":"draggable";a1(e,o=>{r?o._content.removeAttribute(L):o._content.setAttribute(L,!0)}),m1(e,{"drag-disabled":!!r,"drop-disabled":!!i})}};function a4(V,C){if(!V||!C||V.length!==C.length)return!1;for(let e=0,t=V.length;e<t;e++)if(V[e]instanceof Array&&C[e]instanceof Array){if(!a4(V[e],C[e]))return!1}else if(V[e]!==C[e])return!1;return!0}var n4=V=>class extends V{static get properties(){return{_columnTree:{type:Object,sync:!0}}}ready(){super.ready(),this._addNodeObserver()}_hasColumnGroups(e){return e.some(t=>t.localName==="vaadin-grid-column-group")}_getChildColumns(e){return X1.getColumns(e)}_flattenColumnGroups(e){return e.map(t=>t.localName==="vaadin-grid-column-group"?this._getChildColumns(t):[t]).reduce((t,H)=>t.concat(H),[])}_getColumnTree(){let e=X1.getColumns(this),t=[e],H=e;for(;this._hasColumnGroups(H);)H=this._flattenColumnGroups(H),t.push(H);return t}_debounceUpdateColumnTree(){this.__updateColumnTreeDebouncer=g.debounce(this.__updateColumnTreeDebouncer,E,()=>this._updateColumnTree())}_updateColumnTree(){let e=this._getColumnTree();a4(e,this._columnTree)||(this._columnTree=e)}_addNodeObserver(){this._observer=new X1(this,(e,t)=>{let H=t.flatMap(i=>i._allCells),r=i=>H.filter(L=>L?._content.contains(i)).length;this.__removeSorters(this._sorters.filter(r)),this.__removeFilters(this._filters.filter(r)),this._debounceUpdateColumnTree(),this._debouncerCheckImports=g.debounce(this._debouncerCheckImports,F.after(2e3),this._checkImports.bind(this)),this._ensureFirstPageLoaded()})}_checkImports(){["vaadin-grid-column-group","vaadin-grid-filter","vaadin-grid-filter-column","vaadin-grid-tree-toggle","vaadin-grid-selection-column","vaadin-grid-sort-column","vaadin-grid-sorter"].forEach(e=>{this.querySelector(e)&&!customElements.get(e)&&console.warn(`Make sure you have imported the required module for <${e}> element.`)})}_updateFirstAndLastColumn(){Array.from(this.shadowRoot.querySelectorAll("tr")).forEach(e=>this._updateFirstAndLastColumnForRow(e))}_updateFirstAndLastColumnForRow(e){j(e).forEach((t,H,r)=>{n1(t,"first-column",H===0),n1(t,"last-column",H===r.length-1)})}_isColumnElement(e){return e.nodeType===Node.ELEMENT_NODE&&/\bcolumn\b/u.test(e.localName)}};var M4=V=>class extends V{getEventContext(e){let t={},{cell:H}=this._getGridEventLocation(e);return H&&(t.section=["body","header","footer","details"].find(r=>H.part.contains(`${r}-cell`)),H._column&&(t.column=H._column),(t.section==="body"||t.section==="details")&&Object.assign(t,this.__getRowModel(H.__parentRow))),t}};var s4=V=>class extends V{static get properties(){return{_filters:{type:Array,value:()=>[]}}}constructor(){super(),this._filterChanged=this._filterChanged.bind(this),this.addEventListener("filter-changed",this._filterChanged)}_filterChanged(e){e.stopPropagation(),this.__addFilter(e.target),this.__applyFilters()}__removeFilters(e){e.length!==0&&(this._filters=this._filters.filter(t=>e.indexOf(t)<0),this.__applyFilters())}__addFilter(e){this._filters.indexOf(e)===-1&&this._filters.push(e)}__applyFilters(){this.dataProvider&&this.isAttached&&this.clearCache()}_mapFilters(){return this._filters.map(e=>({path:e.path,value:e.value}))}};function Z5(V){return V instanceof HTMLTableRowElement}function S5(V){return V instanceof HTMLTableCellElement}function E1(V){return V.matches('[part~="details-cell"]')}var d4=V=>class extends V{static get properties(){return{_headerFocusable:{type:Object,observer:"_focusableChanged",sync:!0},_itemsFocusable:{type:Object,observer:"_focusableChanged",sync:!0},_footerFocusable:{type:Object,observer:"_focusableChanged",sync:!0},_navigatingIsHidden:Boolean,_focusedItemIndex:{type:Number,value:0},_focusedColumnOrder:Number,_focusedCell:{type:Object,observer:"_focusedCellChanged",sync:!0},interacting:{type:Boolean,value:!1,reflectToAttribute:!0,readOnly:!0,observer:"_interactingChanged"}}}get __rowFocusMode(){return[this._headerFocusable,this._itemsFocusable,this._footerFocusable].some(Z5)}set __rowFocusMode(e){["_itemsFocusable","_footerFocusable","_headerFocusable"].forEach(t=>{let H=this[t];if(e){let r=H?.parentElement;S5(H)?this[t]=r:S5(r)&&(this[t]=r.parentElement)}else if(!e&&Z5(H)){let r=H.firstElementChild;this[t]=r._focusButton||r}})}get _visibleItemsCount(){return this._lastVisibleIndex-this._firstVisibleIndex-1}ready(){super.ready(),!(this._ios||this._android)&&(this.addEventListener("keydown",this._onKeyDown),this.addEventListener("keyup",this._onKeyUp),this.addEventListener("focusin",this._onFocusIn),this.addEventListener("focusout",this._onFocusOut),this.$.table.addEventListener("focusin",this._onContentFocusIn.bind(this)),this.addEventListener("mousedown",()=>{this.toggleAttribute("navigating",!1),this._isMousedown=!0,this._focusedColumnOrder=void 0}),this.addEventListener("mouseup",()=>{this._isMousedown=!1}))}_focusableChanged(e,t){t&&t.setAttribute("tabindex","-1"),e&&this._updateGridSectionFocusTarget(e)}_focusedCellChanged(e,t){t&&O(t,"focused-cell",!1),e&&O(e,"focused-cell",!0)}_interactingChanged(){this._updateGridSectionFocusTarget(this._headerFocusable),this._updateGridSectionFocusTarget(this._itemsFocusable),this._updateGridSectionFocusTarget(this._footerFocusable)}__updateItemsFocusable(){if(!this._itemsFocusable)return;let e=this.shadowRoot.activeElement===this._itemsFocusable;this._getRenderedRows().forEach(t=>{if(t.index===this._focusedItemIndex)if(this.__rowFocusMode)this._itemsFocusable=t;else{let H=this._itemsFocusable.parentElement,r=this._itemsFocusable;if(H){S5(H)&&(r=H,H=H.parentElement);let i=[...H.children].indexOf(r);this._itemsFocusable=this.__getFocusable(t,t.children[i])}}}),e&&this._itemsFocusable.focus()}_onKeyDown(e){let t=e.key,H;switch(t){case"ArrowUp":case"ArrowDown":case"ArrowLeft":case"ArrowRight":case"PageUp":case"PageDown":case"Home":case"End":H="Navigation";break;case"Enter":case"Escape":case"F2":H="Interaction";break;case"Tab":H="Tab";break;case" ":H="Space";break;default:break}this._detectInteracting(e),this.interacting&&H!=="Interaction"&&(H=void 0),H&&this[`_on${H}KeyDown`](e,t)}__ensureFlatIndexInViewport(e){let t=[...this.$.items.children].find(H=>H.index===e);t?this.__scrollIntoViewport(t):this._scrollToFlatIndex(e)}__isRowExpandable(e){return this._hasChildren(e._item)&&!this._isExpanded(e._item)}__isRowCollapsible(e){return this._isExpanded(e._item)}_onNavigationKeyDown(e,t){e.preventDefault();let H=this.__isRTL,r=e.composedPath().find(Z5),i=e.composedPath().find(S5),L=0,o=0;switch(t){case"ArrowRight":L=H?-1:1;break;case"ArrowLeft":L=H?1:-1;break;case"Home":this.__rowFocusMode||e.ctrlKey?o=-1/0:L=-1/0;break;case"End":this.__rowFocusMode||e.ctrlKey?o=1/0:L=1/0;break;case"ArrowDown":o=1;break;case"ArrowUp":o=-1;break;case"PageDown":if(this.$.items.contains(r)){let a=this.__getIndexInGroup(r,this._focusedItemIndex);this._scrollToFlatIndex(a)}o=this._visibleItemsCount;break;case"PageUp":o=-this._visibleItemsCount;break;default:break}if(this.__rowFocusMode&&!r||!this.__rowFocusMode&&!i)return;let n=H?"ArrowLeft":"ArrowRight",s=H?"ArrowRight":"ArrowLeft";if(t===n){if(this.__rowFocusMode){if(this.__isRowExpandable(r)){this.expandItem(r._item);return}this.__rowFocusMode=!1,this._onCellNavigation(r.firstElementChild,0,0);return}}else if(t===s){if(this.__rowFocusMode){if(this.__isRowCollapsible(r)){this.collapseItem(r._item);return}}else if(i===r.firstElementChild||E1(i)){this.__rowFocusMode=!0,this._onRowNavigation(r,0);return}}this.__rowFocusMode?this._onRowNavigation(r,o):this._onCellNavigation(i,L,o)}_onRowNavigation(e,t){let{dstRow:H}=this.__navigateRows(t,e);H&&H.focus()}__getIndexInGroup(e,t){let H=e.parentNode;return H===this.$.items?t??e.index:[...H.children].indexOf(e)}__navigateRows(e,t,H){let r=this.__getIndexInGroup(t,this._focusedItemIndex),i=t.parentNode,L=(i===this.$.items?this._flatSize:i.children.length)-1,o=Math.max(0,Math.min(r+e,L));if(i!==this.$.items){if(o>r)for(;o<L&&i.children[o].hidden;)o+=1;else if(o<r)for(;o>0&&i.children[o].hidden;)o-=1;return this.toggleAttribute("navigating",!0),{dstRow:i.children[o]}}let n=!1;if(H){let s=E1(H);if(i===this.$.items){let a=t._item,{item:d}=this._dataProviderController.getFlatIndexContext(o);s?n=e===0:n=e===1&&this._isDetailsOpened(a)||e===-1&&o!==r&&this._isDetailsOpened(d),n!==s&&(e===1&&n||e===-1&&!n)&&(o=r)}}return this.__ensureFlatIndexInViewport(o),this._focusedItemIndex=o,this.toggleAttribute("navigating",!0),{dstRow:[...i.children].find(s=>!s.hidden&&s.index===o),dstIsRowDetails:n}}_onCellNavigation(e,t,H){let r=e.parentNode,{dstRow:i,dstIsRowDetails:L}=this.__navigateRows(H,r,e);if(!i)return;let o=E1(e),n=r.parentNode;if(this._focusedColumnOrder===void 0&&(o?this._focusedColumnOrder=0:this._focusedColumnOrder=e._column._order),L)[...i.children].find(E1).focus();else{let s=this.__getIndexInGroup(i,this._focusedItemIndex),a=this._getColumns(n,s).filter(Z=>!Z.hidden),d=a.map(Z=>Z._order).sort((Z,k)=>Z-k),p=d.length-1,c=d.indexOf(d.slice(0).sort((Z,k)=>Math.abs(Z-this._focusedColumnOrder)-Math.abs(k-this._focusedColumnOrder))[0]),A=H===0&&o?c:Math.max(0,Math.min(c+t,p));A!==c&&(this._focusedColumnOrder=void 0);let f=a.find(Z=>Z._order===d[A]),x;if(this.$.items.contains(e)){let Z=[...this.$.sizer.children].find(k=>k._column===f);this._lazyColumns&&(this.__isColumnInViewport(Z._column)||Z.scrollIntoView(),this.__updateColumnsBodyContentHidden(),this.__updateHorizontalScrollPosition()),x=[...i.children].find(k=>k._column===Z._column),this._scrollHorizontallyToCell(x)}else x=[...i.children].find(Z=>Z._column.contains(f)),this._scrollHorizontallyToCell(x);x.focus({preventScroll:!0})}}_onInteractionKeyDown(e,t){let H=e.composedPath()[0],r=H.localName==="input"&&!/^(button|checkbox|color|file|image|radio|range|reset|submit)$/iu.test(H.type),i;switch(t){case"Enter":i=this.interacting?!r:!0;break;case"Escape":i=!1;break;case"F2":i=!this.interacting;break;default:break}let{cell:L}=this._getGridEventLocation(e);if(this.interacting!==i&&L!==null)if(i){let o=L._content.querySelector("[focus-target]")||[...L._content.querySelectorAll("*")].find(n=>this._isFocusable(n));o&&(e.preventDefault(),o.focus(),this._setInteracting(!0),this.toggleAttribute("navigating",!1))}else e.preventDefault(),this._focusedColumnOrder=void 0,L.focus(),this._setInteracting(!1),this.toggleAttribute("navigating",!0);t==="Escape"&&this._hideTooltip(!0)}_predictFocusStepTarget(e,t){let H=[this.$.table,this._headerFocusable,this.__emptyState?this.$.emptystatecell:this._itemsFocusable,this._footerFocusable,this.$.focusexit],r=H.indexOf(e);for(r+=t;r>=0&&r<=H.length-1;){let L=H[r];if(L&&!this.__rowFocusMode&&(L=H[r].parentNode),!L||L.hidden)r+=t;else break}let i=H[r];if(i&&!this.__isHorizontallyInViewport(i)){let L=this._getColumnsInOrder().find(o=>this.__isColumnInViewport(o));if(L)if(i===this._headerFocusable)i=L._headerCell;else if(i===this._itemsFocusable){let o=i._column._cells.indexOf(i);i=L._cells[o]}else i===this._footerFocusable&&(i=L._footerCell)}return i}_onTabKeyDown(e){let t=this._predictFocusStepTarget(e.composedPath()[0],e.shiftKey?-1:1);t&&(e.stopPropagation(),t===this._itemsFocusable&&(this.__ensureFlatIndexInViewport(this._focusedItemIndex),this.__updateItemsFocusable(),t=this._itemsFocusable),t.focus(),t!==this.$.table&&t!==this.$.focusexit&&e.preventDefault(),this.toggleAttribute("navigating",!0))}_onSpaceKeyDown(e){e.preventDefault();let t=e.composedPath()[0],H=Z5(t);(H||!t._content||!t._content.firstElementChild)&&this.dispatchEvent(new CustomEvent(H?"row-activate":"cell-activate",{detail:{model:this.__getRowModel(H?t:t.parentElement)}}))}_onKeyUp(e){if(!/^( |SpaceBar)$/u.test(e.key)||this.interacting)return;e.preventDefault();let t=e.composedPath()[0],H=t._content&&t._content.firstElementChild||t,r=this.hasAttribute("navigating"),i=new MouseEvent("click",{shiftKey:e.shiftKey,bubbles:!0,composed:!0,cancelable:!0});i.skipCellActivate=H===t,H.dispatchEvent(i),this.toggleAttribute("navigating",r)}_onFocusIn(e){this._isMousedown||this.toggleAttribute("navigating",!0);let t=e.composedPath()[0];t===this.$.table||t===this.$.focusexit?(this._isMousedown||this._predictFocusStepTarget(t,t===this.$.table?1:-1).focus(),this._setInteracting(!1)):this._detectInteracting(e)}_onFocusOut(e){this.toggleAttribute("navigating",!1),this._detectInteracting(e),this._hideTooltip(),this._focusedCell=null}_onContentFocusIn(e){let{section:t,cell:H,row:r}=this._getGridEventLocation(e);if(!(!H&&!this.__rowFocusMode)&&(this._detectInteracting(e),t&&(H||r)))if(this._activeRowGroup=t,t===this.$.header?this._headerFocusable=this.__getFocusable(r,H):t===this.$.items?(this._itemsFocusable=this.__getFocusable(r,H),this._focusedItemIndex=r.index):t===this.$.footer&&(this._footerFocusable=this.__getFocusable(r,H)),H){let i=this.getEventContext(e);this.__pendingBodyCellFocus=this.loading&&i.section==="body",!this.__pendingBodyCellFocus&&H!==this.$.emptystatecell&&H.dispatchEvent(new CustomEvent("cell-focus",{bubbles:!0,composed:!0,detail:{context:i}})),this._focusedCell=H._focusButton||H,t1()&&e.target===H&&this._showTooltip(e)}else this._focusedCell=null}__dispatchPendingBodyCellFocus(){this.__pendingBodyCellFocus&&this.shadowRoot.activeElement===this._itemsFocusable&&this._itemsFocusable.dispatchEvent(new Event("focusin",{bubbles:!0,composed:!0}))}__getFocusable(e,t){return this.__rowFocusMode?e:t._focusButton||t}_detectInteracting(e){let t=e.composedPath().some(H=>H.localName==="slot"&&this.shadowRoot.contains(H));this._setInteracting(t),this.__updateHorizontalScrollPosition()}_updateGridSectionFocusTarget(e){if(!e)return;let t=this._getGridSectionFromFocusTarget(e),H=this.interacting&&t===this._activeRowGroup;e.tabIndex=H?-1:0}_preventScrollerRotatingCellFocus(){this._activeRowGroup===this.$.items&&(this.__preventScrollerRotatingCellFocusDebouncer=g.debounce(this.__preventScrollerRotatingCellFocusDebouncer,K,()=>{let e=this._activeRowGroup===this.$.items;this._getRenderedRows().some(H=>H.index===this._focusedItemIndex)?(this.__updateItemsFocusable(),e&&!this.__rowFocusMode&&(this._focusedCell=this._itemsFocusable),this._navigatingIsHidden&&(this.toggleAttribute("navigating",!0),this._navigatingIsHidden=!1)):e&&(this._focusedCell=null,this.hasAttribute("navigating")&&(this._navigatingIsHidden=!0,this.toggleAttribute("navigating",!1)))}))}_getColumns(e,t){let H=this._columnTree.length-1;return e===this.$.header?H=t:e===this.$.footer&&(H=this._columnTree.length-1-t),this._columnTree[H]}__isValidFocusable(e){return this.$.table.contains(e)&&e.offsetHeight}_resetKeyboardNavigation(){if(!this.$&&this.performUpdate&&this.performUpdate(),["header","footer"].forEach(e=>{if(!this.__isValidFocusable(this[`_${e}Focusable`])){let t=[...this.$[e].children].find(r=>r.offsetHeight),H=t?[...t.children].find(r=>!r.hidden):null;t&&H&&(this[`_${e}Focusable`]=this.__getFocusable(t,H))}}),!this.__isValidFocusable(this._itemsFocusable)&&this.$.items.firstElementChild){let e=this.__getFirstVisibleItem(),t=e?[...e.children].find(H=>!H.hidden):null;t&&e&&(this._focusedColumnOrder=void 0,this._itemsFocusable=this.__getFocusable(e,t))}else this.__updateItemsFocusable()}_scrollHorizontallyToCell(e){if(e.hasAttribute("frozen")||e.hasAttribute("frozen-to-end")||E1(e))return;let t=e.getBoundingClientRect(),H=e.parentNode,r=Array.from(H.children).indexOf(e),i=this.$.table.getBoundingClientRect(),L=this.$.table.clientWidth-this.$.table.offsetWidth,o=i.left-(this.__isRTL?L:0),n=i.right+(this.__isRTL?0:L);for(let s=r-1;s>=0;s--){let a=H.children[s];if(!(a.hasAttribute("hidden")||E1(a))&&(a.hasAttribute("frozen")||a.hasAttribute("frozen-to-end"))){o=a.getBoundingClientRect().right;break}}for(let s=r+1;s<H.children.length;s++){let a=H.children[s];if(!(a.hasAttribute("hidden")||E1(a))&&(a.hasAttribute("frozen")||a.hasAttribute("frozen-to-end"))){n=a.getBoundingClientRect().left;break}}t.left<o&&(this.$.table.scrollLeft+=t.left-o),t.right>n&&(this.$.table.scrollLeft+=t.right-n)}_getGridEventLocation(e){let t=e.__composedPath||e.composedPath(),H=t.indexOf(this.$.table),r=H>=1?t[H-1]:null,i=H>=2?t[H-2]:null,L=H>=3?t[H-3]:null;return{section:r,row:i,cell:L}}_getGridSectionFromFocusTarget(e){return e===this._headerFocusable?this.$.header:e===this._itemsFocusable?this.$.items:e===this._footerFocusable?this.$.footer:null}};var l4=V=>class extends V{static get properties(){return{__hostVisible:{type:Boolean,value:!1},__tableRect:Object,__headerRect:Object,__itemsRect:Object,__footerRect:Object}}ready(){super.ready();let C=new ResizeObserver(e=>{e.findLast(({target:o})=>o===this)&&(this.__hostVisible=this.checkVisibility());let H=e.findLast(({target:o})=>o===this.$.table);H&&(this.__tableRect=H.contentRect);let r=e.findLast(({target:o})=>o===this.$.header);r&&(this.__headerRect=r.contentRect);let i=e.findLast(({target:o})=>o===this.$.items);i&&(this.__itemsRect=i.contentRect);let L=e.findLast(({target:o})=>o===this.$.footer);L&&(this.__footerRect=L.contentRect)});C.observe(this),C.observe(this.$.table),C.observe(this.$.header),C.observe(this.$.items),C.observe(this.$.footer)}};var p4=V=>class extends V{static get properties(){return{detailsOpenedItems:{type:Array,value:()=>[],sync:!0},rowDetailsRenderer:{type:Function,sync:!0},_detailsCells:{type:Array},__detailsOpenedKeys:{type:Object,computed:"__computeDetailsOpenedKeys(itemIdPath, detailsOpenedItems)"}}}static get observers(){return["_detailsOpenedItemsChanged(detailsOpenedItems, rowDetailsRenderer)","_rowDetailsRendererChanged(rowDetailsRenderer)"]}ready(){super.ready(),this._detailsCellResizeObserver=new ResizeObserver(e=>{e.forEach(({target:t})=>{this._updateDetailsCellHeight(t.parentElement)})})}_rowDetailsRendererChanged(e){e&&this._columnTree&&this._getRenderedRows().forEach(t=>{if(!t.querySelector("[part~=details-cell]")){this.__initRow(t,this._columnTree[this._columnTree.length-1]),this.__updateRow(t);return}t.hasAttribute("details-opened")&&this.__updateRow(t)})}_detailsOpenedItemsChanged(e,t){this._getRenderedRows().forEach(H=>{H.hasAttribute("details-opened")!==!!(t&&this._isDetailsOpened(H._item))&&this.__updateRow(H)})}_configureDetailsCell(e){O(e,"cell",!0),O(e,"details-cell",!0),e.toggleAttribute("frozen",!0),this._detailsCellResizeObserver.observe(e)}_toggleDetailsCell(e,t){let H=e.querySelector('[part~="details-cell"]');H&&(H.hidden=!t,!H.hidden&&this.rowDetailsRenderer&&(H._renderer=this.rowDetailsRenderer))}_updateDetailsCellHeight(e){let t=e.querySelector('[part~="details-cell"]');t&&(this.__updateDetailsRowPadding(e,t),requestAnimationFrame(()=>this.__updateDetailsRowPadding(e,t)))}__updateDetailsRowPadding(e,t){t.hidden?e.style.removeProperty("padding-bottom"):e.style.setProperty("padding-bottom",`${t.offsetHeight}px`)}_updateDetailsCellHeights(){this._getRenderedRows().forEach(e=>{this._updateDetailsCellHeight(e)})}_isDetailsOpened(e){return this.__detailsOpenedKeys&&this.__detailsOpenedKeys.has(this.getItemId(e))}__computeDetailsOpenedKeys(e,t){let H=t||[],r=new Set;return H.forEach(i=>{r.add(this.getItemId(i))}),r}openItemDetails(e){this._isDetailsOpened(e)||(this.detailsOpenedItems=[...this.detailsOpenedItems,e])}closeItemDetails(e){this._isDetailsOpened(e)&&(this.detailsOpenedItems=this.detailsOpenedItems.filter(t=>!this._itemsEqual(t,e)))}};function _5(V,C){let{scrollLeft:e}=V;return C!=="rtl"?e:V.scrollWidth-V.clientWidth+e}function A4(V,C,e){C!=="rtl"?V.scrollLeft=e:V.scrollLeft=V.clientWidth-V.scrollWidth+e}var y5=class{constructor(C,e){this.host=C,this.scrollTarget=e||C,this.__boundOnScroll=this.__onScroll.bind(this)}hostConnected(){this.initialized||(this.initialized=!0,this.observe())}observe(){let{host:C}=this;this.__resizeObserver=new ResizeObserver(()=>this.__onResize()),this.__resizeObserver.observe(C),[...C.children].forEach(e=>{this.__resizeObserver.observe(e)}),this.__childObserver=new MutationObserver(e=>{e.forEach(({addedNodes:t,removedNodes:H})=>{t.forEach(r=>{r.nodeType===Node.ELEMENT_NODE&&this.__resizeObserver.observe(r)}),H.forEach(r=>{r.nodeType===Node.ELEMENT_NODE&&this.__resizeObserver.unobserve(r)}),t.length===0&&H.length>0&&this.__updateState({sync:!0})})}),this.__childObserver.observe(C,{childList:!0}),this.scrollTarget.addEventListener("scroll",this.__boundOnScroll)}__onResize(){this.__updateState({sync:!1})}__onScroll(){this.__updateState({sync:!0})}__updateState({sync:C}){cancelAnimationFrame(this.__resizeRaf);let e=this.__readState();C?this.__writeState(e):this.__resizeRaf=requestAnimationFrame(()=>this.__writeState(e))}__readState(){let C=this.scrollTarget,e="";C.scrollTop>0&&(e+=" top"),Math.ceil(C.scrollTop)<Math.ceil(C.scrollHeight-C.clientHeight)&&(e+=" bottom");let t=Math.abs(C.scrollLeft);return t>0&&(e+=" start"),Math.ceil(t)<Math.ceil(C.scrollWidth-C.clientWidth)&&(e+=" end"),{overflow:e.trim()}}__writeState({overflow:C}){C?this.host.setAttribute("overflow",C):this.host.removeAttribute("overflow")}};var c4={SCROLLING:500,UPDATE_CONTENT_VISIBILITY:100},m4=V=>class extends V{static get properties(){return{columnRendering:{type:String,value:"eager",sync:!0},_frozenCells:{type:Array,value:()=>[]},_frozenToEndCells:{type:Array,value:()=>[]}}}static get observers(){return["__columnRenderingChanged(_columnTree, columnRendering)"]}get _scrollLeft(){return this.$.table.scrollLeft}get _scrollTop(){return this.$.table.scrollTop}set _scrollTop(e){this.$.table.scrollTop=e}get _lazyColumns(){return this.columnRendering==="lazy"}ready(){super.ready(),this.scrollTarget=this.$.table,this.$.items.addEventListener("focusin",e=>{let t=e.composedPath(),H=t[t.indexOf(this.$.items)-1];if(H){if(!this._isMousedown){let r=this.$.table.clientHeight,i=this.$.header.clientHeight,L=this.$.footer.clientHeight,o=r-i-L,s=H.clientHeight>o?e.target:H;this.__scrollIntoViewport(s)}this.$.table.contains(e.relatedTarget)||this.$.table.dispatchEvent(new CustomEvent("virtualizer-element-focused",{detail:{element:H}}))}}),this.$.table.addEventListener("scroll",()=>this._afterScroll()),this.__overflowController=new y5(this,this.$.table),this.addController(this.__overflowController)}_scrollToFlatIndex(e){e=Math.min(this._flatSize-1,Math.max(0,e)),this.__virtualizer.scrollToIndex(e);let t=[...this.$.items.children].find(H=>H.index===e);this.__scrollIntoViewport(t)}scrollToColumn(e){if(!this._columnTree){this.__pendingScrollToColumn=e;return}let t=this._getColumnsInOrder(),H;if(typeof e=="number"){if(H=t[e],!H){console.warn(`Column index ${e} is out of bounds`);return}}else if(H=e,!t.includes(H)){console.warn("Column is not a visible column of this grid");return}H.frozen||H.frozenToEnd||(this._scrollHorizontallyToCell(H._headerCell),this.__updateHorizontalScrollPosition(),this.__updateColumnsBodyContentHidden())}__scrollToPendingColumn(){if(this.__pendingScrollToColumn!==void 0){let e=this.__pendingScrollToColumn;delete this.__pendingScrollToColumn,this.scrollToColumn(e)}}__scrollIntoViewport(e){if(!e)return;let t=e.getBoundingClientRect(),H=getComputedStyle(e),r=t.top+parseInt(H.scrollMarginTop||0),i=t.bottom+parseInt(H.scrollMarginBottom||0),L=this.$.footer.getBoundingClientRect().top,o=this.$.header.getBoundingClientRect().bottom;i>L?this.$.table.scrollTop+=i-L:r<o&&(this.$.table.scrollTop-=o-r)}_scheduleScrolling(){this._scrollingFrame||(this._scrollingFrame=requestAnimationFrame(()=>this.$.scroller.toggleAttribute("scrolling",!0))),this._debounceScrolling=g.debounce(this._debounceScrolling,F.after(c4.SCROLLING),()=>{cancelAnimationFrame(this._scrollingFrame),delete this._scrollingFrame,this.$.scroller.toggleAttribute("scrolling",!1)})}_afterScroll(){this.__updateHorizontalScrollPosition(),this.hasAttribute("reordering")||this._scheduleScrolling(),this.hasAttribute("navigating")||this._hideTooltip(!0),this._debounceColumnContentVisibility=g.debounce(this._debounceColumnContentVisibility,F.after(c4.UPDATE_CONTENT_VISIBILITY),()=>{this._lazyColumns&&this.__cachedScrollLeft!==this._scrollLeft&&(this.__cachedScrollLeft=this._scrollLeft,this.__updateColumnsBodyContentHidden())})}__updateColumnsBodyContentHidden(){if(!this._columnTree||!this._areSizerCellsAssigned())return;this.__scrollToPendingColumn();let e=this._getColumnsInOrder(),t=!1;if(e.forEach(H=>{let r=this._lazyColumns&&!this.__isColumnInViewport(H);H._bodyContentHidden!==r&&(t=!0,H._cells.forEach(i=>{if(i!==H._sizerCell){if(r)i.remove();else if(i.__parentRow){let L=[...i.__parentRow.children].find(o=>e.indexOf(o._column)>e.indexOf(H));i.__parentRow.insertBefore(i,L)}}})),H._bodyContentHidden=r}),t&&this._frozenCellsChanged(),this._lazyColumns){let H=[...e].reverse().find(L=>L.frozen),r=this.__getColumnEnd(H),i=e.find(L=>!L.frozen&&!L._bodyContentHidden);this.__lazyColumnsStart=this.__getColumnStart(i)-r,this.$.items.style.setProperty("--_grid-lazy-columns-start",`${this.__lazyColumnsStart}px`),this._resetKeyboardNavigation()}}__getColumnEnd(e){return e?e._sizerCell.offsetLeft+(this.__isRTL?0:e._sizerCell.offsetWidth):this.__isRTL?this.$.table.clientWidth:0}__getColumnStart(e){return e?e._sizerCell.offsetLeft+(this.__isRTL?e._sizerCell.offsetWidth:0):this.__isRTL?this.$.table.clientWidth:0}__isColumnInViewport(e){return e.frozen||e.frozenToEnd?!0:this.__isHorizontallyInViewport(e._sizerCell)}__isHorizontallyInViewport(e){return e.offsetLeft+e.offsetWidth>=this._scrollLeft&&e.offsetLeft<=this._scrollLeft+this.clientWidth}__columnRenderingChanged(e,t){t==="eager"?this.$.scroller.removeAttribute("column-rendering"):this.$.scroller.setAttribute("column-rendering",t),this.__updateColumnsBodyContentHidden()}_frozenCellsChanged(){this._debouncerCacheElements=g.debounce(this._debouncerCacheElements,E,()=>{Array.from(this.shadowRoot.querySelectorAll('[part~="cell"]')).forEach(e=>{e.style.transform=""}),this._frozenCells=Array.prototype.slice.call(this.$.table.querySelectorAll("[frozen]")),this._frozenToEndCells=Array.prototype.slice.call(this.$.table.querySelectorAll("[frozen-to-end]")),this.__updateHorizontalScrollPosition()}),this._debounceUpdateFrozenColumn()}_debounceUpdateFrozenColumn(){this.__debounceUpdateFrozenColumn=g.debounce(this.__debounceUpdateFrozenColumn,E,()=>this._updateFrozenColumn())}_updateFrozenColumn(){if(!this._columnTree)return;let e=this._columnTree[this._columnTree.length-1].slice(0);e.sort((r,i)=>r._order-i._order);let t,H;for(let r=0;r<e.length;r++){let i=e[r];i._lastFrozen=!1,i._firstFrozenToEnd=!1,H===void 0&&i.frozenToEnd&&!i.hidden&&(H=r),i.frozen&&!i.hidden&&(t=r)}t!==void 0&&(e[t]._lastFrozen=!0),H!==void 0&&(e[H]._firstFrozenToEnd=!0),this.__updateColumnsBodyContentHidden()}__updateHorizontalScrollPosition(){if(!this._columnTree)return;let e=this.$.table.scrollWidth,t=this.$.table.clientWidth,H=Math.max(0,this.$.table.scrollLeft),r=_5(this.$.table,this.getAttribute("dir")),i=`translate(${-H}px, 0)`;this.$.header.style.transform=i,this.$.footer.style.transform=i,this.$.items.style.transform=i;let L=this.__isRTL?r+t-e:H;this.__horizontalScrollPosition=L;let o=`translate(${L}px, 0)`;this._frozenCells.forEach(A=>{A.style.transform=o});let n=this.__isRTL?r:H+t-e,s=`translate(${n}px, 0)`,a=s;if(this._lazyColumns&&this._areSizerCellsAssigned()){let A=this._getColumnsInOrder(),f=[...A].reverse().find(Y=>!Y.frozenToEnd&&!Y._bodyContentHidden),x=this.__getColumnEnd(f),Z=A.find(Y=>Y.frozenToEnd),k=this.__getColumnStart(Z);a=`translate(${n+(k-x)+this.__lazyColumnsStart}px, 0)`}this._frozenToEndCells.forEach(A=>{this.$.items.contains(A)?A.style.transform=a:A.style.transform=s});let d=this.shadowRoot.querySelector("[part~='row']:focus");d&&this.__updateRowScrollPositionProperty(d);let p=this.$.header.querySelector("[part~='last-header-row']");p&&this.__updateRowScrollPositionProperty(p);let c=this.$.footer.querySelector("[part~='first-footer-row']");c&&this.__updateRowScrollPositionProperty(c)}__updateRowScrollPositionProperty(e){if(!(e instanceof HTMLTableRowElement))return;let t=`${this.__horizontalScrollPosition}px`;e.style.getPropertyValue("--_grid-horizontal-scroll-position")!==t&&e.style.setProperty("--_grid-horizontal-scroll-position",t)}_areSizerCellsAssigned(){return this._getColumnsInOrder().every(e=>e._sizerCell)}};var h4=V=>class extends V{static get properties(){return{selectedItems:{type:Object,notify:!0,value:()=>[],sync:!0},isItemSelectable:{type:Function},__selectedKeys:{type:Object,computed:"__computeSelectedKeys(itemIdPath, selectedItems)"}}}static get observers(){return["__selectedItemsChanged(itemIdPath, selectedItems, isItemSelectable)"]}_isSelected(e){return this.__selectedKeys.has(this.getItemId(e))}__isItemSelectable(e){return!this.isItemSelectable||!e?!0:this.isItemSelectable(e)}selectItem(e){this._isSelected(e)||(this.selectedItems=[...this.selectedItems,e])}deselectItem(e){this._isSelected(e)&&(this.selectedItems=this.selectedItems.filter(t=>!this._itemsEqual(t,e)))}updated(e){super.updated(e),e.has("isItemSelectable")&&this.dispatchEvent(new CustomEvent("is-item-selectable-changed"))}__selectedItemsChanged(){this._getRenderedRows().forEach(e=>{(e.hasAttribute("selected")!==this._isSelected(e._item)||e.hasAttribute("nonselectable")!==!this.__isItemSelectable(e._item))&&this.__updateRow(e)})}__computeSelectedKeys(e,t){let H=t||[],r=new Set;return H.forEach(i=>{r.add(this.getItemId(i))}),r}};var u4="prepend",v4=V=>class extends V{static get properties(){return{multiSort:{type:Boolean,value:!1},multiSortPriority:{type:String,value:()=>u4},multiSortOnShiftClick:{type:Boolean,value:!1},_sorters:{type:Array,value:()=>[]},_previousSorters:{type:Array,value:()=>[]}}}static setDefaultMultiSortPriority(e){u4=["append","prepend"].includes(e)?e:"prepend"}ready(){super.ready(),this.addEventListener("sorter-changed",this._onSorterChanged)}_onSorterChanged(e){let t=e.target;e.stopPropagation(),t._grid=this,this.__updateSorter(t,e.detail.shiftClick,e.detail.fromSorterClick),this.__applySorters()}__removeSorters(e){e.length!==0&&(this._sorters=this._sorters.filter(t=>!e.includes(t)),this.__applySorters())}__updateSortOrders(){this._sorters.forEach(t=>{t._order=null});let e=this._getActiveSorters();e.length>1&&e.forEach((t,H)=>{t._order=H})}__updateSorter(e,t,H){if(!e.direction&&!this._sorters.includes(e))return;e._order=null;let r=this._sorters.filter(i=>i!==e);this.multiSort&&(!this.multiSortOnShiftClick||!H)||this.multiSortOnShiftClick&&t?this.multiSortPriority==="append"?this._sorters=[...r,e]:this._sorters=[e,...r]:(e.direction||this.multiSortOnShiftClick)&&(this._sorters=e.direction?[e]:[],r.forEach(i=>{i._order=null,i.direction=null}))}__applySorters(){this.__updateSortOrders(),this.dataProvider&&this.isAttached&&JSON.stringify(this._previousSorters)!==JSON.stringify(this._mapSorters())&&this.__debounceClearCache(),this.__a11yUpdateSorters(),this._previousSorters=this._mapSorters()}_getActiveSorters(){return this._sorters.filter(e=>e.direction&&e.isConnected)}_mapSorters(){return this._getActiveSorters().map(e=>({path:e.path,direction:e.direction}))}};var x4=V=>class extends V{static get properties(){return{cellPartNameGenerator:{type:Function,sync:!0}}}static get observers(){return["__cellPartNameGeneratorChanged(cellPartNameGenerator)"]}__cellPartNameGeneratorChanged(){this.generateCellPartNames()}generateCellPartNames(){U(this.$.items,e=>{e.hidden||this._generateCellPartNames(e,this.__getRowModel(e))})}_generateCellPartNames(e,t){a1(e,H=>{if(H.__generatedParts&&H.__generatedParts.forEach(r=>{O(H,r,null)}),this.cellPartNameGenerator&&!e.hasAttribute("loading")){let r=this.cellPartNameGenerator(H._column,t);H.__generatedParts=r&&r.split(" ").filter(i=>i.length>0),H.__generatedParts&&H.__generatedParts.forEach(i=>{O(H,i,!0)})}})}};var f4=V=>class extends V4(H4(L4(n4(Y7(m4(h4(v4(p4(d4(X7(s4(r4(i4(M4(o4(x4(W1(l4(V))))))))))))))))))){static get observers(){return["_columnTreeChanged(_columnTree)","_flatSizeChanged(_flatSize, __virtualizer, _hasData, _columnTree)"]}static get properties(){return{_safari:{type:Boolean,value:Q1},_ios:{type:Boolean,value:A2},_firefox:{type:Boolean,value:k7},_android:{type:Boolean,value:B3},_touchDevice:{type:Boolean,value:J1},allRowsVisible:{type:Boolean,value:!1,reflectToAttribute:!0},isAttached:{value:!1},__gridElement:{type:Boolean,value:!0},__hasEmptyStateContent:{type:Boolean,value:!1},__emptyState:{type:Boolean,computed:"__computeEmptyState(_flatSize, __hasEmptyStateContent)"}}}get _firstVisibleIndex(){let C=this.__getFirstVisibleItem();return C?C.index:void 0}get _lastVisibleIndex(){let C=this.__getLastVisibleItem();return C?C.index:void 0}connectedCallback(){super.connectedCallback(),this.isAttached=!0,this.__virtualizer.hostConnected()}disconnectedCallback(){super.disconnectedCallback(),this.isAttached=!1,this._hideTooltip(!0)}__getFirstVisibleItem(){return this._getRenderedRows().find(C=>this._isInViewport(C))}__getLastVisibleItem(){return this._getRenderedRows().reverse().find(C=>this._isInViewport(C))}_isInViewport(C){let e=this.$.table.getBoundingClientRect(),t=C.getBoundingClientRect(),H=this.$.header.getBoundingClientRect().height,r=this.$.footer.getBoundingClientRect().height;return t.bottom>e.top+H&&t.top<e.bottom-r}_getRenderedRows(){return Array.from(this.$.items.children).filter(C=>!C.hidden).sort((C,e)=>C.index-e.index)}_getRowContainingNode(C){let e=L3("vaadin-grid-cell-content",C);return e?e.assignedSlot.parentElement.parentElement:void 0}_isItemAssignedToRow(C,e){let t=this.__getRowModel(e);return this.getItemId(C)===this.getItemId(t.item)}ready(){super.ready(),r5(this,""),r5(this.$.scroller,""),this.__virtualizer=new v5({createElements:C=>this.__createVirtualizerElements(C),updateElement:(C,e)=>{this.__updateVirtualizerElement(C,e)},scrollContainer:this.$.items,scrollTarget:this.$.table,reorderElements:!0,__disableHeightPlaceholder:!0}),this._tooltipController=new D(this),this.addController(this._tooltipController),this._tooltipController.setManual(!0),this.__emptyStateContentObserver=new Q(this.$.emptystateslot,({currentNodes:C})=>{this.$.emptystatecell._content=C[0],this.__hasEmptyStateContent=!!this.$.emptystatecell._content})}updated(C){super.updated(C),C.has("__hostVisible")&&!C.get("__hostVisible")&&(this._resetKeyboardNavigation(),requestAnimationFrame(()=>this.__scrollToPendingIndexes())),(C.has("__headerRect")||C.has("__footerRect")||C.has("__itemsRect"))&&setTimeout(()=>this.__updateMinHeight()),C.has("__tableRect")&&(setTimeout(()=>this.__updateColumnsBodyContentHidden()),this.__updateHorizontalScrollPosition())}__getBodyCellCoordinates(C){if(this.$.items.contains(C)&&C.localName==="td")return{item:C.parentElement._item,column:C._column}}__focusBodyCell({item:C,column:e}){let t=this._getRenderedRows().find(r=>r._item===C),H=t&&[...t.children].find(r=>r._column===e);H&&H.focus()}_focusFirstVisibleRow(){let C=this.__getFirstVisibleItem();this.__rowFocusMode=!0,C.focus()}_flatSizeChanged(C,e,t,H){if(e&&t&&H){let r=this.shadowRoot.activeElement,i=this.__getBodyCellCoordinates(r),L=e.size||0;e.size=C,e.update(L-1,L-1),C<L&&e.update(C-1,C-1),i&&r.parentElement.hidden&&this.__focusBodyCell(i),this._resetKeyboardNavigation()}}__createVirtualizerElements(C){let e=[];for(let t=0;t<C;t++){let H=document.createElement("tr");H.setAttribute("role","row"),H.setAttribute("tabindex","-1"),O(H,"row",!0),O(H,"body-row",!0),this._columnTree&&this.__initRow(H,this._columnTree[this._columnTree.length-1],"body",!1,!0),e.push(H)}return this._columnTree&&this._columnTree[this._columnTree.length-1].forEach(t=>{t.isConnected&&t._cells&&(t._cells=[...t._cells])}),e}_createCell(C,e){let H=`vaadin-grid-cell-content-${this._contentIndex=this._contentIndex+1||0}`,r=document.createElement("vaadin-grid-cell-content");r.setAttribute("slot",H);let i=document.createElement(C);i.id=H.replace("-content-","-"),i.setAttribute("role",C==="td"?"gridcell":"columnheader"),!B3&&!A2&&(i.addEventListener("mouseenter",o=>{this.$.scroller.hasAttribute("scrolling")||this._showTooltip(o)}),i.addEventListener("mouseleave",()=>{this._hideTooltip()}),i.addEventListener("mousedown",()=>{this._hideTooltip(!0)}));let L=document.createElement("slot");if(L.setAttribute("name",H),e?._focusButtonMode){let o=document.createElement("div");o.setAttribute("role","button"),o.setAttribute("tabindex","-1"),i.appendChild(o),i._focusButton=o,i.focus=function(n){i._focusButton.focus(n)},o.appendChild(L)}else i.setAttribute("tabindex","-1"),i.appendChild(L);return i._content=r,r.addEventListener("mousedown",()=>{if(p2){let o=n=>{let s=r.contains(this.getRootNode().activeElement),a=n.composedPath().includes(r);!s&&a&&i.focus({preventScroll:!0}),document.removeEventListener("mouseup",o,!0)};document.addEventListener("mouseup",o,!0)}else setTimeout(()=>{r.contains(this.getRootNode().activeElement)||i.focus({preventScroll:!0})})}),i}__initRow(C,e,t="body",H=!1,r=!1){let i=document.createDocumentFragment();a1(C,L=>{L._vacant=!0}),C.innerHTML="",t==="body"&&(C.__cells=[],C.__detailsCell=null),e.filter(L=>!L.hidden).toSorted((L,o)=>L._order-o._order).forEach((L,o,n)=>{let s;if(t==="body"){L._cells||(L._cells=[]),s=L._cells.find(d=>d._vacant),s||(s=this._createCell("td",L),L._onCellKeyDown&&s.addEventListener("keydown",L._onCellKeyDown.bind(L)),L._cells.push(s)),O(s,"cell",!0),O(s,"body-cell",!0),s.__parentRow=C,C.__cells.push(s);let a=C===this.$.sizer;if((!L._bodyContentHidden||a)&&C.appendChild(s),a&&(L._sizerCell=s),o===n.length-1&&this.rowDetailsRenderer){this._detailsCells||(this._detailsCells=[]);let d=this._detailsCells.find(p=>p._vacant)||this._createCell("td");this._detailsCells.indexOf(d)===-1&&this._detailsCells.push(d),d._content.parentElement||i.appendChild(d._content),this._configureDetailsCell(d),d.__parentRow=C,C.appendChild(d),C.__detailsCell=d,this.__a11ySetRowDetailsCell(C,d),d._vacant=!1}r||(L._cells=[...L._cells])}else{let a=t==="header"?"th":"td";H||L.localName==="vaadin-grid-column-group"?(s=L[`_${t}Cell`],s||(s=this._createCell(a),L._onCellKeyDown&&s.addEventListener("keydown",L._onCellKeyDown.bind(L))),s._column=L,C.appendChild(s),L[`_${t}Cell`]=s):(L._emptyCells||(L._emptyCells=[]),s=L._emptyCells.find(d=>d._vacant)||this._createCell(a),s._column=L,C.appendChild(s),L._emptyCells.indexOf(s)===-1&&L._emptyCells.push(s)),O(s,"cell",!0),O(s,`${t}-cell`,!0)}s._content.parentElement||i.appendChild(s._content),s._vacant=!1,s._column=L}),t!=="body"&&this.__debounceUpdateHeaderFooterRowVisibility(C),this.appendChild(i),this._frozenCellsChanged(),this._updateFirstAndLastColumnForRow(C)}__debounceUpdateHeaderFooterRowVisibility(C){C.__debounceUpdateHeaderFooterRowVisibility=g.debounce(C.__debounceUpdateHeaderFooterRowVisibility,E,()=>this.__updateHeaderFooterRowVisibility(C))}__updateHeaderFooterRowVisibility(C){if(!C)return;let e=Array.from(C.children).filter(t=>{let H=t._column;if(H._emptyCells&&H._emptyCells.indexOf(t)>-1)return!1;if(C.parentElement===this.$.header){if(H.headerRenderer)return!0;if(H.header===null)return!1;if(H.path||H.header!==void 0)return!0}else if(H.footerRenderer)return!0;return!1});C.hidden!==!e.length&&(C.hidden=!e.length),C.parentElement===this.$.header&&(this.$.table.toggleAttribute("has-header",this.$.header.querySelector("tr:not([hidden])")),this.__updateHeaderFooterRowParts("header")),C.parentElement===this.$.footer&&(this.$.table.toggleAttribute("has-footer",this.$.footer.querySelector("tr:not([hidden])")),this.__updateHeaderFooterRowParts("footer")),this._resetKeyboardNavigation(),this.__a11yUpdateGridSize(this.size,this._columnTree,this.__emptyState)}__updateVirtualizerElement(C,e){this._preventScrollerRotatingCellFocus(C,e),this._columnTree&&(C.index=e,this.__ensureRowItem(C),this.__ensureRowHierarchy(C),this.__updateRow(C))}_columnTreeChanged(C){this._renderColumnTree(C),this.__updateColumnsBodyContentHidden()}__updateRowOrderParts(C){m1(C,{first:C.index===0,last:C.index===this._flatSize-1,odd:C.index%2!==0,even:C.index%2===0})}__updateRowStateParts(C,{item:e,expanded:t,selected:H,detailsOpened:r}){m1(C,{expanded:t,collapsed:this.__isRowExpandable(C),selected:H,nonselectable:this.__isItemSelectable(e)===!1,"details-opened":r})}__computeEmptyState(C,e){return C===0&&e}_renderColumnTree(C){for(U(this.$.items,e=>{this.__initRow(e,C[C.length-1],"body",!1,!0),this.__updateRow(e)});this.$.header.children.length<C.length;){let e=document.createElement("tr");e.setAttribute("role","row"),e.setAttribute("tabindex","-1"),O(e,"row",!0),O(e,"header-row",!0),this.$.header.appendChild(e);let t=document.createElement("tr");t.setAttribute("role","row"),t.setAttribute("tabindex","-1"),O(t,"row",!0),O(t,"footer-row",!0),this.$.footer.appendChild(t)}for(;this.$.header.children.length>C.length;)this.$.header.removeChild(this.$.header.firstElementChild),this.$.footer.removeChild(this.$.footer.firstElementChild);U(this.$.header,(e,t)=>{this.__initRow(e,C[t],"header",t===C.length-1)}),U(this.$.footer,(e,t)=>{this.__initRow(e,C[C.length-1-t],"footer",t===0)}),this.__initRow(this.$.sizer,C[C.length-1]),this.__updateHeaderFooterRowParts("header"),this.__updateHeaderFooterRowParts("footer"),this._resizeHandler(),this._frozenCellsChanged(),this._updateFirstAndLastColumn(),this._resetKeyboardNavigation(),this.__a11yUpdateHeaderRows(),this.__a11yUpdateFooterRows(),this.generateCellPartNames(),this.__updateHeaderAndFooter()}__updateHeaderFooterRowParts(C){let e=[...this.$[C].querySelectorAll("tr:not([hidden])")];[...this.$[C].children].forEach(t=>{O(t,`first-${C}-row`,t===e.at(0)),O(t,`last-${C}-row`,t===e.at(-1)),j(t).forEach(H=>{O(H,`first-${C}-row-cell`,t===e.at(0)),O(H,`last-${C}-row-cell`,t===e.at(-1))})})}__updateRowLoading(C,e){let t=j(C);h2(C,"loading",e),m2(t,"loading-row-cell",e),e&&this._generateCellPartNames(C)}__updateRow(C){this.__a11yUpdateRowRowindex(C),this.__updateRowOrderParts(C);let e=this.__getRowItem(C);if(e)this.__updateRowLoading(C,!1);else{this.__updateRowLoading(C,!0);return}C._item=e;let t=this.__getRowModel(C);this._toggleDetailsCell(C,t.detailsOpened),this.__a11yUpdateRowLevel(C,t.level),this.__a11yUpdateRowSelected(C,t.selected),this.__updateRowStateParts(C,t),this._generateCellPartNames(C,t),this._filterDragAndDrop(C,t),this.__updateDragSourceParts(C,t),U(C,H=>{if(!(H._column&&!H._column.isConnected)&&H._renderer){let r=H._column||this;H._renderer.call(r,H._content,r,t)}}),this._updateDetailsCellHeight(C),this.__a11yUpdateRowExpanded(C,t.expanded)}_resizeHandler(){this._updateDetailsCellHeights(),this.__updateHorizontalScrollPosition()}__getRowModel(C){return{index:C.index,item:C._item,level:this.__getRowLevel(C),expanded:this._isExpanded(C._item),selected:this._isSelected(C._item),hasChildren:this._hasChildren(C._item),detailsOpened:!!this.rowDetailsRenderer&&this._isDetailsOpened(C._item)}}_showTooltip(C){if(this._tooltipController.node?.isConnected){let t=C.target;if(!this.__isCellFullyVisible(t))return;this._tooltipController.setTarget(t),this._tooltipController.setContext(this.getEventContext(C)),this._tooltipController.open({focus:C.type==="focusin",hover:C.type==="mouseenter"})}}__isCellFullyVisible(C){if(C.hasAttribute("frozen")||C.hasAttribute("frozen-to-end"))return!0;let{left:e,right:t}=this.getBoundingClientRect(),H=[...C.parentNode.children].find(L=>L.hasAttribute("last-frozen"));if(H){let L=H.getBoundingClientRect();e=this.__isRTL?e:L.right,t=this.__isRTL?L.left:t}let r=[...C.parentNode.children].find(L=>L.hasAttribute("first-frozen-to-end"));if(r){let L=r.getBoundingClientRect();e=this.__isRTL?L.right:e,t=this.__isRTL?t:L.left}let i=C.getBoundingClientRect();return i.left>=e&&i.right<=t}_hideTooltip(C){this._tooltipController.close(C)}requestContentUpdate(){this.__updateHeaderAndFooter(),this.__updateVisibleRows()}__updateHeaderAndFooter(){(this._columnTree||[]).forEach(C=>{C.forEach(e=>{e._renderHeaderAndFooter&&e._renderHeaderAndFooter()})})}__updateVisibleRows(C,e){this.__virtualizer?.update(C,e)}__updateMinHeight(){let e=this.$.header.clientHeight,t=this.$.footer.clientHeight,H=this.$.table.offsetHeight-this.$.table.clientHeight,r=e+36+t+H;this.__minHeightStyleSheet||(this.__minHeightStyleSheet=new CSSStyleSheet,this.shadowRoot.adoptedStyleSheets.push(this.__minHeightStyleSheet)),this.__minHeightStyleSheet.replaceSync(`:host { --_grid-min-height: ${r}px; }`)}};var K3=class extends f4(R(b(_(w(v))))){static get is(){return"vaadin-grid"}static get styles(){return q7}render(){return M`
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
    `}};S(K3);var g4=h`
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
`;var Z4=V=>class extends V{static get properties(){return{value:{type:Number,observer:"_valueChanged"},min:{type:Number,value:0,observer:"_minChanged"},max:{type:Number,value:1,observer:"_maxChanged"},indeterminate:{type:Boolean,value:!1,reflectToAttribute:!0}}}static get observers(){return["_normalizedValueChanged(value, min, max)"]}ready(){super.ready(),this.setAttribute("role","progressbar")}_normalizedValueChanged(e,t,H){let r=this._normalizeValue(e,t,H);this.style.setProperty("--vaadin-progress-value",r)}_valueChanged(e){this.setAttribute("aria-valuenow",e)}_minChanged(e){this.setAttribute("aria-valuemin",e)}_maxChanged(e){this.setAttribute("aria-valuemax",e)}_normalizeValue(e,t,H){let r;return!e&&e!==0?r=0:t>=H?r=1:(r=(e-t)/(H-t),r=Math.min(Math.max(r,0),1)),r}};var Q3=class extends Z4(R(b(_(w(v))))){static get is(){return"vaadin-progress-bar"}static get styles(){return g4}render(){return M`
      <div part="bar">
        <div part="value"></div>
      </div>
    `}};S(Q3);var S4=h`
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
`;var J3=class extends b(I(_(w(v)))){static get is(){return"vaadin-input-container"}static get styles(){return S4}static get properties(){return{disabled:{type:Boolean,reflectToAttribute:!0},readonly:{type:Boolean,reflectToAttribute:!0},invalid:{type:Boolean,reflectToAttribute:!0}}}render(){return M`
      <slot name="prefix"></slot>
      <slot></slot>
      <slot name="suffix"></slot>
    `}ready(){super.ready(),this.addEventListener("pointerdown",C=>{C.target===this&&C.preventDefault()}),this.addEventListener("click",C=>{C.target===this&&this.shadowRoot.querySelector("slot:not([name])").assignedNodes({flatten:!0}).forEach(e=>e.focus&&e.focus())})}};S(J3);var _4=h`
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
`;var y4=V=>class extends $1(z1(V)){static get properties(){return{_hasVaadinItemMixin:{value:!0},selected:{type:Boolean,value:!1,reflectToAttribute:!0,observer:"_selectedChanged",sync:!0},_value:String}}get _activeKeys(){return["Enter"," "]}get value(){return this._value??this.textContent.trim()}set value(e){this._value=e}ready(){super.ready();let e=this.getAttribute("value");e!==null&&(this.value=e),this.__shouldAllowFocusWhenDisabled()&&this.style.setProperty("--_vaadin-item-disabled-pointer-events","auto")}focus(e){this.disabled&&!this.__shouldAllowFocusWhenDisabled()||super.focus(e)}_shouldSetActive(e){return!this.disabled&&!(e.type==="keydown"&&e.defaultPrevented)}_selectedChanged(e){this.setAttribute("aria-selected",e)}_disabledChanged(e){super._disabledChanged(e),e&&(this.selected=!1,this.__shouldAllowFocusWhenDisabled()||this.blur())}_onKeyDown(e){super._onKeyDown(e),this._activeKeys.includes(e.key)&&!e.defaultPrevented&&(e.preventDefault(),this.click())}__shouldAllowFocusWhenDisabled(){return!1}};var X3=class extends y4(b(I(_(w(v))))){static get is(){return"vaadin-select-item"}static get styles(){return _4}static get properties(){return{role:{type:String,value:"option",reflectToAttribute:!0}}}render(){return M`
      <span part="checkmark" aria-hidden="true"></span>
      <div part="content">
        <slot></slot>
      </div>
    `}};S(X3);var b4=V=>class extends C1(V){get focused(){return(this._getItems()||[]).find(N1)}get _vertical(){return!0}get _tabNavigation(){return!1}focus(e){let t=this._getFocusableIndex();t>=0&&this._focus(t,e)}_getFocusableIndex(){let e=this._getItems();return Array.isArray(e)?this._getAvailableIndex(e,0,null,t=>!o1(t)):-1}_getItems(){return Array.from(this.children)}_onKeyDown(e){if(super._onKeyDown(e),e.metaKey||e.ctrlKey)return;let{key:t,shiftKey:H}=e,r=this._getItems()||[],i=r.indexOf(this.focused),L,o,s=!this._vertical&&this.getAttribute("dir")==="rtl"?-1:1;this.__isPrevKeyPressed(t,H)?(o=-s,L=i-s):this.__isNextKeyPressed(t,H)?(o=s,L=i+s):t==="Home"?(o=1,L=0):t==="End"&&(o=-1,L=r.length-1),L=this._getAvailableIndex(r,L,o,a=>!o1(a)),!(this._tabNavigation&&t==="Tab"&&(L>i&&e.shiftKey||L<i&&!e.shiftKey||L===i))&&L>=0&&(e.preventDefault(),this._focus(L,{focusVisible:!0,preventScroll:!0},!0))}__isPrevKeyPressed(e,t){return this._vertical?e==="ArrowUp":e==="ArrowLeft"||this._tabNavigation&&e==="Tab"&&t}__isNextKeyPressed(e,t){return this._vertical?e==="ArrowDown":e==="ArrowRight"||this._tabNavigation&&e==="Tab"&&!t}_focus(e,t,H=!1){let r=this._getItems();this._focusItem(r[e],t,H)}_focusItem(e,t){e&&e.focus(t)}_getAvailableIndex(e,t,H,r){let i=e.length,L=t;for(let o=0;typeof L=="number"&&o<i;o+=1,L+=H||1){L<0?L=i-1:L>=i&&(L=0);let n=e[L];if(this._isItemFocusable(n)&&this.__isMatchingItem(n,r))return L}return-1}__isMatchingItem(e,t){return typeof t=="function"?t(e):!0}_isItemFocusable(e){return!e.hasAttribute("disabled")}};var w4=V=>class extends b4(V){static get properties(){return{disabled:{type:Boolean,value:!1,reflectToAttribute:!0},selected:{type:Number,reflectToAttribute:!0,notify:!0,sync:!0},orientation:{type:String,reflectToAttribute:!0,value:""},items:{type:Array,readOnly:!0,notify:!0},_searchBuf:{type:String,value:""}}}static get observers(){return["_enhanceItems(items, orientation, selected, disabled)"]}get _isRTL(){return!this._vertical&&this.getAttribute("dir")==="rtl"}get _scrollerElement(){return console.warn(`Please implement the '_scrollerElement' property in <${this.localName}>`),this}get _vertical(){return this.orientation!=="horizontal"}focus(e){this._observer&&this._observer.flush();let t=Array.isArray(this.items)?this.items:[],H=this._getAvailableIndex(t,0,null,r=>r.tabIndex===0&&!o1(r));H>=0?this._focus(H,e):super.focus(e)}ready(){super.ready(),this.addEventListener("click",t=>this._onClick(t));let e=this.shadowRoot.querySelector("slot:not([name])");this._observer=new Q(e,()=>{this._setItems(this._filterItems([...this.children]))})}_getItems(){return this.items}_enhanceItems(e,t,H,r){if(!r&&e){this.setAttribute("aria-orientation",t||"vertical"),e.forEach(L=>{t?L.setAttribute("orientation",t):L.removeAttribute("orientation")}),this._setFocusable(H<0||!H?0:H);let i=e[H];e.forEach(L=>{L.selected=L===i}),i&&!i.disabled&&this._scrollToItem(H)}}_filterItems(e){return e.filter(t=>t._hasVaadinItemMixin)}_onClick(e){if(e.metaKey||e.shiftKey||e.ctrlKey||e.defaultPrevented)return;let t=this._filterItems(e.composedPath())[0],H;t&&!t.disabled&&(H=this.items.indexOf(t))>=0&&(this.selected=H)}_searchKey(e,t){this._searchReset=g.debounce(this._searchReset,F.after(500),()=>{this._searchBuf=""}),this._searchBuf+=t.toLowerCase(),this.items.some(r=>this.__isMatchingKey(r))||(this._searchBuf=t.toLowerCase());let H=this._searchBuf.length===1?e+1:e;return this._getAvailableIndex(this.items,H,1,r=>this.__isMatchingKey(r)&&getComputedStyle(r).display!=="none")}__isMatchingKey(e){return e.textContent.replace(/[^\p{L}\p{Nd}]/gu,"").toLowerCase().startsWith(this._searchBuf)}_onKeyDown(e){if(e.metaKey||e.ctrlKey)return;let t=e.key,H=this.items.indexOf(this.focused);if(/[\p{L}\p{Nd}]/u.test(t)&&t.length===1){let r=this._searchKey(H,t);r>=0&&this._focus(r);return}super._onKeyDown(e)}_setFocusable(e){e=this._getAvailableIndex(this.items,e,1);let t=this.items[e];this.items.forEach(H=>{H.tabIndex=H===t?0:-1})}_focus(e,t){this.items.forEach((H,r)=>{H.focused=r===e}),this._setFocusable(e),this._scrollToItem(e),super._focus(e,t??{preventScroll:!0})}_scrollToItem(e){let t=this._getItems()[e];t&&t.scrollIntoView({block:"nearest",inline:"nearest"})}_scroll(e){if(this._vertical)this._scrollerElement.scrollTop+=e;else{let t=this.getAttribute("dir")||"ltr",H=_5(this._scrollerElement,t)+e;A4(this._scrollerElement,t,H)}}_isItemFocusable(e){return e.disabled&&e.__shouldAllowFocusWhenDisabled?e.__shouldAllowFocusWhenDisabled():super._isItemFocusable(e)}};var O4=h`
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
`;var Y3=class extends w4(b(I(_(w(v))))){static get is(){return"vaadin-select-list-box"}static get styles(){return O4}static get properties(){return{orientation:{readOnly:!0}}}get _scrollerElement(){return this.shadowRoot.querySelector('[part="items"]')}render(){return M`
      <div part="items">
        <slot></slot>
      </div>
    `}ready(){super.ready(),this.setAttribute("role","listbox")}};S(Y3);var k4=h`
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
`;var e0={start:"top",end:"bottom"},C0={start:"left",end:"right"},T4=new ResizeObserver(V=>{setTimeout(()=>{V.forEach(C=>{C.target.__overlay&&C.target.__overlay._updatePosition()})})}),E4=V=>class extends V{static get properties(){return{positionTarget:{type:Object,value:null,sync:!0},horizontalAlign:{type:String,value:"start",sync:!0},verticalAlign:{type:String,value:"top",sync:!0},noHorizontalOverlap:{type:Boolean,value:!1,sync:!0},noVerticalOverlap:{type:Boolean,value:!1,sync:!0},requiredVerticalSpace:{type:Number,value:0,sync:!0}}}constructor(){super(),this._hasOverlayPositionMixin=!0,this.__onScroll=this.__onScroll.bind(this),this._updatePosition=this._updatePosition.bind(this)}connectedCallback(){super.connectedCallback(),this.opened&&this.__addUpdatePositionEventListeners()}disconnectedCallback(){super.disconnectedCallback(),this.__removeUpdatePositionEventListeners()}updated(e){if(super.updated(e),e.has("positionTarget")){let H=e.get("positionTarget");this.__oldContentWidth=void 0,this.__oldContentHeight=void 0,(!this.positionTarget&&H||this.positionTarget&&!H&&this.__margins)&&this.__resetPosition()}(e.has("opened")||e.has("positionTarget"))&&this.__updatePositionSettings(this.opened,this.positionTarget),["horizontalAlign","verticalAlign","noHorizontalOverlap","noVerticalOverlap","requiredVerticalSpace"].some(H=>e.has(H))&&this._updatePosition()}__addUpdatePositionEventListeners(){window.visualViewport.addEventListener("resize",this._updatePosition),window.visualViewport.addEventListener("scroll",this.__onScroll,!0),this.__positionTargetAncestorRootNodes=j0(this.positionTarget),this.__positionTargetAncestorRootNodes.forEach(e=>{e.addEventListener("scroll",this.__onScroll,!0)}),this.positionTarget&&(this.__observePositionTargetMove=P7(this.positionTarget,()=>{this._updatePosition()}))}__removeUpdatePositionEventListeners(){window.visualViewport.removeEventListener("resize",this._updatePosition),window.visualViewport.removeEventListener("scroll",this.__onScroll,!0),this.__positionTargetAncestorRootNodes&&(this.__positionTargetAncestorRootNodes.forEach(e=>{e.removeEventListener("scroll",this.__onScroll,!0)}),this.__positionTargetAncestorRootNodes=null),this.__observePositionTargetMove&&(this.__observePositionTargetMove(),this.__observePositionTargetMove=null)}__updatePositionSettings(e,t){if(this.__removeUpdatePositionEventListeners(),t&&(t.__overlay=null,T4.unobserve(t),e&&(this.__addUpdatePositionEventListeners(),t.__overlay=this,T4.observe(t))),e){let H=getComputedStyle(this);this.__margins||(this.__margins={},["top","bottom","left","right"].forEach(r=>{this.__margins[r]=parseInt(H[r],10)})),this._updatePosition(),requestAnimationFrame(()=>this._updatePosition())}}__onScroll(e){e.target instanceof Node&&this._deepContains(e.target)||this._updatePosition()}__resetPosition(){this.__margins=null,Object.assign(this.style,{justifyContent:"",alignItems:"",top:"",bottom:"",left:"",right:""}),$(this,"bottom-aligned",!1),$(this,"top-aligned",!1),$(this,"end-aligned",!1),$(this,"start-aligned",!1)}_updatePosition(){if(!this.positionTarget||!this.opened||!this.__margins)return;let e=this.positionTarget.getBoundingClientRect();if(e.width===0&&e.height===0&&this.opened){this.opened=!1;return}let t=this.__shouldAlignStartVertically(e);this.style.justifyContent=t?"flex-start":"flex-end";let H=this.__isRTL,r=this.__shouldAlignStartHorizontally(e,H),i=!H&&r||H&&!r;this.style.alignItems=i?"flex-start":"flex-end";let L=this.getBoundingClientRect(),o=this.__calculatePositionInOneDimension(e,L,this.noVerticalOverlap,e0,this,t),n=this.__calculatePositionInOneDimension(e,L,this.noHorizontalOverlap,C0,this,r);Object.assign(this.style,o,n),$(this,"bottom-aligned",!t),$(this,"top-aligned",t),$(this,"end-aligned",!i),$(this,"start-aligned",i)}__shouldAlignStartHorizontally(e,t){let H=Math.max(this.__oldContentWidth||0,this.$.overlay.offsetWidth);this.__oldContentWidth=this.$.overlay.offsetWidth;let r=Math.min(window.innerWidth,document.documentElement.clientWidth),i=!t&&this.horizontalAlign==="start"||t&&this.horizontalAlign==="end";return this.__shouldAlignStart(e,H,r,this.__margins,i,this.noHorizontalOverlap,C0)}__shouldAlignStartVertically(e){let t=this.requiredVerticalSpace||Math.max(this.__oldContentHeight||0,this.$.overlay.offsetHeight);this.__oldContentHeight=this.$.overlay.offsetHeight;let H=Math.min(window.innerHeight,document.documentElement.clientHeight),r=this.verticalAlign==="top";return this.__shouldAlignStart(e,t,H,this.__margins,r,this.noVerticalOverlap,e0)}__shouldAlignStart(e,t,H,r,i,L,o){let n=H-e[L?o.end:o.start]-r[o.end],s=e[L?o.start:o.end]-r[o.start],a=i?n:s,p=a>(i?s:n)||a>t;return i===p}__adjustBottomProperty(e,t,H){let r;if(e===t.end){if(t.end===e0.end){let i=Math.min(window.innerHeight,document.documentElement.clientHeight);if(H>i&&this.__oldViewportHeight){let L=this.__oldViewportHeight-i;r=H-L}this.__oldViewportHeight=i}if(t.end===C0.end){let i=Math.min(window.innerWidth,document.documentElement.clientWidth);if(H>i&&this.__oldViewportWidth){let L=this.__oldViewportWidth-i;r=H-L}this.__oldViewportWidth=i}}return r}__calculatePositionInOneDimension(e,t,H,r,i,L){let o=L?r.start:r.end,n=L?r.end:r.start,s=parseFloat(i.style[o]||getComputedStyle(i)[o]),a=this.__adjustBottomProperty(o,r,s),d=t[L?r.start:r.end]-e[H===L?r.end:r.start],p=a?`${a}px`:`${s+d*(L?-1:1)}px`;return{[o]:p,[n]:""}}};var R4=V=>class extends E4(m5(I(V))){static get observers(){return["_updateOverlayWidth(opened, positionTarget)"]}ready(){super.ready(),this.restoreFocusOnClose=!0}get _contentRoot(){return this._rendererRoot}get _rendererRoot(){if(!this.__savedRoot){let e=document.createElement("div");e.setAttribute("slot","overlay"),this.owner.appendChild(e),this.__savedRoot=e}return this.__savedRoot}_shouldCloseOnOutsideClick(e){return!0}_mouseDownListener(e){super._mouseDownListener(e),e.preventDefault()}_getMenuElement(){return Array.from(this._rendererRoot.children).find(e=>e.localName!=="style")}_updateOverlayWidth(e,t){e&&t&&this.style.setProperty("--_vaadin-select-overlay-default-width",`${t.offsetWidth}px`)}requestContentUpdate(){if(super.requestContentUpdate(),this.owner){let e=this._getMenuElement();this.owner._assignMenuElement(e)}}};var t0=class extends R4(b(_(w(v)))){static get is(){return"vaadin-select-overlay"}static get styles(){return[c2,k4]}render(){return M`
      <div id="backdrop" part="backdrop" ?hidden="${!this.withBackdrop}"></div>
      <div part="overlay" id="overlay">
        <div part="content" id="content">
          <slot></slot>
        </div>
      </div>
    `}updated(C){super.updated(C),C.has("renderer")&&this.requestContentUpdate()}};S(t0);var P4=h`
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
`;var H0=class extends U1(b(_(w(v)))){static get is(){return"vaadin-select-value-button"}static get styles(){return P4}render(){return M`
      <div class="vaadin-button-container">
        <span part="label">
          <slot></slot>
        </span>
      </div>
    `}};S(H0);var B4=h`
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
`;var e2=[i5,B4];var F4=h`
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
`;var b5=class{constructor(C,e){this.query=C,this.callback=e,this._boundQueryHandler=this._queryHandler.bind(this)}hostConnected(){this._removeListener(),this._mediaQuery=window.matchMedia(this.query),this._addListener(),this._queryHandler(this._mediaQuery)}hostDisconnected(){this._removeListener()}_addListener(){this._mediaQuery&&this._mediaQuery.addListener(this._boundQueryHandler)}_removeListener(){this._mediaQuery&&this._mediaQuery.removeListener(this._boundQueryHandler),this._mediaQuery=null}_queryHandler(C){typeof this.callback=="function"&&this.callback(C.matches)}};var w5=class extends P{constructor(C){super(C,"value","vaadin-select-value-button",{initializer:(e,t)=>{t._setFocusElement(e),t.ariaTarget=e,t.stateTarget=e,e.setAttribute("aria-haspopup","listbox")}})}};var I4=V=>class extends l1(p1(C1(q1(V)))){static get properties(){return{items:{type:Array,observer:"__itemsChanged"},opened:{type:Boolean,value:!1,notify:!0,observer:"_openedChanged",reflectToAttribute:!0,sync:!0},renderer:{type:Object},value:{type:String,value:"",notify:!0,observer:"_valueChanged",sync:!0},name:{type:String},placeholder:{type:String},readonly:{type:Boolean,value:!1,reflectToAttribute:!0},noVerticalOverlap:{type:Boolean,value:!1},_phone:Boolean,_phoneMediaQuery:{value:"(max-width: 450px), (max-height: 450px)"},_inputContainer:Object,_items:Object}}static get delegateAttrs(){return[...super.delegateAttrs,"invalid"]}static get observers(){return["_updateAriaExpanded(opened, focusElement)","_updateSelectedItem(value, _items, placeholder, focusElement)"]}constructor(){super(),this._itemId=`value-${this.localName}-${H5()}`,this._srLabelController=new j1(this),this._srLabelController.slotName="sr-label"}disconnectedCallback(){super.disconnectedCallback(),this.opened=!1}ready(){super.ready(),this._inputContainer=this.shadowRoot.querySelector('[part~="input-field"]'),this._overlayElement=this.$.overlay,this._valueButtonController=new w5(this),this.addController(this._valueButtonController),this.addController(this._srLabelController),this.addController(new b5(this._phoneMediaQuery,e=>{this._phone=e})),this._tooltipController=new D(this),this._tooltipController.setPosition("top"),this._tooltipController.setAriaTarget(this.focusElement),this.addController(this._tooltipController)}updated(e){super.updated(e),e.has("_phone")&&this.toggleAttribute("phone",this._phone)}requestContentUpdate(){this._overlayElement&&this._overlayElement.requestContentUpdate()}_requiredChanged(e){super._requiredChanged(e),e===!1&&this._requestValidation()}__itemsChanged(e,t){(e||t)&&this.requestContentUpdate()}_assignMenuElement(e){e&&e!==this.__lastMenuElement&&(this._menuElement=e,this.__initMenuItems(e),e.addEventListener("items-changed",()=>{this.__initMenuItems(e)}),e.addEventListener("selected-changed",()=>this.__updateValueButton()),e.addEventListener("keydown",t=>this._onKeyDownInside(t),!0),e.addEventListener("click",t=>{let H=t.composedPath().find(r=>r._hasVaadinItemMixin);this.__dispatchChangePending=H?.value!==void 0&&H.value!==this.value,this.opened=!1},!0),this.__lastMenuElement=e),this._menuElement&&this._menuElement.items&&this._updateSelectedItem(this.value,this._menuElement.items)}__initMenuItems(e){e.items&&(this._items=e.items)}_valueChanged(e,t){this.toggleAttribute("has-value",!!e),t!==void 0&&!this.__dispatchChangePending&&this._requestValidation()}_onClick(e){this.disabled||(e.preventDefault(),this.opened=!this.readonly)}_onEscape(e){this.opened&&(e.stopPropagation(),this.opened=!1)}_onToggleMouseDown(e){e.preventDefault(),this.opened||this.focusElement.focus()}_onKeyDown(e){if(super._onKeyDown(e),!(e.altKey||e.shiftKey||e.ctrlKey||e.metaKey)&&e.target===this.focusElement&&!this.readonly&&!this.disabled&&!this.opened){if(/^(Enter|SpaceBar|\s|ArrowDown|Down|ArrowUp|Up)$/u.test(e.key))e.preventDefault(),this.opened=!0;else if(/[\p{L}\p{Nd}]/u.test(e.key)&&e.key.length===1){let H=this._menuElement.selected??-1,r=this._menuElement._searchKey(H,e.key);r>=0&&(this.__dispatchChangePending=!0,this._updateAriaLive(!0),this._menuElement.selected=r)}}}_onKeyDownInside(e){e.key==="Tab"&&(this.focusElement.setAttribute("tabindex","-1"),this._overlayElement.restoreFocusOnClose=!1,this.opened=!1,setTimeout(()=>{this.focusElement.setAttribute("tabindex","0"),this._overlayElement.restoreFocusOnClose=!0}))}_openedChanged(e,t){if(e){if(this.disabled||this.readonly){this.opened=!1;return}this._updateAriaLive(!1);let H=this.hasAttribute("focus-ring");this._openedWithFocusRing=H,H&&this.removeAttribute("focus-ring")}else t&&(this._openedWithFocusRing&&this.setAttribute("focus-ring",""),!this.__dispatchChangePending&&!this._keyboardActive&&this._requestValidation())}_updateAriaExpanded(e,t){t&&t.setAttribute("aria-expanded",e?"true":"false")}_updateAriaLive(e){this.focusElement&&(e?this.focusElement.setAttribute("aria-live","polite"):this.focusElement.removeAttribute("aria-live"))}__attachSelectedItem(e){let t,H=e.getAttribute("label");H?t=this.__createItemElement({label:H}):t=e.cloneNode(!0),t._sourceItem=e,this.__appendValueItemElement(t,this.focusElement),t.selected=!0}__createItemElement(e){let t=document.createElement(e.component||"vaadin-select-item");return e.label&&(t.textContent=e.label),e.value&&(t.value=e.value),e.disabled&&(t.disabled=e.disabled),e.className&&(t.className=e.className),t}__appendValueItemElement(e,t){t.appendChild(e),e.removeAttribute("tabindex"),e.removeAttribute("aria-selected"),e.removeAttribute("role"),e.removeAttribute("focused"),e.removeAttribute("focus-ring"),e.removeAttribute("active"),e.setAttribute("id",this._itemId)}_accessibleNameChanged(e){this._srLabelController.setLabel(e),this._setCustomAriaLabelledBy(e?this._srLabelController.defaultId:null)}_accessibleNameRefChanged(e){this._setCustomAriaLabelledBy(e)}_setCustomAriaLabelledBy(e){let t=this._getLabelIdWithItemId(e);this._fieldAriaController.setLabelId(t,!0)}_getLabelIdWithItemId(e){let H=(this._items?this._items[this._menuElement.selected]:!1)||this.placeholder?this._itemId:"";return e?`${e} ${H}`.trim():null}__updateValueButton(){let e=this.focusElement;if(!e)return;e.innerHTML="";let t=this._items?this._items[this._menuElement.selected]:void 0;if(e.removeAttribute("placeholder"),this._hasContent(t))this.__attachSelectedItem(t);else if(this.placeholder){let r=this.__createItemElement({label:this.placeholder});this.__appendValueItemElement(r,e),e.setAttribute("placeholder","")}!this._valueChanging&&t&&(this._selectedChanging=!0,this.value=t.value||"",this.__dispatchChangePending&&this.__dispatchChange(),delete this._selectedChanging);let H=t||this.placeholder?{newId:this._itemId}:{oldId:this._itemId};A1(e,"aria-labelledby",H),(this.accessibleName||this.accessibleNameRef)&&this._setCustomAriaLabelledBy(this.accessibleNameRef||this._srLabelController.defaultId)}_hasContent(e){if(!e)return!1;let t=!!(e.hasAttribute("label")?e.getAttribute("label"):e.textContent.trim()),H=e.childElementCount>0;return t||H}_updateSelectedItem(e,t,H){if(t){let r=e==null?e:e.toString();this._menuElement.selected=t.reduce((i,L,o)=>i===void 0&&L.value===r?o:i,void 0),this._selectedChanging||(this._valueChanging=!0,this.__updateValueButton(),delete this._valueChanging)}else H&&this.__updateValueButton()}_shouldRemoveFocus(e){return!this.contains(e.relatedTarget)}_setFocused(e){super._setFocused(e),!e&&document.hasFocus()&&this._requestValidation()}checkValidity(){return!this.required||this.readonly||!!this.value}__defaultRenderer(e,t){if(!this.items||this.items.length===0){e.textContent="";return}let H=e.firstElementChild;H||(H=document.createElement("vaadin-select-list-box"),e.appendChild(H)),H.textContent="",this.items.forEach(r=>{H.appendChild(this.__createItemElement(r))})}__dispatchChange(){this._requestValidation(),this.dispatchEvent(new CustomEvent("change",{bubbles:!0})),this.__dispatchChangePending=!1}};var V0=class extends I4(R(b(_(w(v))))){static get is(){return"vaadin-select"}static get styles(){return[e2,Q2,F4]}render(){return M`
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
    `}_onOpenedChanged(C){this.opened=C.detail.value}_onOverlayOpen(){this._menuElement&&this._menuElement.focus({focusVisible:t1()})}};S(V0);var D4=V=>class extends G1(C1(V)){static get properties(){return{clearButtonVisible:{type:Boolean,reflectToAttribute:!0,value:!1}}}get clearElement(){return console.warn(`Please implement the 'clearElement' property in <${this.localName}>`),null}ready(){super.ready(),this.clearElement&&(this.clearElement.addEventListener("mousedown",e=>this._onClearButtonMouseDown(e)),this.clearElement.addEventListener("click",e=>this._onClearButtonClick(e)))}_onClearButtonClick(e){e.preventDefault(),this._onClearAction()}_onClearButtonMouseDown(e){this._shouldKeepFocusOnClearMousedown()&&e.preventDefault(),J1||this.inputElement.focus()}_onEscape(e){super._onEscape(e),this.clearButtonVisible&&this.value&&!this.readonly&&(e.stopPropagation(),this._onClearAction())}_onClearAction(){this._inputElementValue="",this.inputElement.dispatchEvent(new Event("input",{bubbles:!0,composed:!0})),this.inputElement.dispatchEvent(new Event("change",{bubbles:!0}))}_shouldKeepFocusOnClearMousedown(){return N1(this.inputElement)}};var k6=V=>class extends p1(s5(G1(V))){static get constraints(){return["required"]}static get delegateAttrs(){return[...super.delegateAttrs,"required"]}ready(){super.ready(),this._createConstraintsObserver()}checkValidity(){return this.inputElement&&this._hasValidConstraints(this.constructor.constraints.map(e=>this[e]))?this.inputElement.checkValidity():!this.invalid}_hasValidConstraints(e){return e.some(t=>this.__isValidConstraint(t))}_createConstraintsObserver(){this._createMethodObserver(`_constraintsChanged(stateTarget, ${this.constructor.constraints.join(", ")})`)}_constraintsChanged(e,...t){if(!e)return;let H=this._hasValidConstraints(t),r=this.__previousHasConstraints&&!H;(this._hasValue||this.invalid)&&H?this._requestValidation():r&&!this.manualValidation&&this._setInvalid(!1),this.__previousHasConstraints=H}_onChange(e){e.stopPropagation(),this._requestValidation(),this.dispatchEvent(new CustomEvent("change",{detail:{sourceEvent:e},bubbles:e.bubbles,cancelable:e.cancelable}))}__isValidConstraint(e){return!!e||e===0}},$4=T(k6);var N4=V=>class extends L5(l1($4(q1(D4(C1(V)))))){static get properties(){return{allowedCharPattern:{type:String,observer:"_allowedCharPatternChanged"},autoselect:{type:Boolean,value:!1},name:{type:String,reflectToAttribute:!0},placeholder:{type:String,reflectToAttribute:!0},readonly:{type:Boolean,value:!1,reflectToAttribute:!0},title:{type:String,reflectToAttribute:!0}}}static get delegateAttrs(){return[...super.delegateAttrs,"name","type","placeholder","readonly","invalid","title"]}constructor(){super(),this._boundOnPaste=this._onPaste.bind(this),this._boundOnDrop=this._onDrop.bind(this),this._boundOnBeforeInput=this._onBeforeInput.bind(this)}get slotStyles(){let e=this.localName;return[`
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
        `]}_onFocus(e){super._onFocus(e),this.autoselect&&this.inputElement&&this.inputElement.select()}_addInputListeners(e){super._addInputListeners(e),e.addEventListener("paste",this._boundOnPaste),e.addEventListener("drop",this._boundOnDrop),e.addEventListener("beforeinput",this._boundOnBeforeInput)}_removeInputListeners(e){super._removeInputListeners(e),e.removeEventListener("paste",this._boundOnPaste),e.removeEventListener("drop",this._boundOnDrop),e.removeEventListener("beforeinput",this._boundOnBeforeInput)}_onKeyDown(e){super._onKeyDown(e),this.allowedCharPattern&&!this.__shouldAcceptKey(e)&&e.target===this.inputElement&&(e.preventDefault(),this._markInputPrevented())}_markInputPrevented(){this.setAttribute("input-prevented",""),this._preventInputDebouncer=g.debounce(this._preventInputDebouncer,F.after(200),()=>{this.removeAttribute("input-prevented")})}__shouldAcceptKey(e){return e.metaKey||e.ctrlKey||!e.key||e.key.length!==1||this.__allowedCharRegExp.test(e.key)}_onPaste(e){if(this.allowedCharPattern){let t=e.clipboardData.getData("text");this.__allowedTextRegExp.test(t)||(e.preventDefault(),this._markInputPrevented())}}_onDrop(e){if(this.allowedCharPattern){let t=e.dataTransfer.getData("text");this.__allowedTextRegExp.test(t)||(e.preventDefault(),this._markInputPrevented())}}_onBeforeInput(e){this.allowedCharPattern&&e.data&&!this.__allowedTextRegExp.test(e.data)&&(e.preventDefault(),this._markInputPrevented())}_allowedCharPatternChanged(e){if(e)try{this.__allowedCharRegExp=new RegExp(`^${e}$`,"u"),this.__allowedTextRegExp=new RegExp(`^${e}*$`,"u")}catch(t){console.error(t)}}};var O5=V=>class extends N4(V){static get properties(){return{autocomplete:{type:String},autocorrect:{type:String,reflectToAttribute:!0},autocapitalize:{type:String,reflectToAttribute:!0}}}static get delegateAttrs(){return[...super.delegateAttrs,"autocapitalize","autocomplete","autocorrect"]}_inputElementChanged(e){super._inputElementChanged(e),e&&(e.value&&e.value!==this.value&&(console.warn(`Please define value on the <${this.localName}> component!`),e.value=""),this.value&&(e.value=this.value))}_setFocused(e){super._setFocused(e),!e&&document.hasFocus()&&this._requestValidation()}_onInput(e){super._onInput(e),this.invalid&&this._requestValidation()}_valueChanged(e,t){super._valueChanged(e,t),t!==void 0&&this.invalid&&this._requestValidation()}};var z4=V=>class extends O5(V){static get properties(){return{maxlength:{type:Number},minlength:{type:Number},pattern:{type:String}}}static get delegateAttrs(){return[...super.delegateAttrs,"maxlength","minlength","pattern"]}static get constraints(){return[...super.constraints,"maxlength","minlength","pattern"]}constructor(){super(),this._setType("text")}get clearElement(){return this.$.clearButton}ready(){super.ready(),this.addController(new K1(this,e=>{this._setInputElement(e),this._setFocusElement(e),this.stateTarget=e,this.ariaTarget=e})),this.addController(new c1(this.inputElement,this._labelController))}};var r0=class extends z4(b(R(_(w(v))))){static get is(){return"vaadin-text-field"}static get styles(){return[e2]}render(){return M`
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
    `}ready(){super.ready(),this._tooltipController=new D(this),this._tooltipController.setPosition("top"),this._tooltipController.setAriaTarget(this.inputElement),this.addController(this._tooltipController)}_renderSuffix(){return M`
      <slot name="suffix" slot="suffix"></slot>
      <div id="clearButton" part="field-button clear-button" slot="suffix" aria-hidden="true"></div>
    `}};S(r0);var W4=h`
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
`;var k5=new ResizeObserver(V=>{setTimeout(()=>{V.forEach(C=>{C.target.isConnected&&(C.target.resizables?C.target.resizables.forEach(e=>{e._onResize(C.contentRect)}):C.target._onResize(C.contentRect))})})}),T6=V=>class extends V{get _observeParent(){return!1}connectedCallback(){if(super.connectedCallback(),k5.observe(this),this._observeParent){let e=this.parentNode instanceof ShadowRoot?this.parentNode.host:this.parentNode;e.resizables||(e.resizables=new Set,k5.observe(e)),e.resizables.add(this),this.__parent=e}}disconnectedCallback(){super.disconnectedCallback(),k5.unobserve(this);let e=this.__parent;if(this._observeParent&&e){let t=e.resizables;t&&(t.delete(this),t.size===0&&k5.unobserve(e)),this.__parent=null}}_onResize(e){}},U4=T(T6);var T5=class extends P{constructor(C,e){super(C,"textarea","textarea",{initializer:(t,H)=>{let r=H.getAttribute("value");r&&(t.value=r);let i=H.getAttribute("name");i&&t.setAttribute("name",i),t.id=this.defaultId,typeof e=="function"&&e(t)},useUniqueId:!0})}};var G4=V=>class extends U4(O5(V)){static get properties(){return{maxlength:{type:Number},minlength:{type:Number},pattern:{type:String},minRows:{type:Number,value:2,observer:"__minRowsChanged"},maxRows:{type:Number}}}static get delegateAttrs(){return[...super.delegateAttrs,"maxlength","minlength","pattern"]}static get constraints(){return[...super.constraints,"maxlength","minlength","pattern"]}static get observers(){return["__updateMinHeight(minRows, inputElement)","__updateMaxHeight(maxRows, inputElement, _inputField)"]}get clearElement(){return this.$.clearButton}_onResize(){this._updateHeight(),this.__scrollPositionUpdated()}_onScroll(){this.__scrollPositionUpdated()}ready(){super.ready(),this.__textAreaController=new T5(this,e=>{this._setInputElement(e),this._setFocusElement(e),this.stateTarget=e,this.ariaTarget=e}),this.addController(this.__textAreaController),this.addController(new c1(this.inputElement,this._labelController)),this._inputField=this.shadowRoot.querySelector("[part=input-field]"),this._inputField.addEventListener("wheel",e=>{let t=this._inputField.scrollTop;this._inputField.scrollTop+=e.deltaY,t!==this._inputField.scrollTop&&(e.preventDefault(),this.__scrollPositionUpdated())}),this._updateHeight(),this.__scrollPositionUpdated()}__scrollPositionUpdated(){this._inputField.style.setProperty("--_text-area-vertical-scroll-position","0px"),this._inputField.style.setProperty("--_text-area-vertical-scroll-position",`${this._inputField.scrollTop}px`)}_valueChanged(e,t){super._valueChanged(e,t),this._updateHeight()}_updateHeight(){let e=this.inputElement,t=this._inputField;if(!e||!t)return;let H=t.scrollTop,r=parseFloat(e.style.height),i=this.value?this.value.length:0;if(this._oldValueLength>=i){let o=getComputedStyle(t).height,n=getComputedStyle(e).width;t.style.height=o,e.style.maxWidth=n,e.style.alignSelf="flex-start",e.style.height="auto"}this._oldValueLength=i;let L=e.scrollHeight;Math.abs(L-r)<=1?e.style.height=`${r}px`:L>e.clientHeight&&(e.style.height=`${L}px`),e.style.removeProperty("max-width"),e.style.removeProperty("align-self"),t.style.removeProperty("height"),t.scrollTop=H,this.__updateMaxHeight(this.maxRows)}__updateMinHeight(e){this.inputElement&&this.inputElement===this.__textAreaController.defaultNode&&(this.inputElement.rows=Math.max(e,1))}__updateMaxHeight(e){if(!(!this._inputField||!this.inputElement))if(e){let t=getComputedStyle(this.inputElement),H=getComputedStyle(this._inputField),i=parseFloat(t.lineHeight)*e,L=parseFloat(t.paddingTop)+parseFloat(t.paddingBottom)+parseFloat(t.marginTop)+parseFloat(t.marginBottom)+parseFloat(H.borderTopWidth)+parseFloat(H.borderBottomWidth)+parseFloat(H.paddingTop)+parseFloat(H.paddingBottom),o=Math.ceil(i+L);this._inputField.style.setProperty("max-height",`${o}px`)}else this._inputField.style.removeProperty("max-height")}__minRowsChanged(e){e<1&&console.warn("<vaadin-text-area> minRows must be at least 1.")}scrollToStart(){this._inputField.scrollTop=0}scrollToEnd(){this._inputField.scrollTop=this._inputField.scrollHeight}checkValidity(){if(!super.checkValidity())return!1;if(!this.pattern||!this.inputElement.value)return!0;try{let e=this.inputElement.value.match(this.pattern);return e?e[0]===e.input:!1}catch{return!0}}};var i0=class extends G4(b(R(_(w(v))))){static get is(){return"vaadin-text-area"}static get styles(){return[e2,W4]}render(){return M`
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
    `}ready(){super.ready(),this._tooltipController=new D(this),this._tooltipController.setPosition("top"),this._tooltipController.setAriaTarget(this.inputElement),this.addController(this._tooltipController)}};S(i0);var m={},j4={expand:"button.expand_diff",collapse:"button.collapse_diff",expandAll:"button.expand_all",collapseAll:"button.collapse_all",selectAll:"button.select_all",selectNone:"button.select_none",wrapLines:"button.wrap_lines",unwrapLines:"button.unwrap_lines",wrapAllLines:"button.wrap_all_lines",unwrapAllLines:"button.unwrap_all_lines",changeList:"heading.change_list",deletedDevicesPreview:"heading.deleted_devices_preview",retainedDevicesPreview:"heading.retained_devices_preview",gitAccess:"heading.git_access",applyPreview:"heading.git_to_ha",savePreview:"heading.ha_to_git",apply:"action.apply",deleteRetainedDevices:"action.delete_retained_devices",removeDeletedEntries:"action.remove_deleted_entries",revertDeletedDevices:"action.revert_changes",save:"action.save",useGitVersion:"action.use_git_version",useHaVersion:"action.use_ha_version",retryApply:"action.retry_apply",acknowledgeBackup:"action.acknowledge_backup",backupRequired:"message.backup_required",confirmDeletedDevicesDelete:"confirm.deleted_devices_delete",confirmRetainedDevicesDelete:"confirm.retained_devices_delete",reloadHaOps:"action.reload_ha_ops",acknowledgeRisksContinue:"action.acknowledge_risks_continue",versionMismatchTitle:"heading.version_mismatch",versionMismatchWarning:"warning.version_mismatch",includeFile:"label.include_preview_file",area:"label.area",id:"label.id",entityId:"label.entity_id",generatedAt:"label.generated_at",identifiers:"label.identifiers",name:"label.name",manufacturerModel:"label.manufacturer_model",originalName:"label.original_name",originalDeviceClass:"label.original_device_class",retainedDiscoveryTopics:"label.retained_discovery_topics",source:"label.source",deleteLabel:"label.delete",commitSubject:"label.commit_subject",versionChoice:"label.preview_version_choice",loadingDiff:"message.loading_diff",loadingPreviewDiff:"message.loading_preview_diff",unavailableDiff:"text.diff_detail_unavailable",noDeletedDevices:"text.no_deleted_devices",noRetainedDevices:"text.no_retained_devices",retainedPreviewNotice:"notice.retained_devices_preview",retainedDeleteNotice:"notice.retained_devices_delete",deletedDevicesLabel:"label.deleted_devices",deletedEntitiesLabel:"label.deleted_entities",deletedDevicesAndEntitiesLabel:"label.deleted_devices_and_entities",activeEntitiesLabel:"label.active_entities",entitiesToRemoveLabel:"label.entities_to_remove",entitiesRemovedLabel:"label.entities_removed",deletedDevicesPendingNotice:"notice.deleted_devices_pending",pendingDeletedDevicesMessage:"message.pending_deleted_devices",pendingDeletedDevicesRemoved:"text.cleanup_removed",pendingDeletedDevicesTitle:"heading.pending_deleted_devices_diff",pendingDiffUnavailable:"error.pending_diff_unavailable",advancedRawDiff:"heading.advanced_raw_diff",registryChanges:"heading.registry_changes",registryAdded:"text.registry_added",registryRemoved:"text.registry_removed",registryChanged:"text.registry_changed",registryFields:"text.registry_fields",registryReview:"text.registry_review",rawDiffLoadsOnExpand:"text.raw_diff_loads_on_expand",deletedDeviceGroupActiveCount:"text.deleted_device_group_active_count",deletedDeviceGroupRemoveCount:"text.deleted_device_group_remove_count",deletedDeviceGroupEntryCount:"text.deleted_device_group_entry_count",deletedDeviceGroupRemovedEntryCount:"text.deleted_device_group_removed_entry_count",deviceEntryLabel:"label.device_entry",deviceEntriesLabel:"label.device_entries",entityEntryLabel:"label.entity_entry",entityEntriesLabel:"label.entity_entries",proposedRemovalRawDiff:"heading.proposed_removal_raw_diff",deletedDevicePreviousZigbee2mqttApp:"text.deleted_device_previous_zigbee2mqtt_app",conflictDiffTitle:"title.conflict_diff",statusDone:"status.done",statusPendingDecision:"status.pending_decision",confirm:"action.confirm",confirmChanges:"action.confirm_changes"},y=(V,C={})=>{let e=m.catalog?.[V]||V;for(let[t,H]of Object.entries(C))e=e.replaceAll(`{${t}}`,String(H));return e},q4=new Set(["native_inspect_save","native_inspect_apply","native_rollback_apply","native_leave_apply","native_verify_apply","native_reboot_host","native_stop_storage_core","native_start_storage_core"]),K4=new Set(["native_prepare","native_confirm_selection","native_preview","native_review_save","native_save","native_inspect_save","native_history","native_history_diff","native_review_restore","native_review_apply","native_apply","native_inspect_apply","native_rollback_apply","native_leave_apply","native_verify_apply","native_reboot_host","native_stop_storage_core","native_start_storage_core","disk_usage","deleted_devices_preview","retained_devices_preview","retained_devices_delete","select_retained_device","deleted_devices_delete","deleted_devices_confirm","deleted_devices_revert"]),E6=new Set(["deleted_devices_confirm","deleted_devices_revert"]);function u1(V){let C=String(V||"").trim();return!!C&&C!=="unknown"}function R6(V,C){let e=V.currentTarget,t=e.checked;return e.checked=!!C,t}function e9(V){return V.startsWith("@@")?"hunk":V.startsWith("+++")||V.startsWith("---")?"meta":V.startsWith("+")?"add":V.startsWith("-")?"del":V.startsWith("diff --git")?"meta":"ctx"}function P6(V,C){let e=0,t=Math.min(V.length,C.length);for(;e<t&&V[e]===C[e];)e+=1;let H=0,r=Math.min(V.length,C.length)-e;for(;H<r&&V[V.length-H-1]===C[C.length-H-1];)H+=1;return[[e,V.length-H],[e,C.length-H]]}var C9=/\\(?:U[0-9A-Fa-f]{8}|u[0-9A-Fa-f]{4})/g;function B6(V){let C=Number.parseInt(V.slice(2),16);if(C>=55296&&C<=57343)return null;try{return String.fromCodePoint(C)}catch{return null}}function F6(V,C){let[e,t]=C;for(let H of V.matchAll(C9))H.index<t&&e<H.index+H[0].length&&(e=Math.min(e,H.index),t=Math.max(t,H.index+H[0].length));return[e,t]}function g2(V){let C=[],e=0;for(let t of V.matchAll(C9)){t.index>e&&C.push(V.slice(e,t.index));let H=B6(t[0]);C.push(H?M`<span class="unicode-escape" title=${H} data-unicode-char=${H}>${t[0]}</span>`:t[0]),e=t.index+t[0].length}return e<V.length&&C.push(V.slice(e)),C}function I6(V,C){let[e,t]=F6(V,C);return e>=t?g2(V):[...g2(V.slice(0,e)),M`<span class="diff-changed">${g2(V.slice(e,t))}</span>`,...g2(V.slice(t))]}function x2(V,C=null){let e=e9(V),t={add:"diff-add",del:"diff-del",hunk:"diff-hunk",meta:"diff-file",ctx:"diff-context"}[e],H=C&&(e==="add"||e==="del")?[V.slice(0,1),...I6(V.slice(1),C)]:g2(V||" ");return M`<span class=${`line ${e} diff-line ${t}`}>${H}</span>`}function D6(V){let C=String(V||"").split(`
`),e=[],t=0;for(;t<C.length;){let H=[],r=[],i=t;for(;i<C.length&&C[i].startsWith("-")&&!C[i].startsWith("---");)H.push(C[i]),i+=1;for(;i<C.length&&C[i].startsWith("+")&&!C[i].startsWith("+++");)r.push(C[i]),i+=1;if(H.length||r.length){let L=Math.min(H.length,r.length);for(let o=0;o<L;o+=1){let[n,s]=P6(H[o].slice(1),r[o].slice(1));e.push(x2(H[o],n)),e.push(x2(r[o],s))}for(let o of H.slice(L))e.push(x2(o));for(let o of r.slice(L))e.push(x2(o));t=i}else e.push(x2(C[t])),t+=1}return e}function $6(V){let C={add:"diff-add",del:"diff-del",hunk:"diff-hunk",meta:"diff-file",ctx:"diff-context"};return(String(V||"").match(/[^\n]*\n|[^\n]+$/g)||[]).map(e=>M`<span class=${`raw-line ${C[e9(e)]}`}>${e}</span>`)}function N6(){if(globalThis.crypto?.randomUUID)return globalThis.crypto.randomUUID();let V=new Uint8Array(16);if(globalThis.crypto?.getRandomValues)globalThis.crypto.getRandomValues(V);else for(let e=0;e<V.length;e+=1)V[e]=Math.floor(Math.random()*256);V[6]=V[6]&15|64,V[8]=V[8]&63|128;let C=Array.from(V,e=>e.toString(16).padStart(2,"0")).join("");return`${C.slice(0,8)}-${C.slice(8,12)}-${C.slice(12,16)}-${C.slice(16,20)}-${C.slice(20)}`}function z(){let V=new URL(window.location.href);if(!V.pathname.endsWith("/")){let C=V.pathname.lastIndexOf("/"),e=V.pathname.slice(C+1);V.pathname=e&&!e.includes(".")?`${V.pathname}/`:V.pathname.slice(0,C+1)}return V}function z6(){let V=new URL("ws",z());return V.protocol=window.location.protocol==="https:"?"wss:":"ws:",V.href}var o0=class extends v{static properties={severity:{type:String,reflect:!0},label:{type:String},accessibleLabel:{type:String,attribute:"accessible-label"}};static styles=h`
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
  `;constructor(){super(),this.severity="idle",this.label="",this.accessibleLabel=""}get badgeTheme(){return this.severity==="error"?"error":["warning","pending","pending decision","interrupted","transport"].includes(this.severity)?"warning":["running","conflicts","version","neutral"].includes(this.severity)?"":"success"}render(){return M`<vaadin-badge theme=${this.badgeTheme} aria-label=${this.accessibleLabel||l}>${this.label}</vaadin-badge>`}};customElements.define("ha-ops-status-badge",o0);var a0=class extends v{static properties={lines:{type:Array},previewLog:{type:Boolean},status:{type:String},operation:{type:Object},journal:{type:Array},applyOutcome:{attribute:!1},lineContext:{type:String},writeWarnings:{attribute:!1},connection:{type:String},csrf:{type:String},supervisorLines:{state:!0},logNotice:{state:!0},logsEnabled:{state:!0},logLoading:{state:!0}};static styles=h`
    :host { display: contents; }
    pre { box-sizing: border-box; min-height:160px; height: 100%; margin: 0; overflow: auto; white-space: pre-wrap; }
  `;constructor(){super(),this.lines=[],this.status="idle",this.supervisorLines=[],this.logNotice="",this.logsEnabled=!1,this.logLoading=!1,this.logEpoch=0,this.seenLogIds=new Set,this.logEntries=[],this.seenEntries=new Set,this.historicalWarnings=new Set}appendEntry(C){this.seenEntries.has(C.key)||(this.seenEntries.add(C.key),this.logEntries.push(C))}willUpdate(){(this.previewLog||this.previousPreviewLog)&&(this.logEntries=this.logEntries.filter(r=>r.preview||this.previewLog&&r.plain?(this.seenEntries.delete(r.key),!1):!0)),this.previousPreviewLog=this.previewLog;let C=this.writeWarnings||[];!this.writeBaselineSeen&&Array.isArray(this.writeWarnings)&&(this.historicalWarnings=new Set(C.filter(r=>!r.active).map(r=>r.operation_id)),this.writeBaselineSeen=!0);let e=this.operation?.operation_id||this.applyOutcome?.command_id,t=(this.journal||[]).map(r=>({key:JSON.stringify(["phase",e,r.at,r.phase]),at:r.at,text:`${r.at} Apply: ${r.phase.replaceAll("_"," ")}`}));for(let r of C)this.historicalWarnings.has(r.operation_id)||t.push({key:JSON.stringify(["write",r.operation_id]),at:r.at,warning:r});t.sort((r,i)=>r.at.localeCompare(i.at));for(let r of t)this.appendEntry(r);let H=this.applyOutcome;H?.message&&this.appendEntry({key:JSON.stringify(["outcome",H.command_id,H.message]),text:H.message});for(let[r,i]of this.lines.entries())i&&this.appendEntry({key:JSON.stringify(["plain",this.lineContext,r,i]),text:i,plain:!0,preview:!!this.previewLog})}writeWarning(C){let e=C.policy==="restore"?"restore the selected files in":"apply the reviewed changes to";return M`<span data-testid="native-live-write-warning" data-operation-id=${C.operation_id}>${C.at} HA Ops is about to ${e} your live Home Assistant configuration. These changes may interrupt access. If you lose access, see <a href="https://www.home-assistant.io/docs/locked_out/" target="_blank" rel="noopener noreferrer">I’m locked out!</a></span>`}render(){return M`${this.operation?M`<vaadin-button theme="secondary" data-testid="load-supervisor-logs" ?disabled=${!["connected","http"].includes(this.connection)||this.logLoading} @click=${()=>this.toggleRelevantLogs()}>${this.logsEnabled?"Stop refreshing Supervisor Logs":"Load relevant Supervisor Logs"}</vaadin-button>`:l}
      ${this.logNotice?M`<p role="status">${this.logNotice}</p>`:l}
      <pre data-testid="operation-log" aria-label="Operation log">${this.logEntries.map((C,e)=>M`${e?`
`:""}${C.warning?this.writeWarning(C.warning):C.text}`)}</pre>`}stopRelevantLogs(){this.logsEnabled=!1,this.logEpoch++,clearTimeout(this.logTimer),this.logController?.abort(),this.logController=null,this.logLoading=!1}disconnectedCallback(){this.stopRelevantLogs(),super.disconnectedCallback?.()}toggleRelevantLogs(){if(!(!this.operation||!["connected","http"].includes(this.connection)||this.logLoading)){if(this.logsEnabled){this.stopRelevantLogs();return}this.logsEnabled=!0,this.fetchRelevantLogs()}}async fetchRelevantLogs(){if(!this.logsEnabled||this.logLoading||!this.operation||!["connected","http"].includes(this.connection))return;let C=this.operation.operation_id,e=this.logEpoch;this.logLoading=!0;let t=new AbortController;this.logController=t;let H=setTimeout(()=>t.abort(),12e3);try{let r=await fetch(new URL("native-apply-logs",z()),{method:"POST",headers:{"Content-Type":"application/json",...window.haOpsDirect?{"X-CSRF-Token":this.csrf||""}:{}},body:JSON.stringify({operation_id:C}),signal:t.signal}),i=await r.json();if(e!==this.logEpoch||C!==this.operation?.operation_id||!this.logsEnabled||!["connected","http"].includes(this.connection))return;if([401,403].includes(r.status)){this.stopRelevantLogs(),this.logNotice="Supervisor log refresh stopped. Reopen protected authorization before loading logs again.";return}if(!r.ok||!i.ok)throw Error("Relevant timestamped Supervisor logs are unavailable.");for(let n of i.lines||[])this.seenLogIds.has(n.id)||(this.seenLogIds.add(n.id),this.appendEntry({key:JSON.stringify(["supervisor",C,n.id]),text:String(n.text),supervisor:!0}));let L=this.logEntries.filter(n=>n.supervisor).slice(-500);for(;L.map(n=>n.text).join(`
`).length>65536;)L.shift();let o=new Set(L);this.logEntries=this.logEntries.filter(n=>!n.supervisor||o.has(n)?!0:(this.seenEntries.delete(n.key),!1)),this.supervisorLines=L.map(n=>n.text),this.seenLogIds.size>2e3?(this.seenLogIds=new Set((i.lines||[]).map(n=>n.id)),this.logNotice="Bounded display history; earlier entries may be omitted."):this.logNotice=[i.interval,i.warning].filter(Boolean).join(" ")}catch{e===this.logEpoch&&this.logsEnabled&&(this.logNotice="Relevant timestamped Supervisor logs are unavailable; local progress is preserved.")}finally{clearTimeout(H),e===this.logEpoch&&(this.logLoading=!1,this.logController=null,this.logsEnabled&&(this.logTimer=setTimeout(()=>this.fetchRelevantLogs(),5e3)))}}firstUpdated(){let C=this.renderRoot.querySelector("pre"),e=null;try{e=JSON.parse(sessionStorage.getItem("haOpsLogScrollState")||"null")}catch{}requestAnimationFrame(()=>{C.scrollTop=e?.sticky===!1?Math.min(e.scrollTop||0,C.scrollHeight-C.clientHeight):C.scrollHeight}),C.addEventListener("scroll",()=>{let t=C.scrollHeight-C.scrollTop-C.clientHeight<=4;sessionStorage.setItem("haOpsLogScrollState",JSON.stringify({sticky:t,scrollTop:C.scrollTop}))},{passive:!0})}updated(C){C?.has("operation")&&C.get("operation")?.operation_id!==this.operation?.operation_id&&(this.stopRelevantLogs(),this.supervisorLines=[],this.seenLogIds=new Set,this.logNotice=""),(!this.operation||!["connected","http"].includes(this.connection))&&this.stopRelevantLogs();let e=this.renderRoot.querySelector("pre"),t=null;try{t=JSON.parse(sessionStorage.getItem("haOpsLogScrollState")||"null")}catch{}(!t||t.sticky!==!1)&&requestAnimationFrame(()=>{e.scrollTop=e.scrollHeight})}};customElements.define("ha-ops-log",a0);function W6(V,C){let e=new Set(["accepted","running","failed_unknown"]);return Object.values(V.command_records||{}).some(t=>C.includes(t.command)&&e.has(t.status))}function Q4(V,C,e=null){let t=A=>typeof A=="string"&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(A),H=V?.command_records||{},r=V?.active_operation?.command==="native_apply"?V.active_operation.command_id:C?.apply_operation?.operation_id,i=r||C?.apply_status?.command_id;if(e&&i&&i!==e.ownerId)return null;let L=e?.ownerId||r||C?.apply_status?.command_id;if(!t(L))return null;let o=e?.id;if(!o){let A=Object.entries(H).filter(([f,x])=>t(f)&&x?.command_id===f&&x.command==="native_rollback_apply"&&x.recovery_owner===L&&Number.isFinite(Date.parse(x.accepted_at)));A.sort(([f,x],[Z,k])=>Date.parse(k.accepted_at)-Date.parse(x.accepted_at)||Z.localeCompare(f)),o=A[0]?.[0]}if(!t(o))return null;let n=(A,f,x=!1)=>({commandId:o,ownerId:L,kind:A,message:f,settled:x,revision:V?.state_revision}),s=()=>n("unknown","Roll Back outcome is unconfirmed. Checking the stored outcome; the request is not repeated."),a=H[o],d=H[L];if(!a||a.command_id!==o||a.command!=="native_rollback_apply"||a.recovery_owner!==L||!d||d.command_id!==L||d.command!=="native_apply")return s();let p=C?.apply_operation,c=p?.storage_rollback_receipt;return p?.operation_id===L&&p?.phase==="recovery_required"&&p?.write_phase==="storage_rolled_back"&&p?.storage_rollback_command_id===o&&Number.isInteger(p?.storage_rollback_generation)&&a.generation===p.storage_rollback_generation&&c?.core==="stopped"&&/^[a-f0-9]{64}$/.test(c?.seal||"")&&Number.isInteger(c?.entries)&&c.entries>=0&&Number.isInteger(c?.bytes)&&c.bytes>=0?n("completed","Whole .storage Roll Back completed exactly. Core was left stopped; Start Core requires a separate confirmation.",!0):["accepted","running"].includes(a.status)?n("running","Roll Back is running. Checking the stored outcome; the request is not repeated."):a.status!=="terminal"||typeof a.result?.ok!="boolean"||typeof a.result.message!="string"||!a.result.message.trim()?s():a.result.ok===!1?a.result.original_resolution_durable===!0?d.status!=="terminal"||d.result?.ok!==!0||typeof d.result.message!="string"||!d.result.message.trim()?s():n("interrupted",`${a.result.message} Stored Apply outcome: ${d.result.message}`,!0):n("failed",a.result.message,!0):d.status!=="terminal"||d.result?.ok!==!0||typeof d.result.message!="string"||!d.result.message.trim()?s():n("completed",d.result.message,!0)}function J4(V,C="last_deleted_devices"){let e=Number(V[`${C}_device_count`]||0),t=Number(V[`${C}_entity_count`]||0);return e&&t?m.deletedDevicesAndEntitiesLabel:t?m.deletedEntitiesLabel:m.deletedDevicesLabel}function X4(V){return!!(V.deleted_devices_pending_confirmation&&V.deleted_devices_rollback_path)||(V.deleted_devices_pending_diff="",V.deleted_devices_pending_diff_error=""),V}function U6(V){if(!V?.length)return M`<p>${m.noDeletedDevices}</p>`;let C={area:["area",m.area,i=>i.area||""],id:["id",m.id,i=>i.id||""],"entity-id":["entity-id",m.entityId,i=>i.entity_id||""],name:["name",m.name,i=>i.recovered_name||""],device:["device","Manufacturer and Model",i=>{let L=[i.recovered_model,i.recovered_model_id].filter(Boolean).join(" / ");return[i.recovered_manufacturer,L].filter(Boolean).join(`
`)}],identifiers:["identifiers",m.identifiers,i=>(i.recovered_identifiers||[]).slice(0,3).map(L=>Array.isArray(L)?L.join(":"):String(L)).join(", ")],"original-name":["original-name",m.originalName,i=>i.original_name||""],source:["source",m.source,i=>[String(i.source_commit||"").slice(0,12),i.source_path].filter(Boolean).join(" ")]},e=["id","original-name","area","device"],t=["identifiers","name","entity-id","source"],H=(i,L)=>i.map(o=>{let[n,s]=C[o];return M`<div class=${`deleted-device-header-cell deleted-device-cell-${L} deleted-device-col-${o}`}>${s}</div>`}),r=(i,L,o)=>i.map(n=>{let[s,a,d]=C[n],p=String(d(L));return M`<div class=${`deleted-device-cell deleted-device-cell-${o} deleted-device-cell-${n} deleted-device-col-${n}`}>
          ${["id","entity-id","identifiers","source"].includes(n)?M`<code>${p}</code>`:p}
        </div>`});return M`
    <div class="table-scroll">
      <div class="deleted-devices-table">
        <div class="deleted-device-header">
          ${H(e,"primary")}
          ${H(t,"secondary")}
        </div>
        ${V.map(i=>M`<div class="deleted-device-row">
          ${r(e,i,"primary")}
          ${r(t,i,"secondary")}
        </div>`)}
      </div>
    </div>
  `}function G6(V){return V?.entity_id||V?.name||V?.id||""}function f2(V,C,e){let t=V==="device"?C===1?m.deviceEntryLabel||"device entry":m.deviceEntriesLabel||"device entries":C===1?m.entityEntryLabel||"entity entry":m.entityEntriesLabel||"entity entries";return(e?m.deletedDeviceGroupRemovedEntryCount||"{count} {entries} removed":m.deletedDeviceGroupEntryCount||"{count} {entries} to remove").replace("{count}",String(C)).replace("{entries}",t)}function n0(V,C=""){return M`<svg class="deleted-tree-icon" data-removal-icon=${C||l} aria-hidden="true" focusable="false" viewBox="0 0 24 24"><path d=${V}></path></svg>`}function L0(V,C,e=!1){return C?.length?M`<li class="deleted-tree-node deleted-entity-group"><div class="deleted-tree-group-label">${V}</div>
    <ul class="deleted-tree-children deleted-entity-list">${C.map(t=>M`<li class="deleted-tree-node deleted-entity-leaf">
    ${e?n0(C3,"entity"):l}<span>${G6(t)}
      ${t.association?.kind==="inferred_name"?M`<small class="deleted-entity-association">Matched by device name</small>`:l}
      ${t.association?.kind==="inferred_config_entry_identifier"?M`<small class="deleted-entity-association">Matched by config entry and identifier</small>`:l}
      ${t.association?.kind==="zigbee_ieee"?M`<small class="deleted-entity-association">Matched by Zigbee IEEE identity</small>`:l}
    </span></li>`)}</ul></li>`:l}function Y4(V,C=!1){if(!V||typeof V!="object")return M`<p>${m.noDeletedDevices}</p>`;let e=V.device_groups||[],t=V.orphan_entity_groups||[];return!e.length&&!t.length?M`<p>${m.noDeletedDevices}</p>`:M`
    <div class="deleted-devices-tree">
      ${(V.warnings||[]).map(H=>M`<p class="action-hint">${H.startsWith("Native registry history source:")?"Some device names come from Git history; only marked registry entries are removed.":H}</p>`)}
      <vaadin-details class="deleted-devices-root" opened>
        <vaadin-details-summary slot="summary"><span class="deleted-tree-root-icon">${n0(B0)}</span><span class="deleted-tree-root-label">Deleted registry entries
          <span class="deleted-device-summary-meta">${[Number.isInteger(V.counts?.deleted_devices)&&V.counts.deleted_devices>0?f2("device",V.counts.deleted_devices,C):"",Number.isInteger(V.counts?.deleted_entities)?f2("entity",V.counts.deleted_entities,C):""].filter(Boolean).join(", ")}</span></span></vaadin-details-summary>
      <ul class="deleted-tree-children deleted-device-branches">
      ${e.map(H=>{let r=H.device||{},i=H.counts||{},L=[r.manufacturer,r.model,r.model_id].filter(Boolean).join(" / "),o=[r.label||r.id||m.deletedDevicesLabel,L,r.area].filter(Boolean).join(" \xB7 "),n=Number(i.deleted_entities||0),s=Number(i.active_entities||0),a=Number.isInteger(i.deleted_devices)&&i.deleted_devices>=0,d=[];a&&i.deleted_devices>0&&d.push(f2("device",i.deleted_devices,C)),(n>0||!a)&&d.push(f2("entity",n,C)),s>0&&d.push((m.deletedDeviceGroupActiveCount||"{active} active entities").replace("{active}",String(s)));let p=d.join(", "),c=!!(r.source_commit||r.source_path),A=(r.identifiers||[]).slice(0,3).map(v1=>Array.isArray(v1)?v1.join(":"):String(v1)).join(", "),f=/^(?:[0-9A-F]{2}:){5}[0-9A-F]{2}$/.test(r.bluetooth_address||"")?`Bluetooth ${r.bluetooth_address}`:/^[0-9A-F]{2}:[0-9A-F]{2}$/.test(r.bluetooth_suffix||"")?`Bluetooth \u2026${r.bluetooth_suffix}`:"",x=H.presentation_reason||{},Z=!!(H.deleted_entities?.length||H.active_entities?.length),k=M`
          ${a&&i.deleted_devices>0?n0(C3,"device"):l}
          <div class="deleted-device-summary-row">
            <span class="deleted-device-summary-left">
              <span class="deleted-device-summary-main">${o}</span>
              ${H.kind==="current_device"?M`<span class="deleted-device-kind">Current device (kept)</span>`:H.kind==="synthetic_group"?M`<span class="deleted-device-kind">Probable group</span>`:l}
              <span class="deleted-device-summary-meta">${p}</span>
              ${c?M`<small class="deleted-device-kind">Name from Git history; not an additional removal</small>`:l}
              ${a&&i.deleted_devices>0&&r.id?M`<small class="deleted-device-kind">Device ID in raw diff: <code>${r.id}</code></small>`:l}
            </span>
            ${A||f?M`<code class="deleted-device-summary-identifier">${[A,f].filter(Boolean).join(" \xB7 ")}</code>`:l}
          </div>`,M1=M`
          ${x.kind==="previous_zigbee2mqtt_app"?M`<p class="action-hint">${(m.deletedDevicePreviousZigbee2mqttApp||"Historical presentation only: these entities are associated with previous Zigbee2MQTT App/Supervisor slug {old_slug}; current App slug is {current_slug}.").replace("{old_slug}",x.old_slug||"").replace("{current_slug}",x.current_slug||"")}</p>`:l}`,Y=M`<ul class="deleted-tree-children deleted-device-children">
          ${L0(C?m.entitiesRemovedLabel||"Entity entries removed":m.entitiesToRemoveLabel||"Entities to remove",H.deleted_entities||[],!0)}
          ${L0(`${m.activeEntitiesLabel||"Active entities"} (kept)`,H.active_entities||[])}
        </ul>`;return M`
          <li class="deleted-tree-node deleted-device-node">${Z?M`<vaadin-details class="deleted-device-group" opened>
            <vaadin-details-summary slot="summary">${k}</vaadin-details-summary>
            ${Y}${M1}
          </vaadin-details>`:M`<div class="deleted-device-leaf">${k}</div>
            ${x.kind==="previous_zigbee2mqtt_app"?M`<div class="deleted-device-leaf-meta">${M1}</div>`:l}`}</li>
        `})}
      ${t.map(H=>{let r=M`<span class="deleted-device-summary-main">${H.label||m.deletedEntitiesLabel}</span>
          <span class="deleted-device-summary-meta">${f2("entity",Number(H.counts?.deleted_entities??H.deleted_entities?.length??0),C)}</span>`;return M`<li class="deleted-tree-node deleted-device-node">${H.deleted_entities?.length?M`<vaadin-details class="deleted-device-group orphan-entities" opened>
          <vaadin-details-summary slot="summary">${r}</vaadin-details-summary>
          <ul class="deleted-tree-children deleted-device-children">${L0(C?m.entitiesRemovedLabel||"Entity entries removed":m.entitiesToRemoveLabel||"Entities to remove",H.deleted_entities,!0)}</ul>
        </vaadin-details>`:M`<div class="deleted-orphan-leaf">${r}</div>`}</li>`})}
      </ul></vaadin-details>
    </div>
  `}var E5=class extends v{static properties={opened:{type:Boolean},diff:{type:String},diffState:{type:String}};static styles=h`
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
  `;constructor(){super(),this.opened=!1,this.diff="",this.diffState="idle"}render(){return M`
      <vaadin-details .opened=${this.opened} @opened-changed=${this.onOpenedChanged}>
        <vaadin-details-summary slot="summary">${this.rawDiffLabel||m.advancedRawDiff||"Advanced raw diff"}</vaadin-details-summary>
        ${this.diffState==="loaded"?M`<pre aria-label=${this.rawDiffLabel||m.conflictDiffTitle||"Conflict diff"}>${this.preserveRaw===!0?$6(this.diff):D6(this.diff)}</pre>`:M`<div role="status">${this.diffState==="error"?this.diff:m.rawDiffLoadsOnExpand||"Raw registry diff loads only when this section is expanded."}</div>`}
      </vaadin-details>
    `}async onOpenedChanged(C){let e=!!C.detail.value;if(this.opened=e,!(!e||this.diffState==="loaded"||this.diffState==="loading")){this.diffState="loading";try{let t=await fetch("pending-deleted-devices-diff-get"),H=await t.json();if(!t.ok||!H.ok)throw new Error(H.message||"Raw diff unavailable");this.diff=H.diff||"",this.diffState="loaded"}catch(t){this.diff=t.message,this.diffState="error"}}}};customElements.define("ha-ops-pending-raw-diff",E5);var M0=class extends E5{static properties={identity:{type:String}};get rawDiffLabel(){return m.proposedRemovalRawDiff||"Proposed removal raw diff"}constructor(){super(),this.identity="",this.preserveRaw=!0}resetDiff(){this.controller?.abort(),this.controller=null,this.opened=!1,this.diff="",this.diffState="idle"}willUpdate(C){C.has("identity")&&this.resetDiff()}disconnectedCallback(){this.resetDiff(),super.disconnectedCallback()}render(){return M`<p>Proposed removal detail: exact deleted arrays become empty. Whole-file serialization-only formatting is omitted.</p>${super.render()}`}async onOpenedChanged(C){if(this.opened=!!C.detail.value,!this.opened||["loaded","loading"].includes(this.diffState)||!this.identity)return;let e=this.identity,t=new AbortController;this.controller=t,this.diffState="loading";let H=()=>this.identity===e&&this.controller===t&&this.isConnected!==!1,r=setTimeout(()=>t.abort(),12e3);try{let[i,L,o]=JSON.parse(e),n=new URLSearchParams({fingerprint:i,generated_at:L,owner:o}),s=await fetch("deleted-devices-preview-diff-get?"+n,{cache:"no-store",signal:t.signal}),a=await s.json();if(!H())return;if(!s.ok||a.ok!==!0)throw Error(a.message||"Proposed diff unavailable. Run Check again.");if(JSON.stringify([a.fingerprint,a.generated_at,a.owner])!==e||typeof a.diff!="string")throw Error("Preview changed. Run Check again.");if(new TextEncoder().encode(a.diff).byteLength>8*1024*1024)throw Error("Proposed diff is too large to display completely.");this.diff=a.diff||"No deleted entries to remove.",this.diffState="loaded"}catch(i){H()&&(this.diff=t.signal.aborted?"Proposed diff request timed out. Reopen to retry.":i.message,this.diffState="error")}finally{clearTimeout(r)}}};customElements.define("ha-ops-proposed-raw-diff",M0);function j6(V,C,e){return V?.length?M`
    <div class="table-scroll">
      <table class="retained-devices-table">
        <colgroup><col class="checkbox-col"><col><col><col><col></colgroup>
        <thead><tr>
          <th class="checkbox-col" aria-label=${m.deleteLabel}></th>
          <th>${m.identifiers}</th>
          <th>${m.name}</th>
          <th>${m.manufacturerModel}</th>
          <th>${m.retainedDiscoveryTopics}</th>
        </tr></thead>
        <tbody>
          ${V.map(t=>M`<tr>
            <td class="checkbox-col">
              <vaadin-checkbox aria-label=${`${m.deleteLabel} ${t.name||t.identity||""}`}
                .checked=${!!t.selected} ?disabled=${C}
                @change=${H=>{let r=R6(H,t.selected);e(t.identity,r)}}></vaadin-checkbox>
            </td>
            <td><code>${String(t.identifiers||"")}</code></td>
            <td>${t.name||""}</td>
            <td>${[t.manufacturer,t.model].filter(Boolean).join(" | ")}</td>
            <td><pre>${(t.retained_topics||[]).join(`
`)}</pre></td>
          </tr>`)}
        </tbody>
      </table>
    </div>
  `:M`<p>${m.noRetainedDevices}</p>`}var s0=class V extends v{static properties={discardConfirmation:{state:!0},guardDiscard:{attribute:!1},encryptionPaste:{state:!0},encryptionFileName:{state:!0},encryptionLoad:{state:!0},encryptionError:{state:!0},encryptionNotice:{state:!0},encryptionForm:{state:!0},encryptionValidation:{state:!0},encryptionHelpOpen:{state:!0},encryptionHelpState:{state:!0},encryptionHelpText:{state:!0},encryptionKeyBusy:{state:!0},encryptionStatus:{state:!0},encryptionImport:{state:!0},encryptionConfirm:{state:!0},encryptionExport:{state:!0},nativeWrap:{state:!0},collapsedDirectories:{state:!0},copyStatus:{state:!0},refreshState:{attribute:!1},rollbackReceipt:{attribute:!1},recoveryConfirm:{state:!0},recoveryTick:{state:!0},history:{state:!0},historyDiff:{state:!0},historySelected:{state:!0},applyReview:{state:!0},applyConfirmOpen:{state:!0},applyAck:{state:!0},applyParentsAck:{state:!0},applyBackupAck:{state:!0},applyMessage:{state:!0},saveReview:{state:!0},saveSubject:{state:!0},parentsAck:{state:!0},saveConfirmOpen:{state:!0},saveMessage:{state:!0},config:{type:Object},blocked:{type:Boolean},connection:{type:String},backendVersion:{type:String},selectedFiles:{state:!0},runCommand:{},mode:{type:String},scopeDirty:{type:Boolean},draftChanged:{attribute:!1},treeErrors:{state:!0},treeBranches:{state:!0},treeExpanded:{state:!0},treeInventory:{state:!0},treeRefreshing:{state:!0},openFiles:{state:!0},fileDetails:{state:!0},unwrappedFiles:{state:!0},draft:{state:!0},dirty:{state:!0},result:{state:!0,noAccessor:!0},error:{state:!0},pending:{state:!0},confirmOpen:{state:!0}};static styles=h`
    :host { display:block; margin: 16px 0; padding: 20px; border:1px solid var(--ha-border, #d7dce0); border-radius:12px; background:var(--ha-card-bg, white); color:var(--ha-text, #111827); overflow-wrap:anywhere;
      --vaadin-text-color: var(--ha-text, #111827); --vaadin-text-color-secondary: var(--ha-muted, #56616b);
      --vaadin-background-color: var(--ha-card-bg, white); --vaadin-background-container: var(--ha-card-bg, white);
      --vaadin-border-color: var(--ha-border, #d7dce0); --vaadin-border-color-secondary: var(--ha-border, #d7dce0);
    }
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

    .encryption-section { margin:12px 0; } .encryption-content { padding-inline-start:0; } .encryption-heading { display:flex;align-items:center;gap:8px; } .encryption-heading h3 { margin:0; } .encryption-help-icon { width:20px;height:20px;fill:currentColor; } .encryption-key-id { overflow-wrap:anywhere; } .encryption-help { white-space:pre-wrap; } .encryption-content vaadin-text-area { width:100%; }
    .storage-user-check { margin:16px 0;padding:16px;border:2px solid #c2410c;border-radius:8px;background:#ffedd5;color:#7c2d12; }
    .storage-user-check h3 { margin-top:0; }
`;constructor(){super(),this.history=null,this.historyDiff=null,this.historySelected=new Set,this.config={},this.draft={include:[],exclude:[]},this.dirty=!1,this.result=null,this.error="",this.pending=!1,this.confirmOpen=!1,this.displayEpoch=0,this.nativeDrafts=new Map,this.nativeWrap=!0,this.applyReview=null,this.applyConfirmOpen=!1,this.applyAck=!1,this.applyParentsAck=!1,this.applyBackupAck=!1,this.applyMessage="",this.saveReview=null,this.saveSubject="Save selected Home Assistant changes",this.parentsAck=!1,this.cancelSaveConfirmation(),this.saveMessage="",this.mode="changes",this.discardConfirmation=null,this.encryptionPaste="",this.encryptionFileName="",this.encryptionLoad="idle",this.encryptionError="",this.encryptionNotice="",this.encryptionForm=!1,this.encryptionValidation=null,this.encryptionHelpOpen=!1,this.encryptionHelpState="idle",this.encryptionHelpText="",this.encryptionEpoch=0,this.encryptionInputEpoch=0,this.encryptionHelpEpoch=0,this.encryptionKeyBusy=!1,this.encryptionOwner=null,this.encryptionRequests=new Set,this.encryptionStatus=null,this.encryptionImport="",this.encryptionConfirm=null,this.encryptedPaths=new Set,this.scopeDirty=!1,this.treeErrors=new Map,this.treeEpoch=0,this.treeQueue=Promise.resolve(),V.diffRegionSequence=(V.diffRegionSequence||0)+1,this.diffRegionPrefix=`native-diff-${V.diffRegionSequence}`,this.nativeReadStatuses=new WeakMap,this.treeBranches=new Map,this.treeExpanded=new Set,this.treeInventory=null,this.treeRefreshing=!1,this.treeExtents=new Map}get result(){return this._result}set result(C){let e=this._result;if(e!==C)for(let t of this.renderRoot?.querySelectorAll?.("ha-ops-cm6-prototype")||[])this.cancelFile(t.snapshot.path);e!==C&&this.cancelDiscardConfirmation(),this._result=C;for(let t of C?.patches||[])(t.encrypted||t.intended_encrypt||t.path==="homeassistant/.storage/core.config_entries")&&this.encryptedPaths?.add(t.path);if(e!==C){this.applyReview=null,this.applyConfirmOpen=!1,this.saveReview=null,this.cancelSaveConfirmation();for(let t of this.fileDetails?.values()||[])t.request?.controller?.abort();this.collapsedDirectories=new Set,this.copySequence=(this.copySequence||0)+1,this.copyStatus=null,this.selectedFiles=new Set,this.openFiles=new Set,this.fileDetails=new Map,this.unwrappedFiles=new Set,this.detailQueue=Promise.resolve(),this.publishEncryptionRows(C),this.requestUpdate?.("result",e)}}invalidateReview(){this.displayEpoch++,this.applyAck=!1,this.applyParentsAck=!1,this.applyBackupAck=!1,this.parentsAck=!1,this.applyReview=null,this.applyConfirmOpen=!1,this.saveReview=null,this.cancelSaveConfirmation()}invalidateResult(){this.cancelDiscardConfirmation();for(let C of this.renderRoot?.querySelectorAll?.("ha-ops-cm6-prototype")||[])this.cancelFile(C.snapshot.path);this.history=null,this.historyDiff=null,this.historySelected=new Set,this.applyAck=!1,this.applyParentsAck=!1,this.applyBackupAck=!1,this.applyReview=null,this.applyConfirmOpen=!1,this.result=null,this.saveReview=null,this.cancelSaveConfirmation(),this.selectedFiles=new Set,this.displayEpoch++}connectedCallback(){super.connectedCallback?.(),this.encryptionLocked=C=>{let e=!!(C?.detail?.selectionChanged&&C.detail.origin===this&&C.detail.preserveForm);this.resetEncryptionContext(e),this.invalidateEncryptedViews(e),C?.detail?.selectionChanged||(this.encryptionLoad="error",this.encryptionError="Encryption authorization unavailable. Reopen Home Assistant or retry loading keys.")},this.encryptionStateChanged=C=>this.syncEncryptionRows(C.detail.rows,C.detail.source),globalThis.addEventListener?.("ha-ops-encryption-state",this.encryptionStateChanged),globalThis.addEventListener?.("ha-ops-encryption-lock",this.encryptionLocked),this.beforeNativeUnload=C=>{this.clearEncryptionInput(),this.warnNativeUnload(C)},globalThis.addEventListener?.("beforeunload",this.beforeNativeUnload),this.invalidateResult(),this.recoveryTimer=setInterval(()=>{this.recoveryTick=performance.now(),this.config?.apply_operation?.lifecycle&&this.refreshRecoveryStatus()},1e3)}invalidateEncryptedViews(C=!1){this.invalidateResult();for(let e of this.nativeDrafts.keys())try{this.encryptedPaths.has(JSON.parse(e)[1])&&this.nativeDrafts.delete(e)}catch{}C||this.clearEncryptionInput(),this.encryptionConfirm=null,this.resetTreeReads(),this.treeBranches=new Map([...this.treeBranches].map(([e,t])=>[e,{...t,items:t.items.map(H=>H.encrypted?{...H,decrypted:!1}:H)}]))}syncEncryptionRows(C,e){if(!Array.isArray(C)||this.config?.source&&e!==this.config.source)return;let t=new Map(C.filter(H=>H&&typeof H.path=="string").map(H=>[H.path,H]));this.resetTreeReads(),this.treeBranches=new Map([...this.treeBranches].map(([H,r])=>[H,{...r,items:r.items.map(i=>{let L=t.get(i.path);return L?{...i,encrypted:!!L.encrypted,decrypted:!!L.decrypted,intended_encrypt:!!L.intended_encrypt,encryption_pending:!!L.encryption_pending}:i})}]))}publishEncryptionRows(C){if(!Array.isArray(C?.patches))return;let e=C.patches.filter(t=>t.encrypted||t.intended_encrypt||t.encryption_pending).map(t=>({path:t.path,encrypted:t.encrypted,decrypted:t.decrypted,intended_encrypt:t.intended_encrypt,encryption_pending:t.encryption_pending}));e.length&&(this.syncEncryptionRows(e,C.source),globalThis.dispatchEvent&&globalThis.dispatchEvent(new CustomEvent("ha-ops-encryption-state",{detail:{source:C.source,rows:e}})))}async refreshRecoveryStatus(){if(!(this.recoveryRefreshing||!["connected","http"].includes(this.connection))&&!(this.lastRecoveryRefresh&&performance.now()-this.lastRecoveryRefresh<3e3)){this.lastRecoveryRefresh=performance.now(),this.recoveryRefreshing=!0;try{await this.refreshState?.()}finally{this.recoveryRefreshing=!1}}}recoveryRemaining(C){let e=C?.recovery_status?.remaining??300;return Math.max(0,e-Math.floor(Math.max(0,performance.now()-(this.recoveryReceived||performance.now()))/1e3))}recoveryDeadline(C){let e=new Date(C?.lifecycle?.deadline*1e3);return Number.isFinite(e.getTime())?e.toISOString():"unavailable"}disconnectedCallback(){this.resetEncryptionContext(),globalThis.removeEventListener?.("ha-ops-encryption-lock",this.encryptionLocked),globalThis.removeEventListener?.("ha-ops-encryption-state",this.encryptionStateChanged),this.invalidateEncryptedViews(),globalThis.removeEventListener?.("beforeunload",this.beforeNativeUnload),this.recoveryAction=null,this.storageConfirmation=null,this.storageLifecycleConfirmation=null,clearInterval(this.recoveryTimer),this.recoveryConfirm=null,this.invalidateResult(),this.resetTreeReads(),super.disconnectedCallback?.()}fileChoiceBlocked(){return this.blocked||this.pending||!["connected","http"].includes(this.connection)||!this.result}toggleFile(C,e,t){let H=this.result?.patches?.some(i=>i.path===C&&i.eligible!==!1);if(!H&&this.selectedFiles.has(C)&&(this.selectedFiles=new Set([...this.selectedFiles].filter(i=>i!==C))),this.fileChoiceBlocked()||!H){t&&(t.checked=this.selectedFiles.has(C));return}let r=new Set(this.selectedFiles);e?r.add(C):r.delete(C),this.selectedFiles=r,this.invalidateReview(),t&&(t.checked=r.has(C))}rowMetadataText(C){return!["file","directory"].includes(C?.before?.kind)||C.before.kind!==C?.after?.kind?"":[["uid","UID"],["gid","GID"],["mode","Mode"]].filter(([e])=>{let t=H=>e==="mode"?typeof H=="string"&&/^[0-7]{4}$/.test(H):Number.isSafeInteger(H)&&H>=0;return t(C.before[e])&&t(C.after[e])&&C.before[e]!==C.after[e]}).map(([e,t])=>`${t} ${C.before[e]} \u2192 ${C.after[e]}`).join(" \u2022 ")}fileRegionId(C){return`${this.diffRegionPrefix}-${Array.from(C,e=>e.codePointAt(0).toString(16)).join("-")}`}contentCapable(C){return C?.eligible!==!1&&C?.entry_kind!=="directory"&&C?.kind!=="metadata"}fileLabel(C){return/^homeassistant\/\.storage\/ble_esl\.[A-Z0-9]{26}\.images$/.test(C)?"BLE ESL images":""}freshFilePreview(C,e){if(!(this.result!==C||this.displayEpoch!==e||this.fileChoiceBlocked()||this.isConnected===!1))return this.act("native_preview",{direction:C.intent})}changeTreeRows(){let C=new Map;for(let H of this.result?.patches||[]){let r=C,i="",L=H.path.split("/");L.forEach((o,n)=>{i=n?`${i}/${o}`:o;let s=r.get(o);s||(s={path:i,name:o,depth:n,children:new Map,patch:null},r.set(o,s)),n===L.length-1&&(s.patch=H),r=s.children})}let e=[],t=(H,r=!1)=>{for(let i of H.values())e.push({...i,hidden:r}),t(i.children,r||this.collapsedDirectories.has(i.path))};return t(C),e}toggleChangeDirectory(C){let e=new Set(this.collapsedDirectories);e.has(C)?e.delete(C):e.add(C),this.collapsedDirectories=e}async copyPath(C){let e=this.copySequence=(this.copySequence||0)+1;this.copyStatus={path:C,state:"pending"};try{if(typeof globalThis.navigator?.clipboard?.writeText!="function")throw new Error("Clipboard unavailable");await globalThis.navigator.clipboard.writeText(C),e===this.copySequence&&this.isConnected!==!1&&(this.copyStatus={path:C,state:"success"})}catch{e===this.copySequence&&this.isConnected!==!1&&(this.copyStatus={path:C,state:"failure"})}}copyStatusTemplate(){let C=this.copyStatus;return M`<div class="copy-status" role="status" aria-live="polite" aria-atomic="true">${C?C.state==="pending"?M`Copying full path…`:C.state==="success"?M`Path copied.`:M`Could not copy. Select and copy the full path manually: <code>${C.path}</code>`:l}</div>`}fileRows(){return(this.result?.patches||[]).map(C=>{let{path:e,eligible:t=!0,reason:H="",entry_kind:r="file"}=C,i=this.fileDetails.get(e),L=this.selectedFiles.has(e),o=this.openFiles.has(e),n=this.contentCapable(C),s=r==="directory";return M`<section class="candidate-file" data-file-path=${e}>
        <div class="candidate-heading"><div class="candidate-identity">
          <vaadin-checkbox class="candidate-select" label=${`Select ${e}`} .checked=${i2(L)} ?disabled=${this.fileChoiceBlocked()||!t} @change=${a=>this.toggleFile(e,a.target.checked,a.target)}></vaadin-checkbox>
          <vaadin-button class="candidate-disclosure" theme="icon tertiary" aria-label=${`${o?"Collapse":"Expand"} ${e}`} aria-expanded=${String(o)} aria-controls=${this.fileRegionId(e)} ?disabled=${!n||this.fileChoiceBlocked()} @click=${()=>this.expandFile(e,!o)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d=${o?Q5:J5}></path></svg></vaadin-button>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d=${s?e3:C.kind==="added"?$0:["modified","metadata"].includes(C.kind)?F0:Y5}></path></svg><span class="candidate-name" title=${e}>${e}</span>${C.encrypted?this.encryptionIcon(C):l}${C.encryption_pending?M`<span role="status">Encryption change pending</span>`:l}${!s&&C.kind==="added"?M`<span class="new-file-label"><svg viewBox="0 0 24 24" aria-hidden="true"><path d=${N0}></path></svg>New file</span>`:l}
        </div>${n?M`<div class="candidate-tools"><vaadin-checkbox label="Wrap Lines" .checked=${this.nativeWrap} @checked-changed=${a=>{this.nativeWrap=a.detail.value;for(let d of this.renderRoot.querySelectorAll("ha-ops-cm6-prototype"))d.setWrap(this.nativeWrap)}}></vaadin-checkbox><vaadin-button theme="secondary" ?disabled=${!o||this.fileChoiceBlocked()} @click=${()=>i?.snapshot?this.nativeEditor(e)?.reloadFile():this.loadFile(e,!0)}>Reload File</vaadin-button></div>`:l}</div>
        ${t?l:M`<p>${H}</p>`}${this.rowMetadataText(C.metadata)?M`<p>${this.rowMetadataText(C.metadata)}</p>`:l}
        ${o&&n?M`<div class="file-content" id=${this.fileRegionId(e)} role="region" aria-label=${`Diff for ${e}`}>${i?.snapshot?this.nativeEditorTemplate(e,i):i?.file?M`${this.nativeDrafts.has(this.nativeDraftKey(e))?M`<p role="alert">Cached Result preserved. This file cannot use whole-file fallback; unselect it or reopen a compatible Preview.</p>`:l}<p>Whole-file selection: ${i.cm6Reason||"CM6 is unavailable for this file."}</p>${this.fileDetailTemplate(i.file)}`:i?.error?M`<p role="alert">${i.error}</p><vaadin-button theme="secondary" @click=${()=>this.loadFile(e,!0)}>Retry file</vaadin-button>`:M`<p role="status">Loading file…</p>`}</div>`:l}
      </section>`})}warnNativeUnload(C){([...this.renderRoot?.querySelectorAll?.("ha-ops-cm6-prototype")||[]].some(H=>H.session?.dirty)||[...this.nativeDrafts.values()].some(H=>H.session?.dirty))&&(C.preventDefault(),C.returnValue="")}nativeDraftKey(C,e=this.result?.intent){return JSON.stringify([e,C])}nativeDirection(){return this.result?.intent==="save"?"ha-to-git":"git-to-ha"}nativeEditor(C){return[...this.renderRoot?.querySelectorAll?.("ha-ops-cm6-prototype")||[]].find(e=>e.snapshot?.path===C)}closeOtherNativeEditors(C){let e=[];for(let t of this.renderRoot?.querySelectorAll?.("ha-ops-cm6-prototype")||[])t.snapshot.path!==C&&(this.cancelFile(t.snapshot.path),e.push(t.snapshot.path));e.length&&(this.openFiles=new Set([...this.openFiles].filter(t=>!e.includes(t))))}nativeEditorTemplate(C,e){return M`      <ha-ops-cm6-prototype .base=${z()} .snapshot=${e.snapshot} .fileMode=${!0}
        .direction=${this.nativeDirection()} .restored=${this.nativeDrafts.get(this.nativeDraftKey(C))} .wrapLines=${this.nativeWrap}
        .nativeRead=${async t=>{let H=new URL("native-reload-file",z());H.search=new URLSearchParams({ticket:this.result.ticket,direction:this.result.intent,path:C});let r=await fetch(H,{signal:t,cache:"no-store"}),i=await r.json();if(!r.ok||!i.ok||!i.snapshot)throw Error(i.message||i.cm6_reason||"File reload unavailable");if(i.snapshot.path!==C||i.snapshot.ticket!==this.result.ticket||i.snapshot.direction!==this.result.intent)throw Error("Reload does not match this file and direction.");let{validateNativeSnapshot:L}=await import(new URL("assets/cm6-prototype.js",z()).href);return L(i.snapshot,this.nativeDirection()),i.snapshot}} @result-mutated=${t=>this.nativeResultMutated(C,t)} @native-file-loaded=${t=>this.nativeSnapshotLoaded(C,t.detail)} @candidate-changed=${()=>this.nativeCandidateChanged()}></ha-ops-cm6-prototype>`}nativeResultMutated(C,e){let t=e.detail,H=this.nativeEditor(C),r=H?.session;!t||!r||e.target!==H||t.actor!==H||H.isConnected===!1||t.session!==r||t.revision!==r.revision||t.path!==C||t.identity!==r.snapshot.identity||r.snapshot.ticket!==this.result?.ticket||t.direction!==this.nativeDirection()||r.direction!==this.nativeDirection()||this.fileChoiceBlocked()||!["include","include-all","change"].includes(t.intent)||!this.result.patches.some(i=>i.path===C&&i.eligible!==!1)||(this.nativeMutationRevisions||=new WeakMap,!((this.nativeMutationRevisions.get(r)??-1)>=t.revision)&&(this.nativeMutationRevisions.set(r,t.revision),r.dirty?(t.intent==="include"||t.intent==="include-all")&&this.toggleFile(C,!0):this.toggleFile(C,!1)))}nativeSnapshotLoaded(C,e){let t=this.fileDetails.get(C);!t||e.path!==C||e.ticket!==this.result?.ticket||e.direction!==this.result?.intent||(this.fileDetails=new Map(this.fileDetails).set(C,{...t,snapshot:e}),this.nativeCandidateChanged())}nativeCandidateChanged(){for(let C of this.renderRoot?.querySelectorAll?.("ha-ops-cm6-prototype")||[])C.session&&this.nativeDrafts.delete(this.nativeDraftKey(C.snapshot.path));this.invalidateReview()}captureCandidates(){let C=[];for(let t of this.selectedFiles){let H=this.fileDetails.get(t),r=this.nativeDrafts.get(this.nativeDraftKey(t));if(r?.session&&!H?.snapshot)throw Error(`Cached Result for ${t} cannot use whole-file fallback. Unselect it or reopen a compatible Preview; the draft is preserved.`);if(H?.snapshot){let i=this.nativeEditor(t),L=i?.session||r?.session;if(L&&L.direction!==this.nativeDirection())throw Error("Result direction does not match the current Changes direction. Reopen this file.");if(i?.session)C.push(i.captureCandidate());else if(r?.candidate&&r.candidate.identity===H.snapshot.identity)C.push(r.candidate);else throw Error("Open the selected file and wait for Result before continuing.")}else if(this.result?.patches.some(i=>i.path===t&&["modified","added"].includes(i.kind)&&(/^homeassistant\/.*\.(yaml|yml|json)$/.test(t)||t.startsWith("homeassistant/.storage/")))&&!H?.file)throw Error("Open the selected file and wait for its content eligibility.")}if(C.reduce((t,H)=>t+new TextEncoder().encode(H.result).length,0)>64*1024*1024)throw Error("Selected Results exceed the 64MiB native review budget; choose fewer files.");return C}candidateSelectionIdentity(){try{return JSON.stringify([[...this.selectedFiles].sort(),this.captureCandidates()])}catch{return null}}patchPresentation(C){let e=-1;for(let a=0;a<5e3&&(e=C.patch.indexOf(`
`,e+1),!(e<0));a++)if(a===4999)return{lines:[],eof:[],highlighted:!1,raw:C.patch,limited:!0};let t=(C.patch||"").split(`
`);t.at(-1)===""&&t.pop();let H=new Map;if(C.patch.length<=256*1024&&C.intraline?.status==="available")for(let a of C.intraline.hunks){let d=[],p=[],c=[],A=[],f=!1,x=!1;for(let Z of a.runs)Z.kind==="newline"?(f&&d.push(c),x&&p.push(A),c=[],A=[],f=x=!1):(Z.kind!=="added"&&(c.push(Z),f=!0),Z.kind!=="removed"&&(A.push(Z),x=!0));H.set(a.label,{old:d,next:p,oi:0,ni:0})}let r=null,i=null,L=null,o=!1,n=new Set,s=[];for(let a of t){let d=/^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@(?: .*)?$/.exec(a);if(d){r=H.get(a),i=[Number(d[2]??1),Number(d[4]??1)],L=null,s.push({text:a,kind:"hunk"});continue}if(a==="\\ No newline at end of file"&&i&&L){(L==="-"||L===" ")&&n.add("Before"),(L==="+"||L===" ")&&n.add("After"),L=null;continue}let p=a[0];if(i&&i.some(c=>c>0)&&[" ","+","-"].includes(p)){let c=p!=="+",A=p!=="-";c&&i[0]--,A&&i[1]--,i.some(x=>x<0)&&(i=null,r=null);let f;if(r){let x=c?r.old[r.oi++]:null,Z=A?r.next[r.ni++]:null,k=M1=>M1&&M1.map(Y=>Y.text).join("")===a.slice(1);(!c||k(x))&&(!A||k(Z))?f=p===" "?void 0:p==="-"?x:Z:r=null}f?.some(x=>x.kind!=="context")&&(o=!0),s.push({text:a,kind:p==="+"?"added":p==="-"?"removed":"context",runs:f}),L=i?p:null}else s.push({text:a,kind:"header"}),L=null,i=null,r=null}return{lines:s,eof:[...n],highlighted:o}}fileDetailTemplate(C){let e=this.unwrappedFiles.has(C.path),t=this.patchPresentation(C),H=t.eof.length===2?"The old and new versions have no final newline.":t.eof.includes("Before")?"The old version has no final newline.":"The new version has no final newline.";return M`<div class=${e?"file-detail unwrap":"file-detail"}>
      <div class="patch-heading"><vaadin-button theme="secondary small" @click=${()=>this.wrapFile(C.path,e)}>${e?"Wrap Lines":"Unwrap Lines"}</vaadin-button></div>
      ${C.patch&&!t.highlighted?M`<p class="muted">${t.limited?"Detailed highlighting is unavailable for this many lines; the exact Git patch is shown as plain text.":C.patch.length>256*1024?"Detailed highlighting is unavailable for this large change.":"Detailed highlighting is unavailable for this change; line colors show the Git patch."}</p>`:l}
      ${t.eof.length?M`<p class="eof-note">${H}</p>`:l}
      <pre class="raw-file-patch" tabindex="0" aria-label="Git patch, scroll horizontally and vertically"><code>${t.raw||(t.lines.length?t.lines.map(r=>M`<span class=${`patch-line ${r.kind}`} aria-label=${r.kind==="added"?"Added line":r.kind==="removed"?"Removed line":l}>${r.runs?M`${r.text[0]}${r.runs.map(i=>i.kind==="added"?M`<ins>${i.text}</ins>`:i.kind==="removed"?M`<del>${i.text}</del>`:i.text)}`:r.text||" "}</span>`):"No content patch.")}</code></pre>
    </div>`}encryptedEditor(C){return this.encryptedPaths.has(C)||this.fileDetails.get(C)?.encrypted||this.result?.patches?.some(e=>e.path===C&&e.encrypted)}editorGuardToken(C){let e=C.session,t=e?.resetToken?.()||{};return{actor:C,session:e,revision:e?.revision,identity:t.identity??C.snapshot?.identity,latest:t.latest??e?.latestSnapshot?.identity,direction:e?.direction??C.direction,generation:C.generation}}encryptedEditorTokens(C){let e=C&&new Set(C);return[...this.renderRoot?.querySelectorAll?.("ha-ops-cm6-prototype")||[]].filter(t=>(!e||e.has(t.snapshot?.path))&&this.encryptedEditor(t.snapshot?.path)).map(t=>this.editorGuardToken(t))}editorGuardCurrent(C){let e=this.nativeEditor(C.actor.snapshot?.path),t=this.editorGuardToken(C.actor);return e===C.actor&&["session","revision","identity","latest","direction","generation"].every(H=>t[H]===C[H])}discardStateIdentity(){return JSON.stringify([[...this.openFiles].sort(),[...this.selectedFiles].sort(),this.draft,this.config?.selection,this.config?.source,this.config?.prepared,this.config?.confirmed,this.config?.error,this.backendVersion,this.connection])}requestVoluntaryDiscard(C,e,t,H=()=>!0){if(this.discardConfirmation||!H())return!1;let r=this.encryptedEditorTokens(e).filter(L=>L.session?.dirty||L.session?.conflict);if(!r.length)return t();let i=globalThis.document?.activeElement;for(;i?.shadowRoot?.activeElement;)i=i.shadowRoot.activeElement;return new Promise(L=>{this.discardConfirmation={descriptor:Object.freeze({...C}),actors:r,perform:t,valid:H,resolve:L,focus:i,result:this.result,ticket:this.result?.ticket,intent:this.result?.intent,source:this.config?.source,epoch:this.displayEpoch,auth:this.encryptionEpoch,state:this.discardStateIdentity()}})}discardConfirmationCurrent(C){return!!C&&C===this.discardConfirmation&&this.isConnected!==!1&&!this.pending&&!this.blocked&&!this.scopeDirty&&C.result===this.result&&C.ticket===this.result?.ticket&&C.intent===this.result?.intent&&C.epoch===this.displayEpoch&&C.auth===this.encryptionEpoch&&C.source===this.config?.source&&C.state===this.discardStateIdentity()&&C.valid()&&C.actors.every(e=>this.editorGuardCurrent(e))}cancelDiscardConfirmation(C=this.discardConfirmation){if(!C||C!==this.discardConfirmation)return;this.discardConfirmation=null;let e=C.focus;C.actors=[],C.perform=null,C.valid=null,C.focus=null,C.resolve(!1),e?.focus?.()}confirmDiscardTransition(C){if(!this.discardConfirmationCurrent(C)){C===this.discardConfirmation&&(this.cancelDiscardConfirmation(C),this.error="Result or action changed. Choose the action again.");return}this.discardConfirmation=null;let e=new Set(C.actors.map(H=>H.actor.snapshot.path)),t=C.perform;C.actors=[],C.perform=null,C.valid=null,C.focus=null;for(let H of e)this.cancelFile(H);this.selectedFiles=new Set([...this.selectedFiles].filter(H=>!e.has(H))),this.invalidateReview();try{C.resolve(t())}catch(H){this.error=H.message,C.resolve(!1)}}discardTemplate(){let C=this.discardConfirmation;return C?K5([C],e=>e,e=>M`<vaadin-confirm-dialog header="Discard Edited Encrypted Results?" .opened=${!0}
      confirm-theme="warning" cancel-theme="secondary" reject-theme="secondary" confirm-text="Discard Changes" cancel-text="Cancel" cancel-button-visible
      @confirm=${()=>this.confirmDiscardTransition(e)} @cancel=${()=>this.cancelDiscardConfirmation(e)} @closed=${()=>this.cancelDiscardConfirmation(e)}>
      The edited encrypted Results and their Undo and Redo history will be discarded. These files will be unselected. Cancel keeps your current work.
    </vaadin-confirm-dialog>`):l}guardVoluntaryAction(C,e,t=()=>!0){return this.guardDiscard?this.guardDiscard(C,e,t):this.requestVoluntaryDiscard(C,null,e,t)}expandFile(C,e,t=!1){if(!this.result||this.openFiles.has(C)===e||!this.result.patches.some(r=>r.path===C&&this.contentCapable(r)))return;if(!t){let r=this.result,i=this.discardStateIdentity();return this.requestVoluntaryDiscard({kind:"file",path:C,open:e},e?[...this.openFiles].filter(L=>L!==C):[C],()=>this.expandFile(C,e,!0),()=>this.result===r&&i===this.discardStateIdentity())}if(e)for(let r of[...this.openFiles])r!==C&&(this.cancelFile(r),this.openFiles.delete(r));let H=new Set(this.openFiles);e?H.add(C):H.delete(C),this.openFiles=H,e?this.loadFile(C):this.cancelFile(C)}expandAllFiles(C,e=!1){if(!this.result||this.fileChoiceBlocked())return;if(!e){let H=this.result,r=this.discardStateIdentity();return this.requestVoluntaryDiscard({kind:"bulk-files",open:C},null,()=>this.expandAllFiles(C,!0),()=>this.result===H&&r===this.discardStateIdentity())}this.collapsedDirectories=new Set(C?[]:this.changeTreeRows().filter(H=>H.children.size>0||!H.patch||H.patch.entry_kind==="directory").map(H=>H.path));let t=this.result.patches.filter(H=>this.contentCapable(H)).map(H=>H.path);if(this.openFiles=new Set(C?t:[]),C)for(let H of t)this.loadFile(H);else for(let H of t)this.cancelFile(H)}selectAllFiles(C){this.fileChoiceBlocked()||(this.selectedFiles=new Set(C?this.result.patches.filter(e=>e.eligible!==!1).map(e=>e.path):[]),this.applyReview=null,this.applyConfirmOpen=!1,this.saveReview=null,this.cancelSaveConfirmation())}wrapFile(C,e){let t=new Set(this.unwrappedFiles);e?t.delete(C):t.add(C),this.unwrappedFiles=t}cancelFile(C){let e=this.nativeEditor(C),t=this.fileDetails.get(C);if(this.encryptedPaths.has(C)||t?.encrypted||this.result?.patches?.some(i=>i.path===C&&i.encrypted)){t?.request?.controller?.abort(),e?.remove();let i=new Map(this.fileDetails);i.delete(C),this.fileDetails=i;for(let L of this.nativeDrafts.keys())try{JSON.parse(L)[1]===C&&this.nativeDrafts.delete(L)}catch{}this.displayEpoch++;return}if(t?.snapshot&&e?.session){let i;try{i=e.captureCandidate()}catch{}let L=e.suspend();L.candidate=i,this.nativeDrafts.set(this.nativeDraftKey(C),L),e.remove();return}if(t?.snapshot)return;this.fileDetails.get(C)?.request?.controller?.abort();let r=new Map(this.fileDetails);r.delete(C),this.fileDetails=r}responseObject(C){return C!==null&&typeof C=="object"&&!Array.isArray(C)&&[Object.prototype,null].includes(Object.getPrototypeOf(C))}safeResponseMessage(C){if(typeof C!="string")return"";let e=C.replace(/[\u0000-\u001f\u007f]/g," ").trim();return/https?:\/\/|[?&](?:access_token|token|key|authorization|auth|code)=|bearer\s|<!|<\/?[a-z][^>]*>|^[{[]/i.test(e)?"":e.slice(0,512)}invalidNativeResponse(C,e){return`Invalid ${C} response${e?` (HTTP ${e})`:""}. ${C==="folder"?"Retry loading this branch.":"Retry this file."}`}async readNativeJson(C,e,t,H="legacy"){let{signal:r}=e;if(r.aborted)throw Error(t);let i,L=new Promise((n,s)=>{i=()=>s(Error(t))});r.addEventListener("abort",i,{once:!0});let o=setTimeout(()=>e.abort(),12e3);try{let n=(async()=>{let s,a=H==="folder"?"Retry loading this branch.":"Retry this file.";try{s=await fetch(C,{cache:"no-store",signal:r})}catch(f){throw H!=="diff"?f:Error(r.aborted?t:`No response from the server. ${a}`)}if([401,403].includes(s.status)&&globalThis.dispatchEvent?.(new CustomEvent("ha-ops-encryption-lock")),H!=="diff"){let f=await s.json();if(!s.ok||!f.ok)throw Error(f.message||t);return f}let d=Number.isInteger(s.status)&&s.status>=100&&s.status<=599?s.status:null,p=d?`HTTP ${d}: `:"",c=s.headers?.get?.("content-type")?.split(";")[0].trim().toLowerCase();if(c&&c!=="application/json"&&!/^application\/[a-z0-9.+-]+\+json$/.test(c))throw Error(`${p}The server returned a non-JSON response. ${a}`);let A;try{A=await s.json()}catch{throw Error(r.aborted?t:s.ok?this.invalidNativeResponse(H,d):`${p}The server returned invalid JSON. ${a}`)}if(!this.responseObject(A)||typeof A.ok!="boolean")throw Error(this.invalidNativeResponse(H,d));if(!s.ok||A.ok!==!0){let f=Error(p+(this.safeResponseMessage(A.message)||`The server refused the request. ${a}`));throw f.stale=d===409&&A.message==="Preview is stale; run a fresh Preview.",f}return this.nativeReadStatuses.set(A,d),A})();return await Promise.race([n,L])}finally{clearTimeout(o),r.removeEventListener("abort",i)}}validateFileResponse(C){let e=C.file,t=()=>{throw Error(this.invalidNativeResponse("diff",this.nativeReadStatuses.get(C)))},H=L=>L==null||this.responseObject(L)&&Number.isSafeInteger(L.uid)&&L.uid>=0&&Number.isSafeInteger(L.gid)&&L.gid>=0&&typeof L.mode=="string"&&/^[0-7]{4}$/.test(L.mode),r=L=>this.responseObject(L)&&H(L.before)&&H(L.after);(!this.responseObject(e)||typeof e.patch!="string"||!r(e.metadata)||!Array.isArray(e.parents)||!e.parents.every(L=>r(L)&&typeof L.path=="string"))&&t();let i=e.intraline;return i!==void 0&&(!this.responseObject(i)||!["available","unavailable","unchanged"].includes(i.status)||i.status==="available"&&(!Array.isArray(i.hunks)||!i.hunks.every(L=>this.responseObject(L)&&typeof L.label=="string"&&Array.isArray(L.runs)&&L.runs.every(o=>this.responseObject(o)&&["context","added","removed","newline"].includes(o.kind)&&typeof o.text=="string"))))?{...e,intraline:{status:"unavailable",reason:"Optional intraline response was invalid; inspect the raw Git patch.",hunks:[]}}:i&&typeof i.reason!="string"?{...e,intraline:{...i,reason:"Inspect the raw Git patch."}}:e}nativeFileModule(){return import(new URL("assets/cm6-prototype.js",z()).href)}loadFile(C,e=!1,t=!1){let H=this.result,r=this.fileDetails.get(C);if(!H?.ticket||!H.patches.some(n=>n.path===C&&this.contentCapable(n))||r&&(!e||!r.error))return;if(!t&&this.encryptedEditorTokens().some(n=>n.actor.snapshot?.path!==C&&(n.session?.dirty||n.session?.conflict))){let n=this.discardStateIdentity();return this.requestVoluntaryDiscard({kind:"load-file",path:C},[...this.openFiles].filter(s=>s!==C),()=>this.loadFile(C,e,!0),()=>this.result===H&&n===this.discardStateIdentity())}let i={},L=()=>!this.encryptedEditorTokens().some(n=>n.actor.snapshot?.path!==C&&(n.session?.dirty||n.session?.conflict));this.fileDetails=new Map(this.fileDetails).set(C,{request:i});let o=()=>this.result===H&&this.openFiles.has(C)&&this.fileDetails.get(C)?.request===i;this.detailQueue=this.detailQueue.then(async()=>{if(!o()||!this.openFiles.has(C))return;i.controller=new AbortController;let n=new URL("native-preview-file",z());n.search=new URLSearchParams({ticket:H.ticket,direction:H.intent,path:C});let s;try{let a=await this.readNativeJson(n,i.controller,"Diff request timed out. Retry this file.","diff");if(!o())return;if(a.ticket!==H.ticket||a.intent!==H.intent||this.responseObject(a.file)&&a.file.path!==C)throw Object.assign(Error("The diff no longer matches this Preview. Run a fresh Preview."),{stale:!0});if(a.snapshot){if(a.snapshot.capability!=="cm6-native-v1"||a.snapshot.path!==C||typeof a.snapshot.identity!="string"||typeof a.snapshot.H!="string"||typeof a.snapshot.G!="string")throw Error("Invalid full file snapshot");let{validateNativeSnapshot:d}=await this.nativeFileModule();if(d(a.snapshot,H.intent==="save"?"ha-to-git":"git-to-ha"),!o())return;if(!L())throw Error("An edited encrypted Result is open. Choose this file again to review discarding it.");this.closeOtherNativeEditors(C)}if(!L())throw Error("An edited encrypted Result is open. Choose this file again to review discarding it.");s={file:this.validateFileResponse(a),snapshot:a.snapshot,cm6Reason:a.cm6_reason}}catch(a){s={error:a.message,stale:a.stale===!0}}o()&&this.cacheFileDetail(C,s)})}cacheFileDetail(C,e,t=64*1024*1024){let H=new Map(this.fileDetails);if(e.file){let r=new TextEncoder().encode(JSON.stringify(e.file)).byteLength;if(r>t)e={error:"Diff exceeds the display budget. Review fewer files."};else{let i=[...H].reduce((L,[o,n])=>L+(o===C?0:n.bytes||0),0);for(let[L,o]of H){if(i+r<=t)break;L!==C&&o.file&&(i-=o.bytes||0,H.set(L,{error:"Diff was evicted from the display cache. Retry this file."}))}e={...e,bytes:r}}}this.fileDetails=H.set(C,e)}updated(C){if(this.discardConfirmation&&!this.discardConfirmationCurrent(this.discardConfirmation)&&(this.cancelDiscardConfirmation(),this.error="Result or action changed. Choose the action again."),C.has("connection")&&!["connected","http"].includes(this.connection)&&(this.resetEncryptionContext(),this.invalidateEncryptedViews()),C.has("mode")&&this.mode!=="structure"&&this.resetEncryptionContext(),this.result&&(C.has("selectedFiles")||C.has("result"))){let e=new Set(this.result.patches.filter(H=>H.eligible!==!1).map(H=>H.path)),t=new Set([...this.selectedFiles].filter(H=>e.has(H)));t.size!==this.selectedFiles.size&&(this.selectedFiles=t)}if(this.mode==="changes"&&this.toggleAttribute?.("shown",!!(this.result||this.error||this.pending||this.config?.apply_operation||this.config?.save_operation||this.applyMessage||this.saveMessage||this.rollbackReceipt)),C.has("scopeDirty")&&this.scopeDirty&&this.invalidateResult(),C.has("rollbackReceipt")&&this.showRollbackReceipt(),C.has("backendVersion")&&C.get("backendVersion")!==this.backendVersion&&(this.resetEncryptionContext(),this.invalidateEncryptedViews()),this.saveConfirmation&&!this.currentSaveConfirmation(this.saveConfirmation)&&this.cancelSaveConfirmation(),C.has("blocked")&&this.blocked&&(this.confirmOpen=!1,this.cancelSaveConfirmation(),this.applyConfirmOpen=!1),C.has("config")&&this.config){(this.storageLifecycleConfirmation||["native_stop_storage_core","native_start_storage_core"].includes(this.recoveryConfirm))&&!this.storageLifecycleConfirmationCurrent()&&(this.storageLifecycleConfirmation=null,["native_stop_storage_core","native_start_storage_core"].includes(this.recoveryConfirm)&&(this.recoveryConfirm=null)),this.storageConfirmation&&!this.storageConfirmationCurrent()&&(this.storageConfirmation=null,this.recoveryConfirm==="native_leave_apply"&&(this.recoveryConfirm=null)),this.recoveryReceived=performance.now(),C.get("config")?.apply_operation?.operation_id!==this.config.apply_operation?.operation_id&&(this.recoveryConfirm=null),!this.config.apply_operation&&this.config.apply_status&&!this.rollbackReceipt&&(this.applyMessage=this.config.apply_status.message?`Recorded Apply outcome: ${this.config.apply_status.message}`:""),C.get("config")?.save_operation&&!this.config.save_operation&&this.config.save_status&&(this.error=this.config.save_status.ok?"":this.config.save_status.message||"",this.saveMessage=this.config.save_status.ok&&this.config.save_status.message||"");let e=JSON.stringify([this.config.confirmed,this.config.prepared,this.config.error]);e!==this.readinessKey&&(this.readinessKey=e,this.invalidateResult());let t=JSON.stringify(this.config.selection);t!==this.selectionKey&&(this.selectionKey=t,this.dirty||(this.draft=structuredClone(this.config.selection||{include:[],exclude:[]}),this.setDraftDirty(!1)),this.invalidateResult()),this.source!==this.config.source&&(this.source=this.config.source,this.resetEncryptionContext(),this.invalidateEncryptedViews())}C.has("connection")&&!["connected","http"].includes(this.connection)&&(this.invalidateEncryptedViews(),this.confirmOpen=!1),this.mode==="structure"&&["connected","http"].includes(this.connection)&&this.encryptionLoad==="idle"&&!this.blocked&&!this.pending&&!this.encryptionOwner&&this.encryptionAction("status"),this.mode==="structure"&&["connected","http"].includes(this.connection)&&!["idle","loading"].includes(this.encryptionLoad)&&!this.encryptionOwner&&!this.treeBranches.has("")&&this.loadBranch("")}visibleTreeRows(){let C=[],e=(t,H)=>{let r=this.treeBranches.get(t);if(r){for(let i of r.items)C.push({...i,level:H}),this.treeExpanded.has(i.path)&&e(i.path,H+1);(r.loading||r.error||r.pages*50<r.size)&&C.push({path:`@more:${t}`,branch:t,kind:"continuation",level:H,name:r.error?"Retry loading":r.loading?"Loading\u2026":"Load more",loading:r.loading,error:r.error,refreshFailed:r.refreshFailed})}};return e("",0),C}loadBranch(C,e=!1,t=!1){let H=this.treeBranches.get(C);if(H?.loading||H&&!e&&!H.error&&!H.stale&&!t)return H?.promise||Promise.resolve();if(e&&H&&!H.error&&H.pages*50>=H.size)return Promise.resolve();let r=this.treeEpoch,i={...H||{items:[],size:1,pages:0},loading:!0,error:null,request:{}},L=t||!!(H?.refreshFailed||H?.stale),o=L?0:i.pages;this.treeBranches=new Map(this.treeBranches).set(C,i);let n=()=>r===this.treeEpoch&&this.treeBranches.get(C)?.request===i.request,s=this.treeQueue.catch(()=>{}).then(async()=>{if(this.encryptionOwner&&await this.encryptionOwner.finished,!n())return;let a=new AbortController;this.treeRead=a;try{let d=new URL("native-tree",z());C&&d.searchParams.set("path",C),d.searchParams.set("page",String(o)),d.searchParams.set("page_size","50");let p=await this.readNativeJson(d,a,"Folder request timed out. Retry loading this branch.");if(!n())return;if(!Array.isArray(p.items)||!Number.isInteger(p.size)||p.size<0||p.items.length>50||p.items.length>Math.max(0,p.size-o*50)||o*50<p.size&&!p.items.length||p.path!==C||p.page!==o||p.page_size!==50||p.items.some(A=>!A||typeof A.path!="string"||typeof A.name!="string"||!["file","directory","symlink","special"].includes(A.kind)||(C?A.path.slice(0,A.path.lastIndexOf("/"))!==C:!(A.path==="homeassistant"||/^addon_configs\/[^/]+$/.test(A.path)))))throw Error("Invalid folder page. Retry loading this branch.");!C&&o===0&&(this.treeInventory=p.inventory||{complete:!1});let c=new Map((L?[]:i.items).map(A=>[A.path,A]));for(let A of p.items)c.set(A.path,A),(A.encrypted||A.intended_encrypt||A.path==="homeassistant/.storage/core.config_entries")&&this.encryptedPaths.add(A.path);this.treeBranches=new Map(this.treeBranches).set(C,{...i,items:[...c.values()],size:p.size,pages:o+1,loading:!1,error:null,refreshFailed:!1,stale:!1})}catch(d){n()&&(this.treeBranches=new Map(this.treeBranches).set(C,{...i,items:i.items.map(p=>this.staleSizeRow(p)),loading:!1,error:d.message,refreshFailed:L}))}finally{n()&&this.treeRead===a&&(this.treeRead=null)}});return i.promise=s,this.treeQueue=s,s}toggleTree(C,e){this.treeExpanded=new Set(this.treeExpanded),e?(this.treeExpanded.add(C),this.restoreTreeBranch(C)):this.treeExpanded.delete(C)}async restoreTreeBranch(C,e=!1,t=!0){let H=this.treeEpoch,r=this.treeBranches.get(C),i=e||r?.stale||r?.refreshFailed;for(await this.loadBranch(C,!1,e);H===this.treeEpoch&&(C===""||this.treeExpanded.has(C))&&this.treeBranches.get(C)?.pages<(this.treeExtents.get(C)||1)&&!this.treeBranches.get(C)?.error&&this.treeBranches.get(C)?.pages*50<this.treeBranches.get(C)?.size;)await this.loadBranch(C,!0);if(H!==this.treeEpoch)return;let L=this.treeBranches.get(C);if(L?.error&&i&&r?.items.length&&(this.treeBranches=new Map(this.treeBranches).set(C,{...r,loading:!1,error:L.error,stale:!0,refreshFailed:!0,items:r.items.map(o=>this.staleTreeRow(o))})),L&&!L.error&&!L.stale&&L.pages*50>=L.size&&this.pruneTreeBranch(C,L),!(!t||!this.treeExpanded.has(C)||L?.error))for(let o of this.treeBranches.get(C)?.items||[])o.hasChildren&&this.treeExpanded.has(o.path)&&await this.restoreTreeBranch(o.path)}pruneTreeBranch(C,e){let t=new Set(e.items.filter(r=>r.hasChildren).map(r=>r.path)),H=new Set([...this.treeExpanded,...this.treeExtents.keys(),...this.treeBranches.keys()]);for(let r of H)if(!(!r||(r==="homeassistant"||/^addon_configs\/[^/]+$/.test(r)?"":r.slice(0,r.lastIndexOf("/")))!==C||t.has(r))){this.treeExpanded=new Set([...this.treeExpanded].filter(L=>L!==r&&!L.startsWith(r+"/")));for(let L of this.treeExtents.keys())(L===r||L.startsWith(r+"/"))&&this.treeExtents.delete(L);this.treeBranches=new Map([...this.treeBranches].filter(([L])=>L!==r&&!L.startsWith(r+"/")))}}treeFocus(){let C=globalThis.document?.activeElement;for(;C?.shadowRoot?.activeElement;)C=C.shadowRoot.activeElement;return C}async refreshTree(){if(this.treeRefreshing)return;let C=new Set(this.treeExpanded),e=new Set(C),t=new Map(this.treeExtents);for(let[a,d]of this.treeBranches)t.set(a,Math.max(t.get(a)||1,d.pages));let H=this.treeFocus(),r=H;for(;r&&!r.dataset?.treeFocus;)r=r.parentElement||r.getRootNode?.().host;let i=r?{path:r.dataset.treeFocusPath??r.dataset.treePath,control:r.dataset.treeFocus}:null,L=!1,o=a=>{a.composedPath?.()[0]!==H&&(L=!0)};globalThis.document?.addEventListener("focusin",o),this.resetTreeReads();let n=this.treeEpoch;this.treeRefreshing=!0,this.treeBranches=new Map([...this.treeBranches].map(([a,d])=>[a,{...d,stale:!0,items:d.items.map(p=>this.staleTreeRow(p))}])),this.treeInventory={complete:!1},this.treeExtents=t;let s=a=>this.restoreTreeBranch(a,!0,!1);try{await s(""),this.treeBranches.get("")?.error&&(this.treeInventory={complete:!1});for(let a of[...e].sort((d,p)=>d.split("/").length-p.split("/").length)){if(n!==this.treeEpoch)return;if(this.treeBranches.get("")?.error)break;let d=a.split("/");if(d.slice(0,-1).some((c,A)=>!(A===0&&c==="addon_configs")&&!e.has(d.slice(0,A+1).join("/")))||!e.has(a)||[...this.treeBranches].some(([c,A])=>c&&a.startsWith(c+"/")&&A.error))continue;[...this.treeBranches.values()].flatMap(c=>c.items).find(c=>c.path===a)?.hasChildren&&await s(a)}if(n!==this.treeEpoch)return;for(let a of C)this.treeExpanded.has(a)||e.delete(a);for(let a of this.treeExpanded)C.has(a)||e.add(a);if(this.treeExpanded=e,await this.updateComplete,this.renderRoot?.querySelector("vaadin-grid")?.requestContentUpdate(),await new Promise(a=>(globalThis.requestAnimationFrame||(d=>d()))(a)),i&&!L){let a=i.path,d=[...this.renderRoot?.querySelectorAll("[data-tree-focus]")||[]].filter(c=>(!c.getClientRects||c.getClientRects().length>0)&&!c.closest?.("[hidden]")&&(!globalThis.getComputedStyle||globalThis.getComputedStyle(c).visibility!=="hidden")),p;for(;typeof a=="string"&&!p;)p=d.find(c=>(c.dataset.treeFocusPath??c.dataset.treePath)===a&&c.dataset.treeFocus===i.control)||d.find(c=>(c.dataset.treeFocusPath??c.dataset.treePath)===a),a=a.includes("/")?a.slice(0,a.lastIndexOf("/")):null;p?.focus()}}finally{globalThis.document?.removeEventListener("focusin",o),n===this.treeEpoch&&(this.treeRefreshing=!1)}}resetTreeReads(){this.treeEpoch++,this.treeRead?.abort(),this.treeRead=null,this.treeQueue=Promise.resolve(),this.treeRefreshing=!1,this.treeBranches=new Map([...this.treeBranches].map(([C,e])=>[C,e.loading?{...e,loading:!1,request:null,stale:!0,items:e.items.map(t=>this.staleTreeRow(t)),error:"Read interrupted. Retry loading this branch."}:e]))}staleSizeRow(C){return{...C,size_info:{bytes:null,status:"unavailable",reason:"Refresh required; previous size is stale"}}}staleTreeRow(C){return{...this.staleSizeRow(C),index:"Git index unavailable"}}treeSize(C){if(C.kind==="continuation")return"";let e=C.size_info;if(e?.status==="not_applicable")return"Not counted";if(!["complete","partial"].includes(e?.status)||!Number.isSafeInteger(e.bytes)||e.bytes<0)return"Size unavailable";let t=e.bytes,H=0,r=["B","KB","MB","GB"];for(;t>=1024&&H<r.length-1;)t/=1024,H++;return`${e.status==="partial"?"Partial: ":""}${H?t.toFixed(1):t} ${r[H]}`}treeSizeReason(C){return typeof C.size_info?.reason=="string"?C.size_info.reason.slice(0,160):"Observed logical size unavailable"}treeDetails(C){if(C.kind==="continuation")return C.error||"";let e=[C.reason,C.index];if(C.kind==="directory"&&/^addon_configs\/[^/]+$/.test(C.path)){e.push("App config folder");let t=this.treeInventory,H=C.path.split("/")[1],r=t?.addons&&Object.hasOwn(t.addons,H)?t.addons[H]:null;t?.complete?r?(e.push(r.name||H,r.state==="started"?"Running":r.state==="stopped"?"Stopped":"Status unavailable"),r.repository&&e.push(t.repositories&&Object.hasOwn(t.repositories,r.repository)?t.repositories[r.repository]:`Repository slug: ${r.repository}`)):e.push("No matching installed App, possible leftover"):e.push("Installed App status unavailable")}return C.encryption_pending&&e.push("Encryption change pending"),e.filter(Boolean).join(" \xB7 ")}setDraftDirty(C){this.dirty=C,this.draftChanged?.(C)}folderSelected(C,e=this.draft){let t=!1,H=-1;for(let[r,i]of[[!0,e.include],[!1,e.exclude]])for(let L of i)(C===L||C.startsWith(L+"/"))&&L.length>H&&(t=r,H=L.length);return t}folderState(C){let e=this.folderSelected(C),t=[...this.draft.include,...this.draft.exclude].some(H=>H.startsWith(C+"/")&&this.folderSelected(H)!==e);return{checked:e,indeterminate:t}}toggleFolder(C,e,t=!1){if(!t){let i=this.discardStateIdentity();return this.guardVoluntaryAction({kind:"tracking",path:C,checked:e},()=>this.toggleFolder(C,e,!0),()=>!this.pending&&!this.blocked&&i===this.discardStateIdentity())}let H=i=>i!==C&&!i.startsWith(C+"/"),r={include:this.draft.include.filter(H),exclude:this.draft.exclude.filter(H)};this.folderSelected(C,r)!==e&&r[e?"include":"exclude"].push(C),r.include.sort(),r.exclude.sort(),this.draft=r,this.setDraftDirty(!0),this.invalidateResult()}async act(C,e={},t=!1){if(this.pending||this.blocked)return;if(!t&&["native_preview","native_prepare","native_confirm_selection"].includes(C)){let r=this.config?.source,i=this.encryptionEpoch,L=JSON.stringify([this.draft,this.config?.selection,this.config?.prepared,this.config?.confirmed,this.config?.error,this.backendVersion]),o=Object.freeze({...e});return this.guardVoluntaryAction({kind:C,direction:o.direction},()=>this.act(C,o,!0),()=>!this.pending&&!this.blocked&&r===this.config?.source&&i===this.encryptionEpoch&&L===JSON.stringify([this.draft,this.config?.selection,this.config?.prepared,this.config?.confirmed,this.config?.error,this.backendVersion]))}this.pending=!0,this.invalidateResult(),this.error="",this.confirmOpen=!1;let H=this.displayEpoch;try{let r=await this.runCommand(C,C==="native_confirm_selection"?{include:this.draft.include,exclude:this.draft.exclude}:e);r?.native_result&&C==="native_preview"&&H===this.displayEpoch&&["connected","http"].includes(this.connection)&&(this.result=r.native_result),C==="native_confirm_selection"&&this.setDraftDirty(!1)}catch(r){this.error=r.message}finally{this.pending=!1}}cancelSaveConfirmation(C){arguments.length&&C!==this.saveConfirmation||(this.saveConfirmation=null,this.saveConfirmOpen=!1)}saveSelectionIdentity(){return this.candidateSelectionIdentity()}saveConfigIdentity(){return JSON.stringify([this.config?.selection,this.config?.source,this.config?.prepared,this.config?.confirmed,this.config?.error,this.backendVersion])}saveReady(){return!this.fileChoiceBlocked()&&!this.dirty&&!this.scopeDirty&&this.config?.confirmed!==!1&&this.config?.prepared!==!1&&!this.config?.error&&this.result?.intent!=="apply"&&this.isConnected!==!1}setSaveSubject(C){this.saveSubject!==C&&(this.saveSubject=C,this.saveReview=null,this.cancelSaveConfirmation())}setSaveAcknowledgement(C,e,t){if(C==="parents"){if(!this.saveReady()||!this.saveReview){t&&(t.checked=this.parentsAck);return}this.cancelSaveConfirmation(),this.parentsAck=!!e,t&&(t.checked=this.parentsAck)}}openSaveConfirmation(){this.cancelSaveConfirmation();let C=this.saveReview;if(!this.saveReady()||!C?.review_id||C.parent_required&&!this.parentsAck)return;let e=H=>Object.freeze((H||[]).map(r=>Object.freeze({path:r.path,patch:r.patch,metadata:JSON.stringify(r.metadata||{before:r.before,after:r.after,deleted:r.deleted})}))),t=Object.freeze({review_id:C.review_id,source:C.source,branch:C.branch,subject:C.subject,scope_changed:!!C.scope_changed,parent_required:!!C.parent_required,ambiguous_preserved:Object.freeze([...C.ambiguous_preserved||[]]),exclusions:Object.freeze([...C.exclusions||[]]),files:e(C.files),directories:e(C.selected_directories),parents:e(C.parent_changes)});this.saveConfirmation=Object.freeze({review:t,original:C,result:this.result,epoch:this.displayEpoch,parentsAck:this.parentsAck,subject:this.saveSubject,selection:this.saveSelectionIdentity(),config:this.saveConfigIdentity()}),this.saveConfirmOpen=!0}currentSaveConfirmation(C){if(!C||C!==this.saveConfirmation||!this.saveConfirmOpen||!this.saveReady())return!1;let e=this.saveReview,t=C.review,H=(r,i)=>(r||[]).length===i.length&&i.every((L,o)=>{let n=r[o];return n.path===L.path&&n.patch===L.patch&&JSON.stringify(n.metadata||{before:n.before,after:n.after,deleted:n.deleted})===L.metadata});return!!(C.original===e&&t.review_id===e?.review_id&&t.source===e.source&&t.branch===e.branch&&t.subject===e.subject&&t.scope_changed===!!e.scope_changed&&t.parent_required===!!e.parent_required&&t.ambiguous_preserved.length===(e.ambiguous_preserved||[]).length&&t.ambiguous_preserved.every((r,i)=>r===e.ambiguous_preserved[i])&&t.exclusions.length===(e.exclusions||[]).length&&t.exclusions.every((r,i)=>r===e.exclusions[i])&&H(e.files,t.files)&&H(e.selected_directories,t.directories)&&H(e.parent_changes,t.parents)&&C.result===this.result&&C.epoch===this.displayEpoch&&C.parentsAck===this.parentsAck&&C.subject===this.saveSubject&&C.selection===this.saveSelectionIdentity()&&C.config===this.saveConfigIdentity()&&(!t.parent_required||C.parentsAck))}nativeSaveMessage(C){if(C?.native_result?.message)return C.native_result.message;let e=C?.command_record,t=e?.result;return e?.status==="terminal"?`${t?.message||"Recorded Save command completed."}${t?.commit?` Commit ${t.commit}`:""} No publication was repeated.`:"Save command is already accepted or its outcome is uncertain. Inspect publication status; no publication was repeated."}async reviewSave(){if(!this.saveReady())return;this.cancelSaveConfirmation();let C=this.displayEpoch,e=this.result,t=this.candidateSelectionIdentity();this.pending=!0,this.saveReview=null,this.saveMessage="",this.error="",this.parentsAck=!1;try{let H=await this.runCommand("native_review_save",{selected:[...this.selectedFiles].filter(r=>this.result.patches.some(i=>i.path===r&&i.eligible!==!1&&i.entry_kind!=="directory")),selected_directories:[...this.selectedFiles].filter(r=>this.result.patches.some(i=>i.path===r&&i.eligible!==!1&&i.entry_kind==="directory")),subject:this.saveSubject,candidates:this.captureCandidates(),...this.result?.ticket?{preview_ticket:this.result.ticket}:{}});t&&t===this.candidateSelectionIdentity()&&C===this.displayEpoch&&e===this.result&&["connected","http"].includes(this.connection)&&(this.saveReview=H?.native_result?.review_id?H.native_result:null,this.saveReview||(this.saveMessage="Review is diagnostic only; request a fresh Review Save."))}catch(H){this.error=H.message}finally{this.pending=!1}}async confirmSave(C,e){if(e?.type!=="confirm"||!this.currentSaveConfirmation(C)){this.cancelSaveConfirmation(C);return}let t=[...this.selectedFiles].map(r=>this.nativeDraftKey(r)),H={review_id:C.review.review_id,parents_ack:C.parentsAck,scope_ack:!!C.review.scope_changed};this.cancelSaveConfirmation(),this.pending=!0,this.invalidateResult(),this.error="";try{let r=await this.runCommand("native_save",H);if(this.saveMessage=this.nativeSaveMessage(r),r?.native_result?.published===!0)for(let i of t)this.nativeDrafts.delete(i)}catch(r){this.error=r.message}finally{this.pending=!1}}async inspectSave(){let C=this.config?.save_operation;if(!(this.pending||!C||!C.inspect_available||!["connected","http"].includes(this.connection))){this.pending=!0,this.invalidateResult(),this.error="";try{let e=await this.runCommand("native_inspect_save",{operation_id:C.operation_id});this.saveMessage=this.nativeSaveMessage(e)}catch(e){this.error=e.message}finally{this.pending=!1}}}async loadHistory(C=0){if(this.blocked||this.pending||this.dirty||!this.config?.prepared||!["connected","http"].includes(this.connection))return;let e=this.history;this.invalidateResult();let t=this.displayEpoch;this.pending=!0,this.error="";try{let H=await this.runCommand("native_history",C?{offset:C,source:e?.source,scope:e?.scope}:{});t===this.displayEpoch&&["connected","http"].includes(this.connection)&&(this.history=H?.native_result||null)}catch(H){this.error=H.message}finally{this.pending=!1}}async chooseHistory(C){if(this.blocked||this.pending||!["connected","http"].includes(this.connection)||!this.history?.commits.some(t=>t.commit===C))return;this.applyReview=null,this.applyConfirmOpen=!1,this.historyDiff=null,this.historySelected=new Set;let e=++this.displayEpoch;this.pending=!0,this.error="";try{let t=await this.runCommand("native_history_diff",{commit:C});e===this.displayEpoch&&["connected","http"].includes(this.connection)&&(this.historyDiff=t?.native_result||null)}catch(t){this.error=t.message}finally{this.pending=!1}}toggleHistory(C,e,t){if(this.blocked||this.pending||!["connected","http"].includes(this.connection)||!this.historyDiff?.paths.includes(C)){t&&(t.checked=this.historySelected.has(C));return}let H=new Set(this.historySelected);e?H.add(C):H.delete(C),this.historySelected=H,this.applyReview=null,this.applyConfirmOpen=!1}async reviewRestore(){if(this.blocked||this.pending||this.dirty||!this.historyDiff||!this.historySelected.size||!["connected","http"].includes(this.connection))return;let C=this.displayEpoch,e=this.historyDiff;this.applyReview=null,this.applyConfirmOpen=!1,this.applyAck=!1,this.applyParentsAck=!1,this.applyBackupAck=!1,this.pending=!0,this.error="";try{let t=await this.runCommand("native_review_restore",{commit:e.commit,selected:[...this.historySelected]});C===this.displayEpoch&&e===this.historyDiff&&["connected","http"].includes(this.connection)&&(this.applyReview=t?.native_result?.review_id?t.native_result:null)}catch(t){this.error=t.message}finally{this.pending=!1}}historyTemplate(C){return M`<vaadin-button theme="secondary" data-testid="native-history" ?disabled=${C||this.dirty||!this.config?.prepared} @click=${()=>this.loadHistory()}>Git History</vaadin-button>
      ${this.history?M`<h3>Reachable Git history</h3><p>Prepared source: <code>${this.history.source}</code></p>
        ${this.history.commits.map(e=>M`<p><vaadin-button theme="secondary" ?disabled=${C} @click=${()=>this.chooseHistory(e.commit)}>${e.subject} — ${e.date}</vaadin-button> <code>${e.commit}</code></p>`)}
        ${this.history.next_offset!==null?M`<vaadin-button theme="secondary" ?disabled=${C} @click=${()=>this.loadHistory(this.history.next_offset)}>Next history page</vaadin-button>`:M`<p>End of reachable history.</p>`}`:l}
      ${this.historyDiff?M`<h3>Historical raw Git diff</h3><p>${this.historyDiff.semantics}: <code>${this.historyDiff.commit}</code></p><pre>${this.historyDiff.patch||"No selected-scope content changes in this commit."}</pre>
        <h4>Choose exact Restore files</h4><p>Restore replaces newer selected edits with this historical state. Files absent in the selected commit are deleted. Other files remain unchanged.</p>
        ${this.historyDiff.paths.map(e=>M`<p><vaadin-checkbox .label=${`Restore file: ${e}`} .checked=${this.historySelected.has(e)} ?disabled=${C} @change=${t=>this.toggleHistory(e,t.target.checked,t.target)}></vaadin-checkbox></p>`)}
        <vaadin-button theme="secondary" data-testid="native-review-restore" ?disabled=${C||!this.historySelected.size} @click=${()=>this.reviewRestore()}>Restore Preview</vaadin-button>`:l}`}applyAttributesText(C){let e=t=>typeof t=="number"?t.toString(8).padStart(4,"0"):t;return JSON.stringify((C||[]).map(t=>({...t,current:t.current?{...t.current,mode:e(t.current.mode)}:null,changes:Object.fromEntries(Object.entries(t.changes||{}).map(([H,r])=>[H,H==="mode"?{before:e(r.before),after:e(r.after)}:r]))})),null,2)}setApplyAcknowledgement(C,e,t){if(["applyAck","applyParentsAck","applyBackupAck"].includes(C)){if(this.blocked||this.pending||this.scopeDirty||this.dirty||this.applyReview?.candidate_paths&&this.applyCandidateIdentity!==this.candidateSelectionIdentity()||!this.applyReview||!["connected","http"].includes(this.connection)||C==="applyBackupAck"&&!this.applyReview.backup_warning){t&&(t.checked=this[C]);return}this[C]=!!e,t&&(t.checked=this[C])}}async reviewApply(){if(this.fileChoiceBlocked()||this.dirty||!this.selectedFiles.size)return;let C=this.displayEpoch,e=this.result,t=this.candidateSelectionIdentity();this.pending=!0,this.applyReview=null,this.applyAck=!1,this.applyParentsAck=!1,this.applyBackupAck=!1,this.error="";try{let H=await this.runCommand("native_review_apply",{selected:[...this.selectedFiles].filter(r=>this.result.patches.some(i=>i.path===r&&i.eligible!==!1&&i.entry_kind!=="directory")),selected_directories:[...this.selectedFiles].filter(r=>this.result.patches.some(i=>i.path===r&&i.eligible!==!1&&i.entry_kind==="directory")),candidates:this.captureCandidates(),...this.result?.ticket?{preview_ticket:this.result.ticket}:{}});t&&t===this.candidateSelectionIdentity()&&C===this.displayEpoch&&e===this.result&&["connected","http"].includes(this.connection)&&(this.applyReview=H?.native_result?.review_id?H.native_result:null,this.applyCandidateIdentity=t)}catch(H){this.error=H.message}finally{this.pending=!1}}async confirmApply(){if(this.blocked||this.pending||!this.applyReview||this.applyReview.file_metadata_required&&!this.applyAck||this.applyReview.parent_required&&!this.applyParentsAck||this.applyReview.backup_unavailable||this.applyReview.backup_warning&&!this.applyBackupAck||!["connected","http"].includes(this.connection))return;let C=[...this.selectedFiles].map(t=>this.nativeDraftKey(t)),e={review_id:this.applyReview.review_id,metadata_ack:this.applyAck,backup_ack:this.applyBackupAck,parents_ack:this.applyParentsAck};this.pending=!0,this.invalidateResult(),this.error="";try{let t=await this.runCommand("native_apply",e);if(t?.ok&&t.native_result)for(let H of C)this.nativeDrafts.delete(H);this.applyMessage=t?.native_result?.message||t?.message||"Apply command recorded; inspect recovery."}catch(t){this.error=t.message}finally{this.pending=!1}}recoveryActionCurrent(C){let e=this.config?.apply_operation?.operation_id||this.config?.apply_status?.command_id;return this.recoveryAction===C&&this.isConnected!==!1&&(!e||e===C.ownerId)}rollbackUnconfirmed(C){return!!(this.rollbackReceipt&&this.rollbackReceipt.ownerId===C?.operation_id&&!this.rollbackReceipt.settled)}showRollbackReceipt(){let C=this.rollbackReceipt,e=this.recoveryAction;!C||this.config?.apply_operation?.operation_id&&this.config.apply_operation.operation_id!==C.ownerId||C.settled&&e?.command==="native_rollback_apply"&&e.ownerId===C.ownerId&&(this.pending=!1,this.recoveryError?.action===e&&this.error===this.recoveryError.message&&(this.error="",this.recoveryError=null))}storageConfirmationCurrent(){let C=this.storageConfirmation,e=this.config?.apply_operation;return!!(C&&e?.storage&&e?.write_phase==="storage_awaiting_confirmation"&&e?.recovery_status?.confirmation_available&&C.operationId===e.operation_id&&C.confirmationId===e.storage_user_check?.confirmation_id&&C.generation===e.generation)}openStorageConfirmation(){let C=this.config?.apply_operation;this.pending||!C?.recovery_status?.confirmation_available||!C.storage_user_check?.confirmation_id||(this.storageConfirmation=Object.freeze({operationId:C.operation_id,confirmationId:C.storage_user_check.confirmation_id,generation:C.generation}),this.recoveryConfirm="native_leave_apply")}storageLifecycleConfirmationCurrent(C=this.recoveryConfirm){let e=this.storageLifecycleConfirmation,t=this.config?.apply_operation,H=C==="native_stop_storage_core"?"stop":C==="native_start_storage_core"?"start":null;return!!(H&&e&&e.command===C&&t?.storage&&t.available&&t.recovery_status?.[H+"_available"]&&e.operationId===t.operation_id&&e.generation===t.generation&&e.identity===t.recovery_status?.[H+"_identity"])}openStorageLifecycleConfirmation(C){let e=this.config?.apply_operation,t=C==="native_stop_storage_core"?"stop":C==="native_start_storage_core"?"start":null;this.pending||!t||!e?.available||!e.recovery_status?.[t+"_available"]||!e.recovery_status?.[t+"_identity"]||(this.storageLifecycleConfirmation=Object.freeze({command:C,operationId:e.operation_id,generation:e.generation,identity:e.recovery_status[t+"_identity"]}),this.recoveryConfirm=C)}async resolveApply(C,e=!1){if(!["native_inspect_apply","native_rollback_apply","native_leave_apply","native_verify_apply","native_reboot_host","native_stop_storage_core","native_start_storage_core"].includes(C))return;let t=this.config?.apply_operation;if(this.pending||!t?.available||!["connected","http"].includes(this.connection)||t.storage&&["native_verify_apply","native_reboot_host"].includes(C)||t.storage&&C==="native_leave_apply"&&(!e||!this.storageConfirmationCurrent())||["native_stop_storage_core","native_start_storage_core"].includes(C)&&(!e||!this.storageLifecycleConfirmationCurrent(C))||C==="native_reboot_host"&&(this.rebootAttempted===t.operation_id||!e||!t.recovery_status?.reboot_available||this.recoveryRemaining(t)>0)||C==="native_verify_apply"&&(!e||!t.recovery_status?.verify_available)||C==="native_rollback_apply"&&(t.recovery_status?.rollback_blocked||this.rollbackUnconfirmed(t)))return;C==="native_reboot_host"&&(this.rebootAttempted=t.operation_id);let H=this.storageConfirmation,r=this.storageLifecycleConfirmation;this.storageConfirmation=null,this.storageLifecycleConfirmation=null;let i={command:C,ownerId:t.operation_id};this.recoveryAction=i,C==="native_rollback_apply"&&(this.applyMessage=""),this.recoveryConfirm=null,this.pending=!0,this.invalidateResult(),this.error="";try{let L=await this.runCommand(C,{operation_id:t.operation_id,...["native_stop_storage_core","native_start_storage_core"].includes(C)?{lifecycle_identity:r.identity}:{},...t.storage&&C==="native_leave_apply"?{confirmation_id:H.confirmationId}:{},...["native_reboot_host","native_stop_storage_core","native_start_storage_core"].includes(C)||t.storage&&C==="native_leave_apply"?{confirmed:!0}:{}});if(!this.recoveryActionCurrent(i)||L?.observerDetached)return;C!=="native_rollback_apply"&&(this.applyMessage=[L?.native_result?.message||L?.message||"Recovery command recorded",L?.native_result?.reason].filter(Boolean).join(" ")),this.showRollbackReceipt()}catch(L){if(!this.recoveryActionCurrent(i))return;C==="native_rollback_apply"&&this.rollbackReceipt?.settled&&this.rollbackReceipt.ownerId===i.ownerId||(this.error=L.message,this.recoveryError={action:i,message:L.message})}finally{this.recoveryActionCurrent(i)&&(this.pending=!1)}}storageAttemptText(C){return{never_sent:"not sent",unknown:"unconfirmed",returned_success:"request completed",returned_error:"request returned an error"}[C?.outcome]||"no recorded request"}storageRecoveryMessage(C){return C?.write_phase==="storage_rolled_back"&&C?.storage_rollback_receipt?"Storage Roll Back completed. Awaiting separate Start Core confirmation.":C?.write_phase==="storage_awaiting_confirmation"&&C?.storage_user_check&&C?.recovery_status?.confirmation_available?"Core is ready. Check your changes, then Confirm Changes to discard the Snapshot.":Object.values(C?.storage_lifecycle||{}).some(e=>e?.outcome==="unknown")?"A Core lifecycle request has an unconfirmed outcome. Recovery requests remain fenced until it is safely resolved.":C?.write_phase==="storage_awaiting_confirmation"&&C?.storage_user_check?"Changes are waiting for confirmation. Technical readiness must be restored before confirming.":C?.recovery_status?.stop_available?"Core did not reach verified readiness. Confirm Stop Core before Roll Back.":C?.recovery_status?.start_available?"Storage is restored. Confirm Start Core separately.":"Inspect storage recovery status before continuing. Nothing repeats automatically."}applyTemplate(C,e=!0){let t=this.applyReview,H=e?this.config?.apply_operation:null,r=t?.write_policy==="restore";return M`${e&&this.rollbackReceipt?M`<p role="status" aria-live="polite" data-testid="native-rollback-status" data-status=${this.rollbackReceipt.kind}>${this.rollbackReceipt.message}</p>`:l}${this.result&&this.result.intent!=="save"?M`<div class="review-actions">${t?l:this.selectedCountTemplate()}<vaadin-button theme="secondary" data-testid="native-review-apply" ?disabled=${C||this.dirty||!this.selectedFiles.size} @click=${()=>this.reviewApply()}>Apply</vaadin-button></div>`:l}
      ${t?M`<h3>${r?"Review exact historical Restore":"Review Apply to Home Assistant"}</h3>${r?M`<p>Historical target <code>${t.target_commit}</code></p>`:l}<p>${t.message}</p>${t.candidate_paths?.length?M`<p>Result syntax checked. Configuration and Core readiness are checked during Apply. Afterward, check your changes and confirm they work.</p>`:l}${(t.candidate_noops||[]).map(i=>M`<p>No content changes: ${i}</p>`)}${t.service_policy?M`<p data-testid="native-apply-lifecycle">${t.storage?r?"Stop Core, restore exact historical bytes and attributes, check configuration, then Start Core and verify readiness":"Stop Core, apply the exact reviewed .storage patch, check configuration, then start Core and verify readiness":"After validation: "+(t.service_policy.restart?"restart Core once and verify readiness":"use the reviewed reload policy")}. Recovery remains available if the outcome is uncertain.</p>`:l}<p>Source <code>${t.source}</code></p>${t.candidate_paths?.length?l:M`<pre>${t.patch||"Metadata only"}</pre>`}
        <pre>${this.applyAttributesText(t.attributes)}</pre><h4>Selected directory and required creation attributes</h4><pre>${this.applyAttributesText(r?t.parent_changes:t.parent_changes.filter(i=>i.creation||i.selected_metadata))}</pre>
        ${t.parent_required||r?M`<vaadin-checkbox .label=${r?"Approve required historical parent attributes":"Approve required new parent attributes"} .checked=${this.applyParentsAck} ?disabled=${C} @change=${i=>this.setApplyAcknowledgement("applyParentsAck",i.target.checked,i.target)}></vaadin-checkbox>`:l}
        ${t.attributes.length||r?M`<vaadin-checkbox .label=${r?"Approve all exact historical file UID, GID and full modes":"Approve displayed file attribute deltas and required creation attributes"} .checked=${this.applyAck} ?disabled=${C} @change=${i=>this.setApplyAcknowledgement("applyAck",i.target.checked,i.target)}></vaadin-checkbox>`:l}
        <p>Backup admission: ${t.backup_status}</p>
        ${t.backup_warning?M`<vaadin-button theme="secondary" ?disabled=${C||t.backup_unavailable||this.applyBackupAck} @click=${()=>this.setApplyAcknowledgement("applyBackupAck",!0)}>Acknowledge</vaadin-button><span>${this.applyBackupAck?"Acknowledged for this Apply.":"A fresh backup is missing or stale for this Apply."}</span>`:l}
        <div class="review-actions">${this.result&&!r?this.selectedCountTemplate():l}<vaadin-button theme="secondary" data-testid="native-confirm-apply" ?disabled=${C||t.file_metadata_required&&!this.applyAck||t.parent_required&&!this.applyParentsAck||t.backup_unavailable||t.backup_warning&&!this.applyBackupAck} @click=${()=>{!C&&this.applyReview&&(this.applyConfirmOpen=!0)}}>${r?"Confirm exact Restore":"Confirm Apply"}</vaadin-button></div>
        <vaadin-confirm-dialog confirm-theme="primary" cancel-theme="secondary" reject-theme="secondary" .opened=${this.applyConfirmOpen} .header=${r?"Replace selected files exactly?":"Apply reviewed patch?"} .confirmText=${r?"Restore exact historical state":"Apply to Home Assistant"} cancel-button-visible @cancel=${()=>{this.applyConfirmOpen=!1,r&&this.chooseHistory(this.historyDiff?.commit)}} @confirm=${()=>this.confirmApply()}><p>${r?"Replace selected bytes, existence and required historical attributes. Newer selected edits are overwritten.":"Apply only this immutable patch and explicitly approved attributes."} ${t.storage?"Core is stopped before the Snapshot is captured. Any selected change while stopping requires a new Review.":"A recovery point is captured first."} ${!t.storage&&t.service_policy?.restart?"Successful validation is followed by one Core restart; this replaces YAML and theme reloads.":""}</p></vaadin-confirm-dialog>`:l}
      ${H?M`<p role="status" data-testid="native-recovery-summary">${H.storage?this.storageRecoveryMessage(H):`Native ${H.write_policy==="restore"?"exact Restore":"Apply"} ${H.phase}. Recovery is explicit; nothing repeats on reload.`}</p>
        ${H.storage?M`<p>Whole .storage recovery. Roll Back rewinds ALL storage changes since the stopped Snapshot, including credentials and integration settings. Roll Back leaves Core stopped. Private copies can enter whole-config backups. Lifecycle requests never repeat automatically. Roll Back requires positively stopped Core and no pending Start; no automatic compensation. Stop: ${this.storageAttemptText(H.storage_lifecycle?.stop)}. Start: ${this.storageAttemptText(H.storage_lifecycle?.start)}. ${H.recovery_status?.reason||""}</p>`:l}
        ${H.storage&&H.write_phase==="storage_awaiting_confirmation"&&H.storage_user_check?M`<section class="storage-user-check" role="status" data-testid="storage-user-check"><h3>Check changes</h3><p>Check that your Home Assistant configuration and components work as intended. The private whole-storage Snapshot is retained until you confirm.</p><vaadin-button theme="warning" class="storage-confirm" data-testid="native-confirm-storage-changes" ?disabled=${this.pending||!H.available||!H.recovery_status?.confirmation_available||!["connected","http"].includes(this.connection)} @click=${()=>this.openStorageConfirmation()}>Confirm Changes</vaadin-button></section>`:l}
        ${H.storage?M`<p>Recovery attempts: ${Object.entries(H.storage_lifecycle||{}).filter(([i,L])=>i.startsWith("recovery_")&&L?.outcome).map(([i,L])=>`${i.replaceAll("_"," ")}: ${this.storageAttemptText(L)}`).join("; ")||"no recorded request"}.</p>
          <vaadin-button theme="secondary" data-testid="native-stop-storage-core" ?disabled=${this.pending||!H.available||!H.recovery_status?.stop_available||!["connected","http"].includes(this.connection)} @click=${()=>this.openStorageLifecycleConfirmation("native_stop_storage_core")}>Stop Core</vaadin-button>
          <vaadin-button theme="secondary" data-testid="native-start-storage-core" ?disabled=${this.pending||!H.available||!H.recovery_status?.start_available||!["connected","http"].includes(this.connection)} @click=${()=>this.openStorageLifecycleConfirmation("native_start_storage_core")}>Start Core</vaadin-button>
          <vaadin-confirm-dialog confirm-theme="primary" cancel-theme="secondary" reject-theme="secondary" .opened=${["native_stop_storage_core","native_start_storage_core","native_storage_rollback","native_leave_apply"].includes(this.recoveryConfirm)} .header=${this.recoveryConfirm==="native_leave_apply"?"Confirm checked changes and discard Snapshot?":this.recoveryConfirm==="native_stop_storage_core"?"Stop Core for storage recovery?":this.recoveryConfirm==="native_start_storage_core"?"Start Core after Roll Back?":"Roll Back all Home Assistant storage?"} confirm-text="Confirm" cancel-button-visible @cancel=${()=>{this.recoveryConfirm=null,this.storageConfirmation=null,this.storageLifecycleConfirmation=null}} @confirm=${()=>this.resolveApply(this.recoveryConfirm==="native_storage_rollback"?"native_rollback_apply":this.recoveryConfirm,!0)}><p>Operation ${H.operation_id}. ${this.recoveryConfirm==="native_leave_apply"?"I checked that the Home Assistant configuration and components work as intended. Finish this operation and discard its private whole-storage Snapshot.":this.recoveryConfirm==="native_stop_storage_core"?"Send one non-forced Stop Core request. Roll Back remains a separate action.":this.recoveryConfirm==="native_start_storage_core"?"Check the exact restored receipt and configuration, then send one Start Core request. Core may migrate storage. Readiness is checked afterward.":"Rewind the entire .storage tree to the private stopped Snapshot, including credentials, settings and unselected changes. Core remains stopped. Private copies can enter whole-config backups."} An unknown response never enables an automatic retry.</p></vaadin-confirm-dialog>`:l}
        <vaadin-button theme="secondary" data-testid="native-inspect-apply" ?disabled=${this.pending||!H.available||!["connected","http"].includes(this.connection)} @click=${()=>this.resolveApply("native_inspect_apply")}>${H.write_policy==="restore"?"Inspect Restore":"Inspect Apply"}</vaadin-button>
        <vaadin-button theme="secondary" data-testid="native-rollback-apply" ?disabled=${this.pending||this.rollbackUnconfirmed(H)||!H.available||H.recovery_status?.rollback_blocked||!["connected","http"].includes(this.connection)} @click=${()=>{H.storage?this.recoveryConfirm="native_storage_rollback":this.resolveApply("native_rollback_apply")}}>Roll Back</vaadin-button>
        ${!H.storage&&H.lifecycle&&!["returned_success","returned_error","never_sent"].includes(H.lifecycle.outcome)?M`<p data-testid="native-calm-wait">Please allow Home Assistant time to recover. Last observed Core readiness: ${H.recovery_status?.core||"unknown"}. Elapsed: ${Math.max(0,300-this.recoveryRemaining(H))} seconds of the original 300-second wait. Original deadline: ${this.recoveryDeadline(H)}. No restart or reboot repeats automatically.</p><p>Restart response: ${H.lifecycle.outcome}. The original request is never repeated. ${H.recovery_status?.rollback_blocked?"Roll Back is blocked until a verified new host boot because the old restart could still execute.":""}</p>
          ${H.recovery_status?.reboot?M`<p>Host reboot attempt: ${H.recovery_status.reboot.outcome}. This attempt is consumed and will not repeat. ${!H.recovery_status.new_boot&&!["returned_error","never_sent"].includes(H.recovery_status.reboot.outcome)?"Core readiness cannot settle a possible host reboot; Verify waits for a positively new host boot.":""}</p>`:l}
          <vaadin-button theme="secondary" data-testid="native-verify-apply" ?disabled=${this.pending||!H.available||!H.recovery_status?.verify_available||!["connected","http"].includes(this.connection)} @click=${()=>{!this.pending&&H.available&&H.recovery_status?.verify_available&&(this.recoveryConfirm="native_verify_apply")}}>Verify Apply</vaadin-button>
          <vaadin-button theme="secondary" data-testid="native-reboot-host" ?disabled=${this.pending||this.rebootAttempted===H.operation_id||!H.available||!H.recovery_status?.reboot_available||this.recoveryRemaining(H)>0||!["connected","http"].includes(this.connection)} @click=${()=>{!this.pending&&H.available&&H.recovery_status?.reboot_available&&!this.recoveryRemaining(H)&&(this.recoveryConfirm="native_reboot_host")}}>${this.recoveryRemaining(H)>0?`Reboot HA (${this.recoveryRemaining(H)})`:"Reboot HA"}</vaadin-button>
          <vaadin-confirm-dialog confirm-theme="primary" cancel-theme="secondary" reject-theme="secondary" .opened=${!!this.recoveryConfirm} .header=${this.recoveryConfirm==="native_reboot_host"?"Reboot Home Assistant host?":"Verify current Apply configuration?"} confirm-text="Confirm" cancel-button-visible @cancel=${()=>{this.recoveryConfirm=null,this.storageConfirmation=null,this.storageLifecycleConfirmation=null}} @confirm=${()=>this.resolveApply(this.recoveryConfirm,!0)}><p>${this.recoveryConfirm==="native_reboot_host"?"Send one non-forced host reboot request. This interrupts Home Assistant and the other Apps on this host. The original recovery point remains. A lost response never enables a retry.":"Verify current selected files, attributes, Home Assistant configuration and readiness. This does not prove the original restart outcome or count. A late same-boot restart cannot be ruled out."}</p></vaadin-confirm-dialog>`:l}
        ${!H.storage&&!H.app_service&&(!H.lifecycle||["returned_success","returned_error","never_sent"].includes(H.lifecycle.outcome))?M`<vaadin-button theme="secondary" data-testid="native-leave-apply" ?disabled=${this.pending||!H.available||!["connected","http"].includes(this.connection)} @click=${()=>this.resolveApply("native_leave_apply")}>Leave as Is</vaadin-button>`:l}`:l}
      ${this.applyMessage&&this.applyMessage!==this.rollbackReceipt?.message?M`<p role="status">${this.applyMessage}</p>`:l}`}selectedCountTemplate(){let C=this.result?.patches||[];return M`<span role="status" data-testid="native-selected-count">Selected entries: ${[...this.selectedFiles].filter(e=>C.some(t=>t.path===e&&t.eligible!==!1)).length} / ${C.filter(e=>e.eligible!==!1).length}</span>`}shortSource(C){return String(C||"").slice(0,12)}saveScopeTemplate(C,e=!1){if(!C?.scope_changed)return l;let t=C.exclusions||[];return t.length?M`<p>Stop tracking ${t.length} ${t.length===1?"file":"files"} in Git</p><vaadin-details><vaadin-details-summary slot="summary">Show files</vaadin-details-summary>${t.map(H=>M`<code class="folder-path">${H}</code>`)}</vaadin-details>`:e?M`<p>Save the list of tracked folders to Git.</p>`:l}saveTemplate(C){let e=this.saveReview,t=this.saveConfirmation,H=(e?.selected_directories||[]).filter(L=>this.rowMetadataText(L)),r=(e?.parent_changes||[]).filter(L=>this.rowMetadataText(L)),i=t?.review.exclusions||[];return M`${this.config?.save_operation?M`<p role="status">${this.config.save_operation.phase==="recovery_required"?"Native Save publication is fenced. Inspect checks evidence and never retries publication.":"Save is running. Other actions remain disabled."}</p><vaadin-button theme="secondary" data-testid="native-inspect-save" ?disabled=${this.pending||!this.config.save_operation.inspect_available||!["connected","http"].includes(this.connection)} @click=${()=>this.inspectSave()}>Inspect Save publication</vaadin-button>`:l}
      ${this.saveMessage?M`<p role="status" data-testid="native-save-message">${this.saveMessage}</p>`:l}
      ${this.result&&this.result.intent!=="apply"?M`<div class="save-footer">${e?l:this.selectedCountTemplate()}<label for="git-commit-title" @click=${()=>this.renderRoot?.querySelector("#git-commit-title")?.focus()}>Git Commit Title</label><vaadin-text-field id="git-commit-title" .accessibleName=${"Git Commit Title"} .value=${this.saveSubject} ?disabled=${C} @value-changed=${L=>this.setSaveSubject(L.detail.value)}></vaadin-text-field><div class="selection-action">
        <vaadin-button theme="secondary" data-testid="native-review-save" ?disabled=${C||this.dirty||this.scopeDirty} @click=${()=>this.reviewSave()}>Commit</vaadin-button></div></div>`:l}
      ${e?M`<section data-testid="native-save-review"><h3>Commit confirmation</h3>${(e.files||[]).some(L=>L.candidate)?M`<p>Result syntax checked; Home Assistant semantics are not validated by Commit.</p>`:l}${(e.files||[]).filter(L=>L.candidate?.noop).map(L=>M`<p>No content changes: ${L.path}</p>`)}<p>Source <code title=${e.source}>${this.shortSource(e.source)}</code>, branch <code>${e.branch}</code></p><p>Git Commit Title: ${e.subject}</p>
        ${(e.files||[]).filter(L=>L.patch||this.rowMetadataText(L.metadata)).map(L=>M`<vaadin-details opened><vaadin-details-summary slot="summary">${L.path}</vaadin-details-summary>${this.rowMetadataText(L.metadata)?M`<p>${this.rowMetadataText(L.metadata)}</p>`:l}${L.patch&&!L.candidate?M`<pre>${L.patch}</pre>`:l}</vaadin-details>`)}
        ${H.length?M`<h4>Selected folder properties</h4>${H.map(L=>M`<p><code>${L.path}</code>: ${this.rowMetadataText(L)}</p>`)}`:l}
        ${r.length?M`<h4>Parent folder properties</h4>${r.map(L=>M`<p><code>${L.path}</code>: ${this.rowMetadataText(L)}</p>`)}`:l}
        ${e.parent_required?M`<vaadin-checkbox label="Include folder properties needed to restore these files" .checked=${this.parentsAck} ?disabled=${C} @change=${L=>this.setSaveAcknowledgement("parents",L.target.checked,L.target)}></vaadin-checkbox>`:l}
        ${this.saveScopeTemplate(e)}
        ${(e.ambiguous_preserved||[]).length?M`<p>Unproven old ownership: these repository entries are preserved.</p>${e.ambiguous_preserved.map(L=>M`<p><code>${L}</code></p>`)}`:l}
        <div class="review-actions">${this.selectedCountTemplate()}<vaadin-button theme="secondary" data-testid="native-confirm-save" ?disabled=${C||this.dirty||this.scopeDirty||e.parent_required&&!this.parentsAck} @click=${()=>this.openSaveConfirmation()}>Confirm Save to Git</vaadin-button></div>
      </section>`:l}
      <vaadin-confirm-dialog confirm-theme="primary" cancel-theme="secondary" reject-theme="secondary" .opened=${!!t&&this.saveConfirmOpen&&!C} header="Publish reviewed Save?" .confirmText=${i.length?"Stop tracking and save to Git":"Save to Git"} cancel-button-visible @confirm=${L=>this.confirmSave(t,L)} @cancel=${()=>this.cancelSaveConfirmation(t)} @opened-changed=${L=>{!L.detail.value&&this.saveConfirmation===t&&this.cancelSaveConfirmation()}}><p>Save the reviewed changes to <code>${t?.review.branch||""}</code>?</p><p>${t?.review.subject||""}</p>${t?this.saveScopeTemplate(t.review,!0):l}<p>Live Home Assistant files remain unchanged.</p></vaadin-confirm-dialog>`}treeName=(C,e,{item:t})=>{if(t.kind==="continuation"){y1(M`<vaadin-button theme="secondary small" data-tree-focus="more" data-tree-focus-path=${t.branch}
        ?disabled=${t.loading||this.blocked||this.pending||this.treeRefreshing}
        @click=${()=>t.error&&t.refreshFailed?t.branch===""?this.refreshTree():this.restoreTreeBranch(t.branch):this.loadBranch(t.branch,!0)}>${t.name}</vaadin-button>`,C);return}let H=this.treeExpanded.has(t.path);y1(M`<div class="tree-name" data-tree-path=${t.path} style=${`--path-depth:${t.level||0}`}>
      ${t.hasChildren?M`<vaadin-button class="tree-disclosure" theme="icon tertiary"
        data-tree-focus-path=${t.path} data-tree-focus="disclosure"
        aria-label=${`${H?"Collapse":"Expand"} folder ${t.path}`} aria-expanded=${String(H)}
        @click=${()=>this.toggleTree(t.path,!this.treeExpanded.has(t.path))}>
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d=${H?Q5:J5}></path></svg>
      </vaadin-button>`:M`<span class="file-disclosure-space" aria-hidden="true"></span>`}
      <vaadin-button class="path-copy" theme="icon tertiary" data-tree-focus="copy" data-tree-focus-path=${t.path}
        aria-label=${`Copy full path ${t.path}`} title=${`Copy full path ${t.path}`} @click=${()=>this.copyPath(t.path)}>${this.treeIcon(t)}</vaadin-button>
      <span class="tree-basename" title=${t.path}>${t.name}</span>
    </div>`,C)};encryptionIcon(C){let e=C.encrypted&&C.decrypted;return M`<svg class="tree-icon" viewBox="0 0 24 24" role="img"
      aria-label=${e?"Encrypted \u2014 decrypted":"Encrypted \u2014 locked"}
      data-encryption-icon=${e?"mdi:file-lock-open-outline":"mdi:file-lock-outline"}>
      <title>${e?"Encrypted \u2014 decrypted":"Encrypted \u2014 locked"}</title>
      <path d=${e?I0:D0}></path></svg>`}clearEncryptionInput(){clearTimeout(this.encryptionValidationTimer),this.encryptionInputEpoch++;for(let C of this.encryptionRequests||[])C.purpose==="validation"&&C.controller.abort();this.encryptionImport="",this.encryptionPaste="",this.encryptionFileName="",this.encryptionValidation=null,this.encryptionForm=!1;for(let C of this.renderRoot?.querySelectorAll?.("[data-key-input]")||[])C.value=""}resetEncryptionContext(C=!1){this.encryptionEpoch++;for(let e of this.encryptionRequests||[])e.controller.abort();C||this.clearEncryptionInput(),this.encryptionStatus=null,this.encryptionLoad="idle",this.encryptionError="",this.encryptionNotice="",this.encryptionHelpOpen=!1,this.encryptionHelpEpoch++,this.encryptionHelpText="",this.encryptionHelpState="idle"}beginEncryptionWork(){if(this.encryptionOwner)return null;let C={};return C.finished=new Promise(e=>{C.finish=e}),this.encryptionOwner=C,this.encryptionKeyBusy=!0,this.dispatchEvent(new CustomEvent("encryption-busy",{bubbles:!0,composed:!0,detail:!0})),C}endEncryptionWork(C){this.encryptionOwner===C&&(this.encryptionOwner=null,this.encryptionKeyBusy=!1,C.finish(),this.dispatchEvent(new CustomEvent("encryption-busy",{bubbles:!0,composed:!0,detail:!1})),this.encryptionForm&&this.encryptionValidation?.state==="waiting"&&(clearTimeout(this.encryptionValidationTimer),this.encryptionValidationTimer=setTimeout(()=>this.queueKeyValidation(),Math.max(0,(this.encryptionValidationDue||0)-performance.now()))))}editEncryptionInput(C,e="paste"){if(this.encryptionInputEpoch++,clearTimeout(this.encryptionValidationTimer),this.encryptionImport=C,this.encryptionPaste=e==="paste"?C:"",e==="paste"&&(this.encryptionFileName=""),new TextEncoder().encode(C).length>65536||new TextEncoder().encode(JSON.stringify({identity:C})).length>131072){this.encryptionValidation={state:"invalid",message:"Invalid key format"};return}this.encryptionValidation=C.trim()?{state:"waiting"}:null,this.encryptionValidationDue=performance.now()+400,C.trim()&&(this.encryptionValidationTimer=setTimeout(()=>this.queueKeyValidation(),400))}async readEncryptionFile(C){let e=C.target,t=e?.files?.[0],H=this.encryptionEpoch;e&&(e.value=""),this.editEncryptionInput("");let r=++this.encryptionInputEpoch;if(t){if(t.size>65536){this.encryptionValidation={state:"invalid",message:"Invalid key format"};return}try{let i;if(typeof t.arrayBuffer=="function"){let L=await t.arrayBuffer();try{i=new TextDecoder("utf-8",{fatal:!0,ignoreBOM:!0}).decode(L)}catch{H===this.encryptionEpoch&&r===this.encryptionInputEpoch&&this.encryptionForm&&(this.encryptionValidation={state:"invalid",message:"Invalid key format"});return}}else i=await t.text();H===this.encryptionEpoch&&r===this.encryptionInputEpoch&&this.encryptionForm&&(this.encryptionFileName=t.name||"Selected key file",this.editEncryptionInput(i,"file"))}catch{H===this.encryptionEpoch&&r===this.encryptionInputEpoch&&(this.encryptionValidation={state:"error",message:"Key file unavailable. Choose the file again."})}finally{e&&(e.value="")}}}async encryptionRequest(C,e={},t="json",H="read"){let r=this.encryptionEpoch,i=new AbortController,L={controller:i,purpose:H};this.encryptionRequests.add(L);let o,n=new Promise((s,a)=>i.signal.addEventListener("abort",()=>a(Error("Encryption request cancelled. Refresh status before retrying an action.")),{once:!0}));try{return await Promise.race([n,(async()=>{let s=await fetch(new URL(C,z()),{...e,signal:i.signal,cache:"no-store"});if([401,403].includes(s.status))throw r===this.encryptionEpoch&&globalThis.dispatchEvent?.(new CustomEvent("ha-ops-encryption-lock")),Error("Encryption authorization unavailable. Reopen Home Assistant or retry loading keys.");let a=await s[t]();return{response:s,value:a}})(),new Promise((s,a)=>{o=setTimeout(()=>{i.abort(),a(Error("Encryption request timed out. Refresh status before retrying an action."))},4e4)})])}finally{clearTimeout(o),this.encryptionRequests.delete(L)}}async queueKeyValidation(){if(!this.encryptionForm||!this.encryptionImport.trim()||this.encryptionOwner||this.encryptionValidation?.state==="invalid")return;if(this.blocked||this.pending||this.treeRead||this.treeRefreshing){clearTimeout(this.encryptionValidationTimer),this.encryptionValidationTimer=setTimeout(()=>this.queueKeyValidation(),400);return}let C=this.encryptionEpoch,e=this.encryptionInputEpoch,t=this.encryptionImport,H=this.beginEncryptionWork();if(H){this.encryptionValidation={state:"loading"};try{let{response:r,value:i}=await this.encryptionRequest("encryption/validate",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({identity:t})},"json","validation");if(C!==this.encryptionEpoch||e!==this.encryptionInputEpoch||!this.encryptionForm)return;if([401,403].includes(r.status)){globalThis.dispatchEvent?.(new CustomEvent("ha-ops-encryption-lock"));return}if(!r.ok||!i.ok)throw Error("Key validation unavailable. Retry validation.");this.encryptionValidation=i.valid?{...i,state:"valid"}:{state:"invalid",message:"Invalid key format"}}catch{C===this.encryptionEpoch&&e===this.encryptionInputEpoch&&this.encryptionForm&&(this.encryptionValidation={state:"error",message:"Key validation unavailable. Retry validation."})}finally{this.endEncryptionWork(H)}}}async toggleEncryptionHelp(){this.encryptionHelpOpen=!this.encryptionHelpOpen;let C=++this.encryptionHelpEpoch;if(!this.encryptionHelpOpen){this.encryptionHelpText="",this.encryptionHelpState="idle";return}let e=this.encryptionEpoch;this.encryptionHelpState="loading";try{let{response:t,value:H}=await this.encryptionRequest("assets/encryption-help.txt",{},"text");if(!t.ok)throw Error();e===this.encryptionEpoch&&C===this.encryptionHelpEpoch&&this.encryptionHelpOpen&&(this.encryptionHelpText=H,this.encryptionHelpState="loaded")}catch{e===this.encryptionEpoch&&C===this.encryptionHelpEpoch&&this.encryptionHelpOpen&&(this.encryptionHelpState="error")}}async encryptionAction(C,e,t=!1,H=!1){let r=["create","import","active","intention"].includes(C);if(this.pending||this.blocked||this.encryptionOwner||this.treeRead||this.treeRefreshing||[...this.treeBranches.values()].some(c=>c.loading)||r&&!["loaded","empty"].includes(this.encryptionLoad))return;if((C==="create"||C==="intention"||C==="active"&&e?.key_id!==this.encryptionStatus?.active||C==="import"&&e?.active&&this.encryptionValidation?.key_id!==this.encryptionStatus?.active)&&!H){let c=this.encryptionEpoch,A=this.encryptionInputEpoch,f=JSON.stringify(this.encryptionStatus),x=Object.freeze({...e});return this.guardVoluntaryAction({kind:"encryption",action:C,path:x.path,key_id:x.key_id||this.encryptionValidation?.key_id},()=>this.encryptionAction(C,x,t,!0),()=>!this.pending&&!this.blocked&&c===this.encryptionEpoch&&f===JSON.stringify(this.encryptionStatus)&&["loaded","empty"].includes(this.encryptionLoad)&&!this.encryptionOwner&&!this.treeRead&&!this.treeRefreshing&&(C!=="import"||A===this.encryptionInputEpoch&&x.identity===this.encryptionImport))}let L=this.beginEncryptionWork();if(!L)return;let o=this.encryptionEpoch,n=this.encryptionInputEpoch,s=!1,a=!1,d=!1;this.encryptionError="",C==="status"&&(this.encryptionLoad="loading");let p=()=>o===this.encryptionEpoch;try{s=r;let{response:c,value:A}=await this.encryptionRequest(`encryption/${C}`,{method:e===void 0?"GET":"POST",headers:{Accept:"application/json","Content-Type":"application/json"},...e===void 0?{}:{body:JSON.stringify(e)}},t?"blob":"json");if(t&&c.ok){let x=A;if(!p())return;let Z=URL.createObjectURL(x);try{let k=document.createElement("a");k.href=Z,k.download=`ha-ops-recovery-${e.key_id}.txt`,k.click()}finally{URL.revokeObjectURL(Z)}return}if(!p())return;if(!c.ok||!A.ok)throw d=r&&c.status===409&&A?.ok===!1&&typeof A.message=="string",[401,403].includes(c.status)&&globalThis.dispatchEvent?.(new CustomEvent("ha-ops-encryption-lock")),Error(A.message||"Encryption action unavailable");a=r,C==="status"&&(this.encryptionStatus=A,this.encryptionLoad=Object.keys(A.keys||{}).length?"loaded":"empty"),(["create","import","intention","active"].includes(C)||C==="status"&&Object.keys(A.keys||{}).length)&&this.dispatchEvent(new CustomEvent("encryption-enabled",{bubbles:!0,composed:!0}));let f=C==="import"&&n!==this.encryptionInputEpoch;if(["create","import"].includes(C)&&(this.encryptionExport=A.key_id,f||this.clearEncryptionInput(),n=this.encryptionInputEpoch),(A.selection_changed||C==="intention")&&(globalThis.dispatchEvent?.(new CustomEvent("ha-ops-encryption-lock",{detail:{selectionChanged:!0,origin:this,preserveForm:f}})),o=this.encryptionEpoch,n=this.encryptionInputEpoch,this.encryptionNotice=C==="intention"?"Encryption intention changed. Review affected previews again.":"Changing the key protects future commits. It does not revoke access to older copies. Review affected previews again."),["create","import","active","intention"].includes(C)){let{response:x,value:Z}=await this.encryptionRequest("encryption/status");if(!p())return;if(!x.ok||!Z.ok)throw Error("Key status unavailable. Retry loading keys.");this.encryptionStatus=Z,this.encryptionLoad=Object.keys(Z.keys||{}).length?"loaded":"empty",(A.selection_changed||C==="intention")&&(this.endEncryptionWork(L),await this.refreshTree())}}catch(c){if(p()){if(d){this.encryptionError=c.message;return}if(s&&!a){let A=C==="import"&&n!==this.encryptionInputEpoch;globalThis.dispatchEvent?.(new CustomEvent("ha-ops-encryption-lock",{detail:{selectionChanged:!0,origin:this,preserveForm:A}})),o=this.encryptionEpoch,this.encryptionStatus=null,this.encryptionLoad="uncertain",this.encryptionNotice="Key action outcome is unknown. Reload key status before another key action."}else this.encryptionLoad="error",this.encryptionStatus=null;this.encryptionError=c.message}}finally{this.endEncryptionWork(L)}}usableEncryptionKey(){let C=this.encryptionStatus?.active,e=this.encryptionStatus?.keys;return!this.directMode&&["connected","http"].includes(this.connection)&&["loaded","loading"].includes(this.encryptionLoad)&&typeof C=="string"&&C.length>0&&e&&Object.hasOwn(e,C)&&typeof e[C]=="string"&&/^age1pq1[023456789acdefghjklmnpqrstuvwxyz]{100,8192}$/.test(e[C])}rollbackApprovalCheckbox(C,e){let t=!!C.target.checked,H=C.currentTarget||C.composedPath?.().find(r=>r.localName==="vaadin-checkbox")||C.target;return H.checked=!!e.checked,H.indeterminate=!!e.indeterminate,C.target!==H&&(C.target.checked=!!e.checked,C.target.indeterminate=!!e.indeterminate),t}encryptionCheckbox(C,e){return C.kind!=="file"?l:M`<vaadin-checkbox aria-label=${`Encrypt file ${C.name}`} data-encrypt-path=${C.path}
      .checked=${i2(!!C.intended_encrypt)} ?disabled=${e||this.blocked||this.pending||this.encryptionKeyBusy||this.treeRefreshing||!!this.treeRead||!C.eligible||!this.usableEncryptionKey()}
      @change=${t=>{let H=!!C.intended_encrypt,r=this.rollbackApprovalCheckbox(t,{checked:H,indeterminate:!1});e||!C.eligible||!this.usableEncryptionKey()||r===H||(r?this.encryptionAction("intention",{path:C.path,enabled:!0,confirmed:!1}):this.encryptionConfirm={path:C.path,source:this.config?.source,auth:this.encryptionEpoch,status:JSON.stringify(this.encryptionStatus)})}}></vaadin-checkbox>`}cancelUnencrypt(C){C===this.encryptionConfirm&&(this.encryptionConfirm=null)}confirmUnencrypt(C){if(!(!C||C!==this.encryptionConfirm)&&(this.encryptionConfirm=null,!(C.source!==this.config?.source||C.auth!==this.encryptionEpoch||C.status!==JSON.stringify(this.encryptionStatus)||!this.usableEncryptionKey())))return this.encryptionAction("intention",{path:C.path,enabled:!1,confirmed:!0})}unencryptTemplate(){let C=this.encryptionConfirm;return C?K5([C],e=>e,e=>M`<vaadin-confirm-dialog header="Store This File Without Encryption?" .opened=${!0}
      confirm-theme="warning" cancel-theme="secondary" reject-theme="secondary" confirm-text="Store Unencrypted" cancel-button-visible
      @cancel=${()=>this.cancelUnencrypt(e)} @closed=${()=>this.cancelUnencrypt(e)} @confirm=${()=>this.confirmUnencrypt(e)}>
      The next commit will store this file without encryption. Anyone with access to the repository will be able to read it, and its content will remain in Git history.
    </vaadin-confirm-dialog>`):l}encryptionTemplate(C){let e=C||this.encryptionKeyBusy||this.treeRefreshing||!!this.treeRead,t=e||!["loaded","empty"].includes(this.encryptionLoad),H=this.encryptionValidation;return M`<section class="encryption-section" aria-labelledby="encryption-heading">
      <div class="encryption-heading"><h3 id="encryption-heading">Encryption Keys</h3>
        <vaadin-button theme="icon tertiary" aria-label="Help For Encryption Keys" aria-controls="encryption-help" aria-expanded=${String(this.encryptionHelpOpen)} @click=${()=>this.toggleEncryptionHelp()}><svg class="encryption-help-icon" viewBox="0 0 24 24" aria-hidden="true"><path d=${typeof X5>"u"?"":X5}></path></svg></vaadin-button></div>
      <div class="encryption-content">
        <p>Stored keys remain available after closing this view, reload, and App restart.</p>
        <p>Changing the key protects future commits. It does not revoke access to older copies.</p>
        <p>Save a recovery key outside Home Assistant. Downloading it does not verify that you hold an external copy.</p>
        ${this.encryptionLoad==="loading"?M`<p role="status">Loading Encryption Keys…</p>`:this.encryptionLoad==="empty"?M`<p role="status">No Stored Keys</p>`:l}
        ${this.encryptionError?M`<p role="alert" class="error">${this.encryptionError}</p><vaadin-button theme="secondary" ?disabled=${e} @click=${()=>this.encryptionAction("status")}>Retry Loading Keys</vaadin-button>`:l}
        ${this.encryptionNotice?M`<p role="status">${this.encryptionNotice}</p>`:l}
        <div class="actions"><vaadin-button theme="secondary" ?disabled=${t} @click=${()=>this.encryptionAction("create",{})}>Create Key</vaadin-button>
        <vaadin-button theme="secondary" ?disabled=${e} @click=${()=>{this.encryptionForm=!0}}>Use Custom Key</vaadin-button></div>
        <p>Create Key stores a new key and uses it for new commits. Use Custom Key validates your pasted key or key file before import.</p>
        ${this.encryptionForm?M`<div role="group" aria-label="Custom Key">
          <vaadin-text-area data-key-input label="Private Key" .value=${this.encryptionPaste} @value-changed=${r=>{r.detail.value!==this.encryptionPaste&&this.editEncryptionInput(r.detail.value||"")}}></vaadin-text-area>
          ${this.encryptionFileName?M`<p>Selected Key File: ${this.encryptionFileName}. Private text is hidden.</p>`:l}
          <input data-key-input type="file" hidden @change=${r=>this.readEncryptionFile(r)}>
          <div class="actions"><vaadin-button theme="secondary" @click=${()=>this.renderRoot.querySelector("input[type=file]").click()}>Choose Key File</vaadin-button><vaadin-button theme="secondary" @click=${()=>this.clearEncryptionInput()}>Close Custom Key</vaadin-button></div>
          ${H?M`<p role=${["invalid","error"].includes(H.state)?"alert":"status"}>${H.state==="waiting"?"Waiting To Validate\u2026":H.state==="loading"?"Validating Key\u2026":H.state==="valid"?H.can_select?"Valid Key":"Valid Key. This key cannot be selected for new commits.":H.message}</p>`:l}
          ${H?.state==="error"?M`<vaadin-button theme="secondary" ?disabled=${e} @click=${()=>this.queueKeyValidation()}>Retry Validation</vaadin-button>`:l}
          <vaadin-button theme="secondary" ?disabled=${t||H?.state!=="valid"} @click=${()=>{this.encryptionValidation?.state==="valid"&&this.encryptionAction("import",{identity:this.encryptionImport,active:!!this.encryptionValidation.can_select})}}>${H?.can_select?"Import And Use For New Commits":"Import Key"}</vaadin-button>
        </div>`:l}
        ${Object.entries(this.encryptionStatus?.keys||{}).map(([r,i])=>M`<div><code class="encryption-key-id">${r}</code><div class="actions">${this.encryptionStatus.active===r?M`<span>Used for New Commits</span>`:i.startsWith("age1pq1")?M`<vaadin-button theme="secondary" ?disabled=${t} @click=${()=>this.encryptionAction("active",{key_id:r})}>Use For New Commits</vaadin-button>`:l}<vaadin-button theme="secondary" ?disabled=${e} @click=${()=>this.encryptionAction("export",{key_id:r},!0)}>Download Recovery Key</vaadin-button></div></div>`)}
        ${this.encryptionHelpOpen?M`<div id="encryption-help" aria-live="polite">${this.encryptionHelpState==="loading"?M`<p role="status">Loading Help…</p>`:this.encryptionHelpState==="error"?M`<p role="alert">Help unavailable.</p><vaadin-button theme="secondary" @click=${()=>{this.encryptionHelpOpen=!1,this.toggleEncryptionHelp()}}>Retry Help</vaadin-button>`:M`<div class="encryption-help">${this.encryptionHelpText}</div>`}</div>`:l}
      </div></section>
    <p>Encrypting new versions does not remove plaintext from earlier commits.</p>
    ${this.unencryptTemplate()}`}treeIcon(C){let e=C.kind==="directory";return!e&&C.encrypted?this.encryptionIcon(C):M`<svg class="tree-icon" viewBox="0 0 24 24" role="img"
      aria-label=${e?"Folder":"File"} data-tree-icon=${e?"mdi:folder":"mdi:file-outline"}>
      <path d=${e?e3:Y5}></path></svg>`}treeCheckbox(C,e){if(C.kind==="continuation")return l;let t=C.kind==="directory",H=C.eligible?this.folderState(C.path):{checked:!1,indeterminate:!1};return M`<vaadin-checkbox aria-label=${`Track ${t?"folder":"file"} ${C.name}`} data-track-path=${C.path}
      data-tree-focus-path=${C.path} data-tree-focus="checkbox"
      .checked=${i2(H.checked)} .indeterminate=${i2(t&&H.indeterminate)} ?disabled=${e||!t||!C.selectable}
      @change=${r=>{let i=this.folderState(C.path),L=this.rollbackApprovalCheckbox(r,i);this.blocked||this.pending||!t||!C.selectable||this.toggleFolder(C.path,i.indeterminate||L)}}></vaadin-checkbox>`}folderSelectionLists(){return M`<div class="folder-selection-lists">
      ${[["Include",this.draft.include],["Exclude",this.draft.exclude]].map(([C,e])=>M`<section>
        <h3>${C}</h3>${e.length?e.map(t=>M`<code class="folder-path">${t}</code>`):M`<p>(none)</p>`}
      </section>`)}
    </div>`}structureTemplate(C){let e=this.treeErrors.get("");return M`<h2>Tracked Structure</h2>${this.copyStatusTemplate()}${this.encryptionTemplate(C)}
      <div class="actions">
        <vaadin-button theme="secondary" data-testid="native-prepare" aria-describedby="native-source-policy-help" ?disabled=${C} @click=${()=>this.act("native_prepare")}>Refresh Git Source</vaadin-button>
        <vaadin-button theme="secondary" data-testid="native-refresh-tree" ?disabled=${C||this.treeRefreshing} @click=${()=>this.refreshTree()}>Refresh Tree</vaadin-button>
      </div>
      <p id="native-source-policy-help" class="source-policy-help">Refresh Git Source fetches the latest source and its .gitignore policy without writing live Home Assistant files. Ignore rules exclude new untracked additions; files already tracked stay tracked. If source and live ignore rules differ, Preview reports the policy discrepancy. Run Preview again after refreshing.</p>
      <p>Observed sizes include all regular files, including ignored files; 1 KB = 1,024 B. Links are not counted.</p>
      <p>Source: <code>${this.config?.source||"Refresh Git Source required"}</code></p>
      ${e?M`<p role="alert" class="error">${e}</p>`:l}
      <vaadin-grid id="native-folders" data-testid="native-folders" aria-label="Tracked folder structure"
        item-id-path="path" all-rows-visible .items=${this.visibleTreeRows()}>
        <vaadin-grid-column header="Name" flex-grow="1" width="110px"
          .renderer=${this.treeName}></vaadin-grid-column>
        <vaadin-grid-column header="Details" flex-grow="1" width="110px"
          ${M2(t=>M`<span class="muted tree-reason" data-reason-path=${t.path}>${this.treeDetails(t)}</span>`,[this.treeInventory])}></vaadin-grid-column>
        <vaadin-grid-column header="Size" flex-grow="0" width="90px"
          ${M2(t=>t.kind==="continuation"?l:M`<span class="tree-reason" data-size-path=${t.path}
            title=${this.treeSizeReason(t)} aria-label=${`${this.treeSize(t)}${this.treeSizeReason(t)?" \xB7 "+this.treeSizeReason(t):""}`}>${this.treeSize(t)}</span>`,[])}></vaadin-grid-column>
        ${this.usableEncryptionKey()?M`<vaadin-grid-column header="Encrypt" flex-grow="0" width="85px"
          ${M2(t=>this.encryptionCheckbox(t,C),[C,this.encryptionStatus,this.encryptionLoad,this.encryptionKeyBusy])}></vaadin-grid-column>`:l}
        <vaadin-grid-column header="Track" flex-grow="0" width="75px"
          ${M2(t=>this.treeCheckbox(t,C),[C,this.draft])}></vaadin-grid-column>
      </vaadin-grid>
      ${this.folderSelectionLists()}
      <div class="actions"><vaadin-button theme="secondary" data-testid="native-confirm" ?disabled=${C||this.treeRefreshing||!this.dirty&&this.config?.confirmed}
        @click=${()=>{this.confirmOpen=!0}}>Confirm Selection</vaadin-button></div>
      <p role="status">${this.pending?"Working\u2026":this.dirty?"Confirm the updated selection.":this.config?.confirmed?"Folder configuration confirmed.":"Select and confirm the folders to track."}</p>
      ${this.error||this.config?.error?M`<p role="alert" class="error">${this.error||this.config.error}</p>`:l}
      <vaadin-confirm-dialog confirm-theme="primary" cancel-theme="secondary" reject-theme="secondary" class="folder-selection-dialog" .accessibleDescriptionRef=${"folder-selection-description"} .opened=${this.confirmOpen&&!C} header="Confirm folder configuration" confirm-text="Confirm Selection" cancel-button-visible @confirm=${()=>this.act("native_confirm_selection")} @cancel=${()=>{this.confirmOpen=!1}}>
        <div class="folder-selection-content" role="region" aria-label="Folder configuration paths" tabindex="0">${this.folderSelectionLists()}<p id="folder-selection-description">This stores folder configuration only.</p></div>
      </vaadin-confirm-dialog>`}render(){let C=this.blocked||this.pending||this.scopeDirty;if(this.mode==="structure")return M`${this.discardTemplate()}${this.structureTemplate(C)}`;if(this.mode==="history")return l;let e=this.result?.patches||[],t=e.filter(i=>this.contentCapable(i)),H=t.length>0||this.changeTreeRows().some(i=>i.children.size>0),r=t.length>0&&t.every(i=>this.unwrappedFiles.has(i.path));return M`${this.discardTemplate()}<div class="candidate-title"><h2>Changes</h2><span>${this.result?.intent==="apply"?"Git \u2192 HA":"HA \u2192 Git"}</span></div>
      ${this.pending&&!this.result?M`<p role="status">Working…</p>`:l}
      ${this.error?M`<p role="alert" class="error">${this.error}</p>`:l}
      ${this.result?M`<section data-testid="native-result">
        ${this.copyStatusTemplate()}
        ${e.length?M`${this.fileRows()}`:M`<p>No confirmed changes found.</p>`}
      </section>`:l}
      ${this.saveTemplate(C)}${this.applyTemplate(C)}`}};customElements.define("ha-ops-native-preview",s0);var N=!1,Z2=class extends v{static properties={encryptionBusy:{state:!0},connection:{type:String},revision:{type:Number},state:{type:Object},view:{type:Object},confirmOpen:{type:Boolean},confirmMessage:{type:String},clientVersion:{type:String},backendVersion:{type:String},versionMismatchOpen:{type:Boolean},acceptedCommandId:{type:String},uncertainCommandId:{type:String},clientError:{type:String},rollbackReceipt:{attribute:!1},scopeDirty:{state:!0}};static styles=h`
    :host { display: contents; }
    vaadin-confirm-dialog.version-mismatch {
      --vaadin-confirm-dialog-width: min(420px, calc(100vw - 32px));
      --vaadin-confirm-dialog-max-width: calc(100vw - 32px);
    }
    vaadin-confirm-dialog.version-mismatch::part(backdrop) {
      background: rgba(0, 0, 0, 0.33);
    }
  `;constructor(){super(),this.encryptionBusy=!1,this.addEventListener?.("encryption-busy",C=>{this.encryptionBusy=!!C.detail}),this.addEventListener?.("encryption-enabled",()=>{this.encryptionEnabled=!0}),this.connection="connecting",this.revision=0,this.state={},this.view={},this.confirmOpen=!1,this.confirmMessage="",this.clientVersion=u1(window.__HA_OPS_BOOT_VERSION__)?String(window.__HA_OPS_BOOT_VERSION__):null,this.backendVersion=this.clientVersion,this.acknowledgedBackendVersion=null,this.versionMismatchOpen=!1,this.socket=null,this.pending=new Map,this.nextRequestId=1,this.reconnectTimer=null,this.httpPollTimer=null,this.reconnectStableTimer=null,this.reconnectDelayMs=1200,this.replayPending=!0,this.queuedFrames=[],this.shouldReconnect=!1,this.acceptedCommandId=null,this.uncertainCommandId=null,this.commandIntent=null,this.rollbackRequest=null,this.rollbackReceipt=null,this.clientError="",this.cleanupCheck=null,this.cleanupOutcome=""}connectedCallback(){super.connectedCallback(),this.directMode=window.haOpsDirect===!0,this.shouldReconnect=!0,this.connect(),window.__HA_OPS_ENABLE_TEST_HOOKS__===!0&&(window.__haOpsTestCloseWs=()=>this.socket?.close())}disconnectedCallback(){this.reconnectTimer&&clearTimeout(this.reconnectTimer),this.httpPollTimer&&clearTimeout(this.httpPollTimer),this.reconnectStableTimer&&clearTimeout(this.reconnectStableTimer),this.cancelCleanupScroll(),this.cleanupCheck=null,this.cleanupOutcome="",this.shouldReconnect=!1,this.httpReadEpoch=(this.httpReadEpoch||0)+1,this.httpReadController?.abort(),this.rollbackRequest?.resolveJournal?.({observerDetached:!0}),this.forgetCommandIntent(),this.socket&&this.socket.close(),super.disconnectedCallback()}createRenderRoot(){return this}updated(){this.reconcileCleanupCheck(),this.resizeObserver||this.observeLayout()}cleanupIdentity(){let C=this.state;return JSON.stringify([C.last_deleted_devices_fingerprint,C.last_deleted_devices_generated_at,C.last_deleted_devices_command_id])}cancelCleanupScroll(){clearTimeout(this.cleanupScrollTimer),this.cleanupScrollTimer=null}cleanupBusy(){return this.state.last_status==="running"&&["deleted_devices_preview","deleted_devices_delete"].includes(this.state.last_action)||Object.values(this.state.command_records||{}).some(C=>["deleted_devices_preview","deleted_devices_delete"].includes(C.command)&&["accepted","running","failed_unknown"].includes(C.status))}cleanupCurrent(C){return this.cleanupCheck===C&&this.isConnected!==!1&&["connected","http"].includes(this.connection)&&!this.cleanupBusy()&&!this.state.deleted_devices_pending_confirmation&&C.identity===this.cleanupIdentity()&&this.state.last_deleted_devices_command_id===C.id&&this.state.command_records?.[C.id]?.status==="terminal"&&this.state.command_records[C.id].result?.ok===!0}reconcileCleanupCheck(){let C=this.cleanupCheck;if(!C)return;let e=this.state.command_records?.[C.id],t=C.identity===this.cleanupIdentity()&&(this.commandIntent?.command==="deleted_devices_delete"||this.state.last_action==="deleted_devices_delete"&&this.cleanupBusy()||Object.values(this.state.command_records||{}).some(i=>i.command==="deleted_devices_delete"&&["accepted","running","failed_unknown"].includes(i.status)));if(C.identity&&!this.cleanupCurrent(C)&&!t){this.cancelCleanupScroll(),this.cleanupCheck=null,this.cleanupOutcome="",this.requestUpdate();return}if(!e||e.command_id!==C.id||e.command!=="deleted_devices_preview")return;if(e.status==="failed_unknown"||e.status==="terminal"&&e.result?.ok!==!0){this.cancelCleanupScroll(),this.cleanupOutcome!=="Check failed. Run Check again."&&(this.cleanupOutcome="Check failed. Run Check again.",this.requestUpdate()),C.failed=!0;return}if(e.status!=="terminal"||C.failed)return;if(this.state.last_deleted_devices_command_id!==C.id||!this.state.last_deleted_devices_fingerprint||!this.state.last_deleted_devices_generated_at){this.cancelCleanupScroll(),this.cleanupCheck=null,this.cleanupOutcome="",this.requestUpdate();return}let H=this.state.last_deleted_devices_count;if(!Number.isSafeInteger(H)||H<0)return;C.identity=this.cleanupIdentity();let r=H?"See findings below\u2026":"No deleted devices or entities found";this.cleanupOutcome!==r&&(this.cleanupOutcome=r,this.requestUpdate()),!(!H||C.scheduled||!this.cleanupCurrent(C))&&(C.scheduled=!0,Promise.resolve(this.updateComplete).then(()=>{this.cleanupCurrent(C)&&(this.cleanupScrollTimer=setTimeout(()=>{this.cleanupScrollTimer=null,!(!this.cleanupCurrent(C)||!this.state.last_deleted_devices_count)&&this.querySelector('[data-testid="deleted-devices-preview-section"]')?.scrollIntoView({block:"start",behavior:window.matchMedia?.("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"})},500))}))}actionButton(C,e,{disabled:t=!1,confirm:H="",payload:r={},theme:i="secondary"}={}){return M`<vaadin-button theme=${i} ?disabled=${t||!!(this.directMode&&!q4.has(C))}
      @click=${()=>this.issue(C,r,H)}>${e}</vaadin-button>`}issue(C,e={},t=""){if(t){this.confirmCommand={command:C,payload:e},this.confirmMessage=t,this.confirmOpen=!0;return}let H=new URL(C.replaceAll("_","-"),z()).href;this.dispatchCommand(C,H,e).catch(r=>this.handleCommandError(r))}mutationBlocked(){return!!(this.commandIntent||this.acceptedCommandId||this.uncertainCommandId)||this.replayPending||!["connected","http"].includes(this.connection)||this.isRunning()||!!this.state.active_operation||!!(this.state.deleted_devices_recovery_phase&&this.state.deleted_devices_recovery_phase!=="none")||!!this.state.docker_build_cache_prune_fence}gitAccessBlocked(){return this.directMode||this.mutationBlocked()||!!this.state.deleted_devices_pending_confirmation||this.versionMismatchOpen}renderGitAccess(){let C=this.view.git_access||{},e=C.mode||"none",t=e==="manual"?"notice.git_auth_manual":e==="generated"?"notice.git_auth_generated":"notice.git_auth_no_key",H=C.uses_ssh?e==="none"?"notice.git_auth_ssh_hint":"":"notice.git_auth_non_ssh";return M`<section ?inert=${N} class="card wide" data-testid="git-access-section">
      <h2>${y("heading.git_access")}</h2>
      <p>${y(t)}</p>
      ${H?M`<p>${y(H)}</p>`:l}
      <div class="actions"><div class="action-row">${this.actionButton("generate_key",y(e==="generated"?"action.regenerate_deploy_key":"action.generate_deploy_key"),{disabled:this.gitAccessBlocked()})}</div></div>
      ${e==="generated"?M`<p>${y("notice.git_auth_generated_hint")}</p>
        <pre>${C.public_key||""}</pre>`:l}
    </section>`}guardNativeDiscard=(C,e,t)=>{let H=this.querySelector('[data-testid="change-list"]');return H?H.requestVoluntaryDiscard(C,null,e,t):t()?e():!1};runNative=async(C,e,t)=>{if(["native_prepare","native_confirm_selection","native_preview","native_review_save","native_review_apply","native_history","native_history_diff","native_review_restore"].includes(C))for(let i of this.querySelectorAll("ha-ops-native-preview"))i.mode!==t&&i.invalidateReview();let r=await this.dispatchCommand(C,new URL(C.replaceAll("_","-"),z()).href,e);return r?.view&&this.applyBaseline(r),r};startDirectionalPreview(C){let e=this.view.native;this.scopeDirty||!e?.prepared||!e?.confirmed||this.directMode||this.state.deleted_devices_pending_confirmation||this.mutationBlocked()||this.querySelector('[data-testid="change-list"]')?.act("native_preview",{direction:C})}nativeStorageRecoveryOwnsPanel(){let C=this.state?.active_operation,e=this.view?.native?.apply_operation;return C?.command==="native_apply"&&C?.phase==="recovery_required"&&e?.storage===!0&&e?.phase==="recovery_required"&&e?.operation_id===C.command_id}render(){if(!Object.keys(this.view||{}).length)return M`<main><section ?inert=${N} class="card wide" role="status"><h1>HA Ops</h1><p>${this.clientError||"Loading\u2026"}</p></section></main>`;let C=this.mutationBlocked(),e=!!this.state.deleted_devices_pending_confirmation,t=C||e||this.directMode||this.encryptionBusy,H=e?"pending decision":this.state.last_status||"idle",r=this.connection==="unknown"?"unknown":H==="success"?m.statusDone||"done":H,i=this.view.native,L=[i?.prepared?"":"Refresh Git Source.",!i?.confirmed||this.scopeDirty?"Confirm Selection in Tracked Structure.":""].filter(Boolean).join(" "),o=t||!!L;return M`
      <main>
        <div class="top-grid">
          <section ?inert=${N} class="card control-card">
            <div class="title-row"><h1>${y("title.site")}</h1><div class="header-badges">
              <ha-ops-status-badge .severity=${H} .label=${r} data-status-code=${H} data-connection-state=${this.connection} data-testid="status-badge"></ha-ops-status-badge>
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
              <section ?inert=${N} class="action-section"><h2>HA to Git</h2><div class="action-row">
                <vaadin-button theme="secondary" data-testid="native-preview-save" ?disabled=${o}
                  aria-describedby=${L?"native-preview-warning":l} @click=${()=>this.startDirectionalPreview("save")}>Preview HA to Git</vaadin-button>
              </div></section>
              <section ?inert=${N} class="action-section"><h2>Git to HA</h2><div class="action-row">
                <vaadin-button theme="secondary" data-testid="native-preview-apply" ?disabled=${o}
                  aria-describedby=${L?"native-preview-warning":l} @click=${()=>this.startDirectionalPreview("apply")}>Preview Git to HA</vaadin-button>
              </div></section>
              ${L?M`<p id="native-preview-warning" data-testid="native-preview-warning" role="status">
                <ha-ops-status-badge severity="warning" label="Warning"></ha-ops-status-badge> ${L}
              </p>`:l}
              <section ?inert=${N} class="action-section"><h2>${y("heading.disk_usage")}</h2><div class="action-row">
                ${this.actionButton("disk_usage",y("action.check_disk_usage"),{disabled:t})}
                ${this.actionButton("docker_build_cache_prune",y("action.clear_docker_build_cache"),{disabled:t||!this.view.docker_build_cache?.available,confirm:y("confirm.docker_build_cache_prune")})}
              </div></section>
              ${this.view.docker_build_cache?.available?this.state.docker_build_cache_prune_fence?M`<p class="muted" role="status">${y("docker_prune.disabled.fence")}</p>`:l:M`<p class="muted" role="status">${this.view.docker_build_cache?.reason||""} ${this.view.docker_build_cache?.remedy||""}</p>`}
              <section ?inert=${N} class="action-section"><h2>${y("heading.deleted_devices")}</h2>
                <p class="action-hint" data-testid="cleanup-records-help">Home Assistant keeps registry records of removed devices and entities. Check finds these records for review before cleanup.</p>
                <div class="action-row cleanup-check-row">
                ${this.actionButton("deleted_devices_preview",y("action.check_deleted_devices"),{disabled:t})}
                ${this.cleanupOutcome?M`<span role="status" data-testid="cleanup-check-outcome">${this.cleanupOutcome}</span>`:l}
              </div></section>
              <section ?inert=${N} class="action-section"><h2>${y("heading.retained_devices")}</h2>
                <p class="action-hint" data-testid="retained-devices-help">MQTT can retain discovery messages for devices that are no longer present. Check finds these messages for review before cleanup.</p>
                <div class="action-row">
                ${this.actionButton("retained_devices_preview",y("action.check_retained_devices"),{disabled:t})}
              </div></section>
            </div>
          </section>
          <section ?inert=${N} class="card details-card"><div class="details-header"><h2>${y("heading.log")}</h2></div>
            <ha-ops-log .writeWarnings=${this.view.native_live_write_warnings||[]} .journal=${i?.apply_operation?.journal||i?.apply_status?.journal||[]}
              .operation=${i?.apply_operation} .applyOutcome=${i?.apply_status} .connection=${this.connection} .csrf=${this.directCsrf}
              .previewLog=${this.state.last_action==="native_preview"}
              .lineContext=${JSON.stringify([this.state.last_action,this.state.last_run_at])} .lines=${[...this.state.last_details||[],...this.state.last_message&&this.state.last_details?.at(-1)!==this.state.last_message?[this.state.last_message]:[]]} .status=${this.state.last_status||"idle"}></ha-ops-log>
          </section>
        </div>
        ${N?M`<ha-ops-cm6-files .base=${z()}></ha-ops-cm6-files>`:M`<ha-ops-native-preview mode="changes" data-testid="change-list" .refreshState=${()=>this.loadHttpBaseline()}
          .rollbackReceipt=${this.rollbackReceipt} .backendVersion=${this.backendVersion} .config=${i}
          .guardDiscard=${this.guardNativeDiscard} .scopeDirty=${this.scopeDirty} .blocked=${t} .connection=${this.connection} .runCommand=${(n,s)=>this.runNative(n,s,"changes")}></ha-ops-native-preview>`}
        ${this.state.active_operation?.phase==="recovery_required"&&!this.nativeStorageRecoveryOwnsPanel()?M`
          <section ?inert=${N} class="card wide" role="alert" data-testid="operation-recovery">
            <h2>${y("heading.manual_recovery")}</h2>
            <p>${y("notice.operation_uncertain").replace("{command}",this.state.active_operation.command||"Operation")}</p>
            <p>${this.state.active_operation.evidence?.guidance||this.state.active_operation.message||y("notice.inspect_affected_state")}</p>
            ${this.state.active_operation.evidence?.kind?M`<p>${y("recovery.observed_kind",{kind:this.state.active_operation.evidence.kind.replaceAll("_"," ")})}</p>`:l}
            ${Number.isInteger(this.state.active_operation.evidence?.observed_path_count)?M`
              <p>${y("recovery.observed_paths",{count:this.state.active_operation.evidence.observed_path_count})}</p>`:l}
            ${typeof this.state.active_operation.evidence?.refs_match_pre=="boolean"?M`
              <p>${y("recovery.pre_refs_match",{value:y(this.state.active_operation.evidence.refs_match_pre?"text.yes":"text.no")})}</p>`:l}
            ${this.state.active_operation.evidence?.optional_snapshot_recorded?M`
              <p>${y("recovery.snapshot_available",{value:y(this.state.active_operation.evidence.optional_snapshot_available?"text.yes":"text.no")})}</p>`:l}
            ${this.state.active_operation.evidence?.affected_targets?.length?M`
              <p>${y("label.affected_targets").replace("{targets}",this.state.active_operation.evidence.affected_targets.join(", "))}</p>`:l}
          </section>`:l}
        ${this.view.docker_prune_recovery&&this.view.docker_prune_recovery.kind!=="idle"?M`
          <section ?inert=${N} class="card wide" role="alert" data-testid="docker-prune-recovery">
            <h2>${y("heading.disk_usage")}</h2>
            <p>${this.view.docker_prune_recovery?.kind==="corrupt"?y("message.docker_prune_ambiguity_corrupt"):this.view.docker_prune_recovery?.phase==="accepted"?y("message.docker_prune_phase_accepted"):this.view.docker_prune_recovery?.phase==="dispatching"?y("message.docker_prune_phase_dispatching"):y("message.docker_prune_ambiguity_valid")}</p>
            ${this.view.docker_prune_recovery?.phase==="resolution_required"?this.actionButton("docker_build_cache_prune_resolve",y("action.acknowledge_docker_prune"),{disabled:this.directMode||!!(this.acceptedCommandId||this.uncertainCommandId||this.replayPending)||!["connected","http"].includes(this.connection),payload:this.view.docker_prune_recovery.kind==="corrupt"?{mode:"corrupt",recovery_token:this.view.docker_prune_recovery.recovery_token}:{mode:"operation",operation_id:this.view.docker_prune_recovery.operation_id}}):l}
          </section>`:l}
        <div ?inert=${N} id="reactive-previews" data-testid="reactive-previews">${this.previewTemplate()}</div>
        ${this.renderGitAccess()}
        <section ?inert=${N} class="card wide"><h2>Direct HTTPS recovery</h2>
          ${this.directMode?M`<p>Recovery transport only. Normal Git and tool actions are disabled. Reload obtains a fresh protected session; commands never replay.</p>`:M`<p>${this.view.direct_access?.message||"Previously authorized browsers can use configured HTTPS recovery while Core is unavailable."}</p><vaadin-button theme="secondary" data-testid="direct-allow-browser" ?disabled=${!this.view.direct_access?.available||this.directBusy} @click=${this.allowDirectBrowser}>Allow this browser</vaadin-button>`}
        </section>
        ${this.directMode?l:M`<ha-ops-native-preview ?inert=${N} mode="structure" data-testid="tracked-structure"
          .guardDiscard=${this.guardNativeDiscard} .backendVersion=${this.backendVersion} .config=${i} .blocked=${t}
          .draftChanged=${n=>{this.scopeDirty=n}}
          .connection=${this.connection} .runCommand=${(n,s)=>this.runNative(n,s,"structure")}></ha-ops-native-preview>`}
      </main>
      <vaadin-confirm-dialog confirm-theme="primary" cancel-theme="secondary" reject-theme="secondary"
        .opened=${this.confirmOpen}
        .message=${this.confirmMessage}
        .confirmText=${m.confirm}
        cancel-button-visible
        @confirm=${this.confirmMutation}
        @cancel=${()=>{this.confirmOpen=!1,this.confirmCommand=null}}
      ></vaadin-confirm-dialog>
      <vaadin-confirm-dialog confirm-theme="primary" cancel-theme="secondary" reject-theme="secondary"
        class="version-mismatch"
        .opened=${this.versionMismatchOpen}
        .header=${m.versionMismatchTitle||"New HA Ops Version Available"}
        .message=${this.versionMismatchMessage()}
        .confirmText=${m.reloadHaOps||"Reload HA Ops"}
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
          ${m.acknowledgeRisksContinue||"Acknowledge Risks & Continue"}
        </vaadin-button>
      </vaadin-confirm-dialog>
    `}observeLayout(){let C=this.querySelector(".control-card"),e=this.querySelector(".details-card");if(!C||!e)return;let t=()=>{Math.abs(C.getBoundingClientRect().top-e.getBoundingClientRect().top)<2?e.style.setProperty("--details-card-height",`${C.getBoundingClientRect().height}px`):e.style.removeProperty("--details-card-height")};this.resizeObserver=new ResizeObserver(t),this.resizeObserver.observe(C),window.addEventListener("resize",t),t()}confirmMutation=()=>{let C=this.confirmCommand;this.confirmOpen=!1,this.confirmCommand=null,C&&this.issue(C.command,C.payload)};async allowDirectBrowser(){this.directBusy=!0,this.requestUpdate();let C;try{if(C=window.open("about:blank","_blank"),!C)throw Error("Popup blocked");C.opener=null;let e=C.document.createElement("meta");e.name="referrer",e.content="no-referrer",C.document.head.append(e)}catch{C&&!C.closed&&C.close(),this.clientError="Allow popups, then explicitly allow this browser again.",this.directBusy=!1,this.requestUpdate();return}try{let e=await fetch(new URL("api/direct-access/setup",z()),{cache:"no-store"}),t=await e.json();if(!e.ok||!t.ok)throw Error(t.message||"HTTPS recovery unavailable.");let H=await fetch(new URL("api/direct-access/allow",z()),{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({nonce:t.nonce,address:t.origin})}),r=await H.json();if(!H.ok||!r.ok)throw Error(r.message||"Browser authorization refused.");if(C.closed)throw Error("The recovery window was closed; explicitly allow this browser again.");C.location.replace(r.url)}catch(e){C.close(),this.clientError=e.message}finally{this.directBusy=!1,this.requestUpdate()}}async dispatchCommand(C,e,t={}){if(this.directMode&&!q4.has(C))throw new Error("Direct HTTPS permits existing recovery only.");if(this.commandIntent||C==="generate_key"&&this.gitAccessBlocked())return;let H={command_id:N6(),command:C,generation:Number(this.state.operation_generation||0),payload:structuredClone(t)},r={id:H.command_id,generation:H.generation,command:C,sent:!1,recordSeen:!1};C==="native_rollback_apply"&&(r.ownerId=t.operation_id,r.journalPromise=new Promise(L=>{r.resolveJournal=L}),this.rollbackRequest=r,this.updateRollbackReceipt()),this.commandIntent=r,C==="deleted_devices_preview"&&(this.cancelCleanupScroll(),this.cleanupCheck={id:r.id},this.cleanupOutcome=""),C==="deleted_devices_delete"&&this.cancelCleanupScroll(),this.requestUpdate();let i=!1;try{let L=this.socket,o=C==="native_preview"||C==="native_review_apply"||C==="native_review_save"||C.startsWith("native_")&&!!(this.encryptionEnabled||this.view?.native?.encryption_enabled);if(!o&&K4.has(C)&&L&&L.readyState===window.WebSocket.OPEN&&!this.replayPending){let d=String(this.nextRequestId++),p=new Promise((f,x)=>this.pending.set(d,{resolve:f,reject:x,sent:!1,commandId:H.command_id})),c=this.pending.get(d);L.send(JSON.stringify({id:d,...H})),r.sent=!0,c.sent=!0;let A=await this.waitForRollbackJournal(r,p);if(A.observerDetached)return A;if(this.provenRollbackRefusal(r,A,A.status)&&(r.definitiveRefusal=A.message),!A.ok)throw i=!0,new Error(A.message||"Command rejected");return this.commandIntent===r&&(this.acceptedCommandId=H.command_id),this.reconcileAcceptedCommand(),this.requestUpdate(),E6.has(C)&&await this.pollCommandState(H.command_id),A}if(!o&&K4.has(C)&&L&&L.readyState!==window.WebSocket?.CLOSED)throw new Error("Connection state is unknown; the command was not retried.");r.sent=!0;let n,s=fetch(e,{method:"POST",headers:{Accept:"application/json","Content-Type":"application/json","X-Requested-With":"fetch",...this.directMode?{"X-CSRF-Token":this.directCsrf||""}:{}},body:JSON.stringify(H)}).then(async d=>{n=d.status,[401,403].includes(d.status)&&globalThis.dispatchEvent?.(new CustomEvent("ha-ops-encryption-lock"));let p=await d.json();return d.ok?p:{...p,ok:!1}}),a=await this.waitForRollbackJournal(r,s);if(a.observerDetached)return a;if(this.provenRollbackRefusal(r,a,n)&&(r.definitiveRefusal=a.message),!a.ok)throw i=!0,new Error(a.message||"Command rejected");return this.commandIntent===r&&(this.acceptedCommandId=H.command_id),this.reconcileAcceptedCommand(),this.requestUpdate(),C!=="native_rollback_apply"&&!a.journal_receipt&&await this.pollHttpCommand(H.command_id),a}catch(L){C==="deleted_devices_preview"&&this.cleanupCheck?.id===r.id&&(this.cancelCleanupScroll(),this.cleanupCheck.failed=!0,this.cleanupOutcome="Check failed. Run Check again.",this.requestUpdate());let o=this.commandIntent===r;if(C==="native_rollback_apply"&&r.sent){let n=Q4(this.state,this.view.native,r);if(n?.settled)return this.rollbackJournalResult(n);if(r.transportError=L.message,r.definitiveRefusal&&!Object.hasOwn(this.state.command_records||{},r.id)){let s=this.updateRollbackReceipt();if(s?.settled)return this.rollbackJournalResult(s)}throw this.rollbackRequest===r&&(this.uncertainCommandId=r.id,this.scheduleHttpPoll(0)),L}throw!r.sent||i?(!r.sent&&this.rollbackRequest===r&&(this.rollbackRequest=null,this.updateRollbackReceipt()),o&&(this.commandIntent=null),this.acceptedCommandId===r.id&&(this.acceptedCommandId=null),this.uncertainCommandId===r.id&&(this.uncertainCommandId=null),this.reconcileAcceptedCommand(),this.requestUpdate()):o&&(this.uncertainCommandId=r.id,this.reconcileAcceptedCommand(),this.requestUpdate()),L}}provenRollbackRefusal(C,e,t){if(C.command!=="native_rollback_apply"||t!==409||e?.status!==409||e?.ok!==!1||e.schema_version!==1||typeof e.message!="string"||!e.message.trim())return!1;let H=e.unclaimed_rollback,r=e.state;return!!(H&&Object.keys(H).sort().join(",")==="command,command_id,generation,operation_id,state_revision"&&Number.isSafeInteger(H.generation)&&H.generation>=0&&H.command==="native_rollback_apply"&&H.command_id===C.id&&H.operation_id===C.ownerId&&H.generation===C.generation&&Number.isSafeInteger(H.state_revision)&&H.state_revision>=0&&H.state_revision===r?.state_revision&&r?.command_records&&typeof r.command_records=="object"&&!Array.isArray(r.command_records)&&!Object.hasOwn(r.command_records,C.id)&&!Object.hasOwn(this.state.command_records||{},C.id))}rollbackJournalResult(C){return{ok:C.kind==="completed",message:C.message,native_result:{message:C.message},journal_receipt:C}}updateRollbackReceipt(){let C=this.rollbackRequest;this.rollbackReceipt=Q4(this.state,this.view.native,C),C?.definitiveRefusal&&!Object.hasOwn(this.state.command_records||{},C.id)&&this.rollbackReceipt?.kind==="unknown"&&(this.rollbackReceipt={commandId:C.id,ownerId:C.ownerId,kind:"failed",message:C.definitiveRefusal,settled:!0});let e=(this.state.active_operation?.command==="native_apply"?this.state.active_operation.command_id:this.view.native?.apply_operation?.operation_id)||this.view.native?.apply_status?.command_id;C&&e&&e!==C.ownerId&&(C.superseded=!0);let t=this.rollbackReceipt;return C&&t&&!t.settled&&Object.hasOwn(this.state.command_records||{},C.id)&&(C.definitiveRefusal=null,C.observationSettled=!1,C.sent&&!C.superseded&&(this.acceptedCommandId=C.id)),C&&t?.settled&&t.commandId===C.id&&t.ownerId===C.ownerId&&(C.observationSettled=!0,this.commandIntent===C&&(this.commandIntent=null),this.acceptedCommandId===C.id&&(this.acceptedCommandId=null),this.uncertainCommandId===C.id&&(this.uncertainCommandId=null),!this.httpAuthorizationFailed&&(this.clientError===C.transportError||this.clientError===this.rollbackObservationError)&&(this.clientError=""),C.resolveJournal?.(this.rollbackJournalResult(t))),t}waitForRollbackJournal(C,e){return C.command!=="native_rollback_apply"?e:(this.scheduleHttpPoll(0),Promise.race([e,C.journalPromise]))}async pollHttpCommand(C){await this.pollCommandState(C),(!this.socket||this.socket.readyState!==window.WebSocket.OPEN)&&this.setConnection("http")}async pollCommandState(C,e=1e4,t=100){let H=Date.now()+e;for(;Date.now()<H;){let r=await fetch("api/v1/state");if(!r.ok)throw new Error("Could not refresh HA Ops state.");this.applyBaseline(await r.json());let i=this.state.command_records?.[C]?.status;if(i==="terminal")return;if(i==="failed_unknown")throw new Error("Command outcome is unknown.");await new Promise(L=>setTimeout(L,t))}throw new Error("Command did not finish before the HTTP fallback timeout.")}connect(){if(this.directMode){this.socket=null,Promise.resolve(window.haOpsBootstrap).then(()=>this.loadHttpBaseline());return}if(this.reconnectTimer&&clearTimeout(this.reconnectTimer),this.reconnectTimer=null,this.setConnection("connecting"),this.replayPending=!0,typeof window.WebSocket!="function"){this.socket=null,this.loadHttpBaseline();return}let C=new WebSocket(z6());this.socket=C,C.addEventListener("open",()=>{this.setConnection("replaying"),C.send(JSON.stringify({id:String(this.nextRequestId++),command:"replay"}))}),C.addEventListener("message",e=>this.receive(JSON.parse(e.data))),C.addEventListener("close",()=>{if(!this.shouldReconnect)return;this.setConnection("reconnecting"),this.reconnectStableTimer&&clearTimeout(this.reconnectStableTimer);for(let t of this.pending.values())t.sent&&(this.uncertainCommandId=t.commandId),t.reject(new Error(t.sent?"Command outcome is unknown after disconnect.":"WebSocket unavailable."));this.pending.clear();let e=this.reconnectDelayMs;this.reconnectDelayMs=Math.min(this.reconnectDelayMs*2,3e4),this.reconnectTimer=setTimeout(()=>this.connect(),e)})}async loadHttpBaseline(){if(this.httpReadPromise)return this.httpReadPromise;if(!this.shouldReconnect||this.httpAuthorizationFailed)return;let C=this.httpReadEpoch,e=new AbortController;this.httpReadController=e;let t=!this.directMode&&this.socket?.readyState===window.WebSocket.OPEN&&this.connection==="connected"&&!this.replayPending,H=setTimeout(()=>e.abort(),5e3);return this.httpReadPromise=(async()=>{await Promise.resolve();try{if(this.directMode&&!this.directCsrf){let L=await fetch(new URL("api/session",z()),{cache:"no-store",signal:e.signal});if([401,403].includes(L.status))throw this.httpAuthorizationFailed=!0,new Error("Authorization required. Allow this browser from Home Assistant again.");if(!L.ok)throw new Error("Could not refresh the protected browser session.");let o=await L.json();if(typeof o.csrf!="string"||!o.csrf)throw new Error("Protected browser session is unavailable.");if(!this.shouldReconnect||C!==this.httpReadEpoch)return;this.directCsrf=o.csrf}let r=await fetch(new URL("api/v1/state",z()),{cache:"no-store",signal:e.signal});if(r.status===401||r.status===403)throw this.httpAuthorizationFailed=!0,new Error("Authorization required. Allow this browser from Home Assistant again.");if(!r.ok)throw new Error("Could not refresh HA Ops state.");let i=await r.json();if(!this.shouldReconnect||C!==this.httpReadEpoch||!this.applyBaseline(i))return;(this.directMode||!this.socket||this.socket.readyState!==window.WebSocket.OPEN)&&(this.replayPending=!1,this.setConnection("http"))}catch(r){if(!this.shouldReconnect||C!==this.httpReadEpoch)return;this.rollbackObservationError=r.message,t&&this.socket?.readyState===window.WebSocket.OPEN&&!this.httpAuthorizationFailed?(this.clientError=r.message,this.requestUpdate()):this.markUnknown(r),this.rollbackReceipt&&!this.rollbackReceipt.settled&&(this.rollbackReceipt={...this.rollbackReceipt,kind:"unknown",message:this.httpAuthorizationFailed?r.message:"Roll Back outcome is unconfirmed. Checking the stored outcome; the request is not repeated."})}finally{clearTimeout(H),this.httpReadController===e&&(this.httpReadController=null),this.httpReadPromise=null,this.scheduleHttpPoll()}})(),this.httpReadPromise}scheduleHttpPoll(C=2e3){if(this.httpPollTimer&&clearTimeout(this.httpPollTimer),this.httpPollTimer=null,!this.shouldReconnect||this.httpAuthorizationFailed)return;let e=this.rollbackRequest&&!this.rollbackRequest.observationSettled&&!this.rollbackRequest.superseded;!this.directMode&&this.socket?.readyState===window.WebSocket.OPEN&&!e||(this.httpPollTimer=setTimeout(()=>{this.httpPollTimer=null,this.loadHttpBaseline()},C))}receive(C){if(C.type==="ready"||C.type==="replay"){if(!this.applyBaseline(C))return;this.replayPending=!1,this.setConnection("connected"),this.reconnectStableTimer&&clearTimeout(this.reconnectStableTimer),this.reconnectStableTimer=setTimeout(()=>{this.reconnectDelayMs=1200,this.reconnectStableTimer=null},1e4);for(let e of this.queuedFrames.splice(0))this.receive(e);return}if(this.replayPending&&["state_patch","log_line","command_status"].includes(C.type)){this.queuedFrames.push(C);return}if(C.type==="state_patch"&&this.applyPatch(C),C.type==="state"&&this.applyBaseline(C),C.type==="result"&&C.id&&this.pending.has(C.id)){let e=this.pending.get(C.id);this.pending.delete(C.id),e.resolve(C)}}applyBaseline(C){if(!C.state)return!1;if(C.schema_version!==1)return this.markUnknown(new Error("Incompatible HA Ops response; reload the page.")),!1;let e=Number(C.revision??C.state_revision??C.state.state_revision??0);return!Number.isSafeInteger(e)||e<0?(this.markUnknown(new Error("Invalid HA Ops state revision; reload the page.")),!1):e<this.revision?!1:(m=Object.fromEntries(Object.entries(j4).map(([t,H])=>[t,C.text?.[H]||H])),m.catalog=C.text||{},this.view=C.view||{},!this.clientVersion&&u1(C.backend_version)&&(this.clientVersion=String(C.backend_version)),this.observeBackendVersion(C.backend_version),this.state=X4(structuredClone(C.state)),!this.httpAuthorizationFailed&&(!this.rollbackRequest||this.clientError===this.rollbackRequest.transportError||this.clientError===this.rollbackObservationError)&&(this.clientError=""),this.reconcileAcceptedCommand(),this.revision=e,!0)}applyPatch(C){if(C.schema_version!==1){this.markUnknown(new Error("Incompatible HA Ops response; reload the page."));return}this.observeBackendVersion(C.backend_version);let e=Number(C.base_revision),t=Number(C.revision);if(!(t<=this.revision)){if(C.state_complete===!0){this.applyBaseline({...C,state:C.patch});return}if(e!==this.revision){this.replayPending=!0,this.setConnection("replaying"),this.socket?.send(JSON.stringify({id:String(this.nextRequestId++),command:"replay"}));return}this.state=X4({...this.state,...C.patch||{}}),C.view&&(this.view=C.view),this.reconcileAcceptedCommand(),C.text&&(m=Object.fromEntries(Object.entries(j4).map(([H,r])=>[H,C.text[r]||r])),m.catalog=C.text),this.revision=t}}observeBackendVersion(C){if(u1(C)&&u1(this.backendVersion)&&String(C)!==this.backendVersion&&this.forgetCommandIntent(),!u1(C)||!u1(this.clientVersion)){this.backendVersion=u1(C)?String(C):this.backendVersion,this.versionMismatchOpen=!1;return}let e=String(C);this.backendVersion=e,this.versionMismatchOpen=e!==this.clientVersion&&this.acknowledgedBackendVersion!==e}versionMismatchMessage(){let C=this.backendVersion||"";return(m.versionMismatchWarning||"A new HA Ops version {version} is available. Correct client operation is not guaranteed until you reload HA Ops.").replaceAll("{version}",C)}reloadHaOps=()=>{window.location.reload()};acknowledgeVersionMismatch=()=>{u1(this.backendVersion)&&(this.acknowledgedBackendVersion=String(this.backendVersion)),this.versionMismatchOpen=!1};isRunning(){return this.state.last_status==="running"||Object.values(this.state.command_records||{}).some(C=>["accepted","running","failed_unknown"].includes(C.status))}forgetCommandIntent(){this.commandIntent?.sent&&(this.acceptedCommandId=this.commandIntent.id),this.commandIntent=null}previewEditBlocked(){return!!(this.commandIntent||this.acceptedCommandId||this.uncertainCommandId)||this.isRunning()||!!this.state.active_operation||!!(this.state.deleted_devices_recovery_phase&&this.state.deleted_devices_recovery_phase!=="none")||!!this.state.docker_build_cache_prune_fence}reconcileAcceptedCommand(){this.updateRollbackReceipt();let C=this.rollbackRequest?.id,e=this.commandIntent;if(e&&e.id!==C){let H=this.state.command_records?.[e.id];H&&H.command!==e.command||!H&&e.recordSeen?this.forgetCommandIntent():H?.status==="terminal"?this.commandIntent=null:H&&(e.recordSeen=!0)}if(this.uncertainCommandId&&this.uncertainCommandId!==C){let H=this.state.command_records?.[this.uncertainCommandId];H?.status==="terminal"?(this.uncertainCommandId=null,this.clientError=""):(H?.status==="accepted"||H?.status==="running")&&(this.acceptedCommandId=this.uncertainCommandId)}if(!this.acceptedCommandId||this.acceptedCommandId===C)return;this.state.command_records?.[this.acceptedCommandId]?.status==="terminal"&&(this.acceptedCommandId=null)}previewTemplate(){let C=W6(this.state,["deleted_devices_preview","retained_devices_preview","deleted_devices_delete","retained_devices_delete"]);return M`${this.renderDeletedPreview(C)}${this.renderRetainedPreview(C)}`}renderDeletedPreview(C){if(this.state.deleted_devices_pending_confirmation){let a=J4(this.state,"deleted_devices_pending"),d=Number(this.state.deleted_devices_pending_device_count||0)+Number(this.state.deleted_devices_pending_entity_count||0),p=(m.pendingDeletedDevicesTitle||"Pending {entries} cleanup").replace("{entries}",a),c=(m.pendingDeletedDevicesRemoved||"- {entries} removed by this cleanup: {count}").replace("{entries}",a).replace("{count}",String(d)).replace(/^\s*-\s*/,""),A=this.state.deleted_devices_pending_tree,f=this.state.deleted_devices_pending_tree_error||"",x=m.pendingDiffUnavailable||"Pending diff unavailable: {error}";return M`
        <section class="card wide" data-testid="deleted-devices-preview-section">
          <h2>${p}</h2>
          <p>${this.state.last_message||m.pendingDeletedDevicesMessage||"Deleted devices cleanup is waiting for your decision."}</p>
          <p>${c}</p>
          <p>${m.deletedDevicesPendingNotice||"Confirm Changes keeps this cleanup. Revert Changes restores only entries removed by this cleanup."}</p>
          ${A?Y4(A,!0):M`<p>${x.replace("{error}",f)}</p>`}
          <ha-ops-pending-raw-diff></ha-ops-pending-raw-diff>
          <div class="actions deletion-actions"><div class="action-row">
            ${this.actionButton("deleted_devices_confirm",m.confirmChanges||"Confirm Changes",{disabled:this.directMode||this.mutationBlocked(),theme:"primary"})}
            ${this.actionButton("deleted_devices_revert",m.revertDeletedDevices||"Revert Changes",{disabled:this.directMode||this.isRunning()})}
          </div></div>
        </section>
      `}let e=this.state.last_deleted_devices_rows||[],t=this.state.last_deleted_devices_tree,H=Number(this.state.last_deleted_devices_count||0);if(!!!(this.cleanupCheck&&!this.cleanupCheck.failed&&(this.cleanupCheck.identity===this.cleanupIdentity()||C&&this.state.last_action==="deleted_devices_preview")))return l;let i=this.directMode||this.isRunning()||!!this.state.deleted_devices_pending_confirmation||!H||!this.state.last_deleted_devices_fingerprint,L=J4(this.state),o=m.confirmDeletedDevicesDelete.replace("{entries}",L),n=this.state.deleted_devices_backup_refusal,s=n?.fingerprint===this.state.last_deleted_devices_fingerprint&&n?.generated_at===this.state.last_deleted_devices_generated_at?n:null;return M`
      <section class="card wide" data-testid="deleted-devices-preview-section">
        <h2>${m.deletedDevicesPreview}</h2>
        <p>${m.generatedAt} <span data-transient="deleted-devices-generated">${this.view.display_times?.last_deleted_devices_generated_at||this.state.last_deleted_devices_generated_at||""}</span></p>
        <div data-transient="deleted-devices-preview">${this.cleanupBusy()?M`<p role="status">Checking deleted entries…</p>`:this.state.last_deleted_devices_generated_at?H?t?Y4(t):U6(e):M`<p>No deleted devices or entities found.</p>`:l}</div>
        ${H>0&&this.state.last_deleted_devices_generated_at&&this.state.last_deleted_devices_command_id&&!this.cleanupBusy()&&(!this.cleanupCheck||this.cleanupCheck.identity)?M`<ha-ops-proposed-raw-diff .identity=${this.cleanupIdentity()}></ha-ops-proposed-raw-diff>`:l}
        ${s?M`<p role="alert" data-testid="deleted-devices-backup-warning"><ha-ops-status-badge severity="warning" label="Warning"></ha-ops-status-badge> ${s.message} You can retry after creating a fresh system backup or explicitly proceed without one for this cleanup attempt.</p>`:l}
        ${H>0?M`
          <div class="actions deletion-actions"><div class="action-row">
            ${s?this.actionButton("deleted_devices_delete",m.acknowledgeBackup,{disabled:i,confirm:`${o} No fresh system backup is available. Proceed without one for this cleanup attempt?`,payload:{backup_ack:!0,refusal_id:s.refusal_id,fingerprint:s.fingerprint,generated_at:s.generated_at}}):l}
            ${this.actionButton("deleted_devices_delete",s?"Retry after backup":m.removeDeletedEntries,{disabled:i,confirm:o,theme:"primary"})}
          </div></div>
        `:l}
      </section>
    `}renderRetainedPreview(C){let e=this.state.last_retained_devices_rows||[],t=e.filter(i=>i.selected).map(i=>i.identity);if(!(!!this.state.last_retained_devices_generated_at||C&&this.state.last_action==="retained_devices_preview"))return l;let r=this.directMode||this.isRunning()||!!this.state.deleted_devices_pending_confirmation||!e.length||!this.state.last_retained_devices_fingerprint;return M`
      <section class="card wide" data-testid="retained-devices-preview-section">
        <h2>${m.retainedDevicesPreview}</h2>
        <p class="muted">${m.retainedPreviewNotice}</p>
        <p class="muted">${m.retainedDeleteNotice}</p>
        <p>${m.generatedAt} <span data-transient="retained-devices-generated">${this.view.display_times?.last_retained_devices_generated_at||this.state.last_retained_devices_generated_at||""}</span></p>
          <div data-transient="retained-devices-preview">${j6(e,r,(i,L)=>this.issue("select_retained_device",{retained_preview_fingerprint:this.state.last_retained_devices_fingerprint||"",retained_preview_generated_at:this.state.last_retained_devices_generated_at||"",identity:i,selected:L}))}</div>
          ${e.length?M`<div class="actions deletion-actions"><div class="action-row">
            ${this.actionButton("retained_devices_delete",m.deleteRetainedDevices,{disabled:r||!t.length,payload:{retained_preview_fingerprint:this.state.last_retained_devices_fingerprint||"",retained_preview_generated_at:this.state.last_retained_devices_generated_at||"",candidate:t},confirm:m.confirmRetainedDevicesDelete,theme:"primary"})}
          </div></div>`:l}
      </section>
    `}markUnknown(C){this.setConnection("unknown"),this.clientError=C.message,this.requestUpdate()}handleCommandError(C){let e=C?.message||String(C);if(e.includes("unknown")||e.includes("Connection state")||e.includes("WebSocket unavailable")||e.includes("disconnect")){this.markUnknown(new Error(e));return}this.clientError=e,this.updateStatusBadge()}setConnection(C){if(!["connected","http"].includes(C))for(let e of this.querySelectorAll?.("ha-ops-native-preview")||[])e.cancelSaveConfirmation();["connecting","reconnecting","unknown"].includes(C)&&this.forgetCommandIntent(),C!=="http"&&this.httpPollTimer&&(clearTimeout(this.httpPollTimer),this.httpPollTimer=null),this.connection=C,this.updateStatusBadge()}isDegradedConnection(){return["reconnecting","http","unknown"].includes(this.connection)}updateStatusBadge(){this.requestUpdate()}};if(!["#cm6-prototype","#file-preview"].includes(location.hash))customElements.define("ha-ops-app",Z2);else{let V=new URL(location.href);V.hash="",V.search="",V.pathname.endsWith("/")||(V.pathname+="/");let C=location.hash,e=new AbortController,t,H=async()=>{let r=await fetch(new URL("__dev_harness__/cm6-snapshot?case=universal",V),{cache:"no-store",signal:e.signal});if(!r.ok)throw Error("Fixture unavailable");let i=await r.json();if(i.capability!=="cm6-fixture-v1")throw Error("Fixture unavailable");return{module:await import(new URL("assets/cm6-prototype.js",V).href),snapshot:i}};Promise.race([H(),new Promise((r,i)=>{t=setTimeout(()=>{e.abort(),i(Error("Fixture timeout"))},5e3)})]).then(({module:r,snapshot:i})=>{if(location.hash!==C)throw Error("Fixture navigation changed");C==="#file-preview"?(N=!0,customElements.define("ha-ops-app",Z2)):r.openPrototype(i,V)}).catch(()=>customElements.define("ha-ops-app",Z2)).finally(()=>clearTimeout(t))}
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
