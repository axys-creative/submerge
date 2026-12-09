import type { KeeperId } from '../data/zones';

type Base = Exclude<KeeperId, 'redcurls' | 'blonde' | 'blueshirt'>;

/** Second shop owners: another keeper's picture with these colors swapped. */
export const KEEPER_VARIANTS: Record<Exclude<KeeperId, Base>, { base: Base; colors: Record<string, string> }> = {
  redcurls: {
    base: 'curls',
    colors: {
      // hair and brows
      '#3A2420': '#8E3519', '#472C27': '#AC4A22', '#2A0E08': '#541C0A',
      // swimsuit
      '#F2CC8C': '#2FA79F', '#E7B778': '#23857F', '#FBD27A': '#63C9C0',
      // sunglasses frames
      '#F6B511': '#F4F1EA', '#C98505': '#B9B2A4',
      // bracelets
      '#2FB9C4': '#F2704F', '#9FE8EC': '#FFC2AF',
      // flip-flops
      '#17325E': '#D9574A', '#0C1D3C': '#9E362C', '#F2B32C': '#FFF1D6',
    },
  },
  blonde: {
    base: 'violet',
    colors: {
      // hair and brows
      '#443A84': '#C9923A', '#52479A': '#E8B954', '#6258AA': '#F7D786', '#23103C': '#7A4E1C',
      // top
      '#DCEBFD': '#4DB7BF', '#B6CDF0': '#38979F', '#9DB6E2': '#2C7E86', '#E6F1FF': '#7FD3D8',
      // shorts
      '#57769F': '#EFE6D6', '#425C82': '#C9BBA2', '#8FB6E8': '#FBF6EC', '#5F86BE': '#C9BBA2',
    },
  },
  blueshirt: {
    base: 'aloha',
    colors: {
      // hair and brows
      '#6B3A28': '#2A2422', '#512A1E': '#181413', '#7E4A34': '#47403D', '#3A1206': '#181413',
      // shirt and leaves
      '#4F9A6E': '#2F7FB5', '#54B86E': '#4AA3D6', '#3C7E58': '#256691', '#2F6448': '#1D5276',
      // flowers
      '#F2A33C': '#FFF1DC', '#E2702C': '#F2704F', '#EFCB52': '#9FE0E8', '#FFD23F': '#9FE0E8',
      // shorts, trim and flip-flops
      '#232C56': '#C4483F', '#141A38': '#8C2D28', '#1B2246': '#A63A33', '#FDB022': '#FFF1DC', '#FFD774': '#FFFFFF',
    },
  },
};
