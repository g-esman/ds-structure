// tests/Stack.test.ts
import { describe, it, expect } from 'vitest'
import { ArrayStack, LinkedStack, type IStack } from '../src/index.js'

// Conformance suite: ambas implementaciones deben cumplir el mismo contrato
function stackSuite(name: string, factory: () => IStack<any>) {
  describe(name, () => {

    it('starts empty: count=0, isEmpty=true; peek/pop throw', () => {
      const s = factory()
      expect(s.count).toBe(0)
      expect(s.isEmpty).toBe(true)
      expect(() => s.peek()).toThrowError()
      expect(() => s.pop()).toThrowError()
    })

    it('push increments count and peek returns top without removing (LIFO)', () => {
      const s = factory()
      s.push(1)
      expect(s.count).toBe(1)
      expect(s.isEmpty).toBe(false)
      expect(s.peek()).toBe(1)
      expect(s.count).toBe(1)
      s.push(2)
      expect(s.peek()).toBe(2)
      expect(s.count).toBe(2)
    })

    it('pop removes in LIFO order; becomes empty after removing all', () => {
      const s = factory()
      s.push(10); s.push(20); s.push(30)
      expect(s.pop()).toBe(30)
      expect(s.pop()).toBe(20)
      expect(s.pop()).toBe(10)
      expect(s.count).toBe(0)
      expect(s.isEmpty).toBe(true)
    })

    it('interleaved push/pop keeps consistency', () => {
      const s = factory()
      s.push('a'); s.push('b')
      expect(s.pop()).toBe('b')
      s.push('c')
      expect(s.peek()).toBe('c')
      expect(s.pop()).toBe('c')
      expect(s.pop()).toBe('a')
      expect(s.isEmpty).toBe(true)
    })

    it('stores references (reference types preserved)', () => {
      const s = factory() as IStack<{x:number}>
      const obj = { x: 1 }
      s.push(obj)
      const top = s.peek()
      expect(top).toBe(obj) // misma referencia
      obj.x = 42
      expect(s.peek().x).toBe(42)
    })

    it('handles large number of pushes (capacity growth / no data loss)', () => {
      const s = factory() as IStack<number>
      const N = 10000
      for (let i = 0; i < N; i++) s.push(i)
      expect(s.count).toBe(N)
      for (let i = N - 1; i >= 0; i--) {
        expect(s.pop()).toBe(i)
      }
      expect(s.isEmpty).toBe(true)
    })

    it('throws on pop/peek after being emptied again', () => {
      const s = factory()
      s.push(1); s.pop()
      expect(() => s.pop()).toThrowError()
      expect(() => s.peek()).toThrowError()
    })
  })
}

// Ejecuta la suite para ambas implementaciones
stackSuite('ArrayStack conformance', () => new ArrayStack<any>())
stackSuite('LinkedStack conformance', () => new LinkedStack<any>())
