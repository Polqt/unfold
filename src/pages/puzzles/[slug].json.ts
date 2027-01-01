import type { APIRoute } from 'astro';
import { order } from '../../daily/order';
import { find } from '../../exhibits';

/** The objects of the Daily Puzzle as data: which one it is depends on the visitor's own date. */
export const getStaticPaths = () => order.map((slug) => ({ params: { slug } }));

export const GET: APIRoute = ({ params }) => Response.json(find(params.slug as string));
