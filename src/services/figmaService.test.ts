import axios from 'axios';
import { FigmaService } from './figmaService';

jest.mock('axios');
const get = axios.get as jest.MockedFunction<typeof axios.get>;

describe('FigmaService', () => {
  const service = new FigmaService('test-only');

  beforeEach(() => {
    get.mockReset();
  });

  it('extracts nested components without including ordinary frames', async () => {
    get.mockResolvedValue({
      data: {
        name: 'Design',
        lastModified: '2026-01-01',
        document: {
          type: 'DOCUMENT',
          children: [{
            type: 'FRAME',
            children: [{
              type: 'COMPONENT',
              id: '1:2',
              name: 'Button',
              styles: { fill: 'blue' },
            }],
          }],
        },
      },
    });

    const file = await service.getFile('sample');
    expect(file.name).toBe('Design');
    expect(file.components).toHaveLength(1);
    expect(file.components[0]).toMatchObject({
      id: '1:2', name: 'Button', styles: { fill: 'blue' },
    });
  });

  it('returns an empty component list for a file without a document', async () => {
    get.mockResolvedValue({ data: { name: 'Empty', lastModified: '2026-01-01' } });
    expect((await service.getFile('sample')).components).toEqual([]);
  });

  it('does not request previews when no component IDs are supplied', async () => {
    expect(await service.getPreviewImages('sample', [])).toEqual({});
    expect(get).not.toHaveBeenCalled();
  });

  it('returns an empty preview map when the response has no images', async () => {
    get.mockResolvedValue({ data: {} });
    expect(await service.getPreviewImages('sample', ['1:2'])).toEqual({});
    expect(get).toHaveBeenCalledTimes(1);
  });
});
