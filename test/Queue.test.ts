// tests/Queue.test.ts
import { describe, it, expect } from 'vitest'
import { ArrayQueue, LinkedQueue, type IQueue } from '../src/index.js'

function queueSuite(name: string, factory: () => IQueue<any>) {
  describe(name, () => {

    it('starts empty: count=0, isEmpty=true; peek/dequeue throw', () => {
      const q = factory()
      expect(q.count).toBe(0)
      expect(q.isEmpty).toBe(true)
      expect(() => q.peek()).toThrowError()
      expect(() => q.dequeue()).toThrowError()
    })

    it('enqueue increments count and peek returns front without removing', () => {
      const q = factory()
      q.enqueue(1)
      expect(q.count).toBe(1)
      expect(q.isEmpty).toBe(false)
      expect(q.peek()).toBe(1)
      expect(q.count).toBe(1)
      q.enqueue(2)
      expect(q.peek()).toBe(1)
      expect(q.count).toBe(2)
    })

    it('dequeue removes in FIFO order; becomes empty after removing all', () => {
      const q = factory()
      q.enqueue(10); q.enqueue(20); q.enqueue(30)
      expect(q.dequeue()).toBe(10)
      expect(q.dequeue()).toBe(20)
      expect(q.dequeue()).toBe(30)
      expect(q.count).toBe(0)
      expect(q.isEmpty).toBe(true)
    })

    it('interleaved enqueue/dequeue keeps order and state', () => {
      const q = factory()
      q.enqueue('a'); q.enqueue('b')
      expect(q.dequeue()).toBe('a')
      q.enqueue('c')
      expect(q.peek()).toBe('b')
      expect(q.dequeue()).toBe('b')
      expect(q.dequeue()).toBe('c')
      expect(q.isEmpty).toBe(true)
    })

    it('stores references (reference types preserved)', () => {
      const q = factory() as IQueue<{x:number}>
      const obj = { x: 1 }
      q.enqueue(obj)
      const front = q.peek()
      expect(front).toBe(obj)
      obj.x = 99
      expect(q.peek().x).toBe(99)
    })

    it('handles large number of enqueues/dequeues (growth / wrap-around)', () => {
      const q = factory() as IQueue<number>
      const N = 20000
      for (let i = 0; i < N; i++) q.enqueue(i)
      expect(q.count).toBe(N)
      for (let i = 0; i < N; i++) expect(q.dequeue()).toBe(i)
      expect(q.isEmpty).toBe(true)
    })

    it('wrap-around with interleaving keeps FIFO', () => {
      const q = factory() as IQueue<number>
      for (let i = 0; i < 5; i++) q.enqueue(i)              // [0,1,2,3,4]
      for (let i = 0; i < 3; i++) expect(q.dequeue()).toBe(i) // -> [3,4]
      for (let i = 5; i < 12; i++) q.enqueue(i)             // forzar wrap-around en array
      let expected = 3
      while (!q.isEmpty) {
        expect(q.dequeue()).toBe(expected++)
      }
      expect(expected).toBe(12)
    })

    it('throws on dequeue/peek after being emptied again', () => {
      const q = factory()
      q.enqueue(1); q.dequeue()
      expect(() => q.dequeue()).toThrowError()
      expect(() => q.peek()).toThrowError()
    })
  })
}

queueSuite('ArrayQueue conformance', () => new ArrayQueue<any>())
queueSuite('LinkedQueue conformance', () => new LinkedQueue<any>())
