/*
 * The contents of this file are subject to the Common Public Attribution License
 * Version 1.0 (the "License"); you may not use this file except in compliance with
 * the License. You may obtain a copy of the License at
 * https://github.com/WebWalker3D/Quackwell-General/blob/main/LICENSE. The License is
 * based on the Mozilla Public License Version 1.1 but Sections 14 and 15 have been
 * added to cover use of software over a computer network and provide for limited
 * attribution for the Original Developer. In addition, Exhibit A has been modified
 * to be consistent with Exhibit B.
 *
 * Software distributed under the License is distributed on an "AS IS" basis,
 * WITHOUT WARRANTY OF ANY KIND, either express or implied. See the License for the
 * specific language governing rights and limitations under the License.
 *
 * The Original Code is Quackwell General.
 * The Initial Developer of the Original Code is Blaine Bouvier. All portions of the
 * code written by Blaine Bouvier are Copyright (c) 2026. All Rights Reserved.
 */
/** Two-tone enamel pictograms, including at phone sizes where there are no text labels. */
const icons = {
  rooms: '<path d="M7 27V5H25V27ZM2 27V12H7M25 12H30V27M2 27H30M13 27V21H19V27"/><path fill="#f75a49" stroke="none" d="M14 8H18V11H21V15H18V18H14V15H11V11H14Z"/>',
  items: '<path fill="#a6d873" d="M16 18Q3 17 3 6Q17 6 16 18M16 17Q14 4 28 3Q29 15 16 17Z"/><path d="M16 13V21M8 18H24L22 29H10Z"/><path fill="#ffbb64" d="M6 17H26V21H6Z"/>',
  staff: '<path d="M3 28Q3 18 16 18Q29 18 29 28ZM9 10A7 7 0 1 0 23 10A7 7 0 1 0 9 10Z"/><path fill="none" d="M11 19L16 25L21 19M10 10Q16 10 17 6Q19 10 23 10"/>',
  research: '<path d="M10 3H22M12 3V13L4 25Q2 29 7 29H25Q30 29 28 25L20 13V3"/><path fill="#97ead0" d="M9 18Q12 16 16 18Q20 20 23 18L28 25Q30 29 25 29H7Q2 29 4 25Z"/><circle cx="14" cy="23" r="1"/><circle cx="18" cy="14" r="1"/>',
  hospital: '<rect x="6" y="5" width="20" height="24" rx="3"/><rect x="11" y="2" width="10" height="6" rx="2" fill="#ffcf69"/><path d="M10 13H22M10 18H22M10 23H17"/>',
  settings: '<path d="M13 3H19L20 7L23 8L27 7L30 12L27 15V18L30 21L27 26L23 24L20 26L19 30H13L12 26L9 24L5 26L2 21L5 18V15L2 12L5 7L9 8L12 7Z"/><circle cx="16" cy="16.5" r="5" fill="#93bec2"/>',
  sell: '<path d="M5 4L24 22M27 4L8 22"/><circle cx="8" cy="24" r="5"/><circle cx="24" cy="24" r="5"/><circle cx="16" cy="14.5" r="2" fill="#ffcf69"/>',
  sandbox: '<path fill="#ffc464" d="M4 24L5 9H9V13H13V9H17V13H21V9H25L28 27H4ZM16 9V2L26 5L16 8Z"/><path d="M12 27V22A4 4 0 0 1 20 22V27M2 28H30"/>',
  resume: '<path d="M11 4L27 15Q28 16 27 17L11 28Q7 30 7 26V6Q7 2 11 4Z"/>',
};

export function pictogram(icon: keyof typeof icons) {
  return `<svg class="pictogram" aria-hidden="true" viewBox="0 0 32 32" fill="#fff9df" stroke="#153b47" stroke-width="2.15" stroke-linecap="round" stroke-linejoin="round">${icons[icon]}</svg>`;
}
